import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import postgres from "postgres";
import { loadServerEnv } from "./server-env";
import { withDbFallback } from "./db-breaker";
import { NON_IT_TAG, type CompanyProfile, type CompanySummary } from "./companies";

/**
 * Catalog reads.
 *
 * Neon bills for every byte that leaves the database, so each reader asks only for what
 * its page shows:
 *   - list pages get `CompanySummary` rows (a few small fields, pulled out of the JSONB
 *     inside Postgres so the rest of the payload never crosses the wire);
 *   - a profile page gets one full `payload` row;
 *   - the sitemap gets slugs and dates.
 * Every result is kept in the Next data cache (lists for a day, profiles for a week) and
 * shared by all visitors, so Neon can stay asleep instead of running for every page view.
 * After a sync, POST /api/revalidate clears the cache straight away.
 */

export const CATALOG_CACHE_TAG = "catalog";
const CATALOG_REVALIDATE_SECONDS = 24 * 60 * 60;
/**
 * Profiles are cached one by one, so crawlers walking every company would otherwise wake
 * Neon all day (it bills compute until it has been idle for about 5 minutes).
 */
const PROFILE_REVALIDATE_SECONDS = 7 * 24 * 60 * 60;

type CatalogMetadata = {
  dataYear: string | number;
  catalogUpdated: string;
  disclaimer: string;
};

const DEFAULT_METADATA: CatalogMetadata = {
  dataYear: new Date().getUTCFullYear(),
  catalogUpdated: new Date().toISOString().slice(0, 10),
  disclaimer: "Company profiles are maintained and verified by Know Your IT Hub.",
};

let sql: ReturnType<typeof postgres> | null = null;

function getSql() {
  loadServerEnv();
  const url = process.env.DATABASE_URL?.trim();
  if (!url || url.includes("replace") || url.includes("user:password")) return null;
  if (!sql) sql = postgres(url, { max: 1, prepare: false, connect_timeout: 10 });
  return sql;
}

function isMissingTable(error: unknown) {
  return Boolean(error && typeof error === "object" && "code" in error && error.code === "42P01");
}

function cached<Args extends unknown[], T>(
  key: string,
  read: (...args: Args) => Promise<T>,
  revalidate = CATALOG_REVALIDATE_SECONDS,
) {
  return unstable_cache(read, ["catalog", key], {
    tags: [CATALOG_CACHE_TAG],
    revalidate,
  });
}

const readMetadata = cached("metadata-v1", async (): Promise<CatalogMetadata> => {
  const db = getSql();
  if (!db) return DEFAULT_METADATA;
  try {
    const rows = await db`
      SELECT data_year, catalog_updated, disclaimer
      FROM company_catalog_metadata
      WHERE id = TRUE
      LIMIT 1
    `;
    const metadata = rows[0];
    return {
      dataYear: metadata?.data_year ?? DEFAULT_METADATA.dataYear,
      catalogUpdated: metadata?.catalog_updated ?? DEFAULT_METADATA.catalogUpdated,
      disclaimer: metadata?.disclaimer ?? DEFAULT_METADATA.disclaimer,
    };
  } catch (error) {
    if (isMissingTable(error)) return DEFAULT_METADATA;
    throw error;
  }
});

type SummaryRow = {
  slug: string;
  name: string;
  category: CompanySummary["category"];
  verification_status: CompanySummary["verificationStatus"];
  last_verified: string | null;
  tagline: string | null;
  hq: string | null;
  domains: string[] | null;
  office_cities: string[] | null;
  office_countries: string[] | null;
  non_it: boolean | null;
};

/** Verified companies, list fields only. */
const readSummaries = cached("summaries-v2", async (): Promise<CompanySummary[]> => {
  const db = getSql();
  if (!db) return [];
  try {
    const rows = await db<SummaryRow[]>`
      SELECT
        slug,
        name,
        category,
        verification_status,
        last_verified,
        payload->>'tagline'          AS tagline,
        payload->>'hq'               AS hq,
        payload->'domains'           AS domains,
        payload->'officeCities'      AS office_cities,
        payload->'officeCountries'   AS office_countries,
        payload->'tags' ? ${NON_IT_TAG} AS non_it
      FROM company_profiles
      WHERE verification_status = 'verified'
      ORDER BY name ASC, slug ASC
    `;
    return rows.map((row) => ({
      slug: row.slug,
      name: row.name,
      category: row.category,
      verificationStatus: row.verification_status,
      lastVerified: row.last_verified ?? "",
      tagline: row.tagline ?? "",
      hq: row.hq ?? "",
      domains: row.domains ?? [],
      officeCities: row.office_cities ?? undefined,
      officeCountries: row.office_countries ?? undefined,
      nonIt: row.non_it === true || undefined,
    }));
  } catch (error) {
    if (isMissingTable(error)) return [];
    throw error;
  }
});

/** One full profile. Cached per slug. */
const readProfile = cached(
  "profile-v2",
  async (slug: string): Promise<CompanyProfile | null> => {
    const db = getSql();
    if (!db) return null;
    try {
      const rows = await db`
        SELECT payload
        FROM company_profiles
        WHERE slug = ${slug}
          AND verification_status = 'verified'
        LIMIT 1
      `;
      // null, not undefined: the data cache stores JSON, and undefined would read back as a miss.
      return (rows[0]?.payload as CompanyProfile | undefined) ?? null;
    } catch (error) {
      if (isMissingTable(error)) return null;
      throw error;
    }
  },
  PROFILE_REVALIDATE_SECONDS,
);

type SitemapRow = { slug: string; last_verified: string | null };

const readSitemapRows = cached("sitemap-v2", async (): Promise<SitemapRow[]> => {
  const db = getSql();
  if (!db) return [];
  try {
    return await db<SitemapRow[]>`
      SELECT slug, last_verified
      FROM company_profiles
      WHERE verification_status = 'verified'
      ORDER BY slug ASC
    `;
  } catch (error) {
    if (isMissingTable(error)) return [];
    throw error;
  }
});

// React `cache` dedupes calls within one render; `unstable_cache` shares results across requests.
export const getCatalogMetadata = cache(() => readMetadata());
export const getCatalogSummaries = cache(() => readSummaries());
export const getCatalogSitemapRows = cache(() => readSitemapRows());
/**
 * Checks the cached list first, so made-up addresses (mostly bots) never reach the database.
 * If the list can't be read, falls through to the profile, which throws when the database is down.
 */
export const getCatalogCompanyBySlug = cache(
  async (slug: string): Promise<CompanyProfile | undefined> => {
    const { companies, unavailable } = await getCatalogSummariesSafe();
    if (!unavailable && !companies.some((company) => company.slug === slug)) return undefined;
    return (await readProfile(slug)) ?? undefined;
  },
);

export type CatalogRead = {
  companies: CompanySummary[];
  /** True when the database could not be reached, so `companies` is empty for that reason. */
  unavailable: boolean;
};

/**
 * Like getCatalogSummaries, but never throws. Use it where a page can still be useful
 * without the catalog (header search, home, directory). Pages that would show a wrong
 * answer without the database — a company profile, the sitemap — should keep the
 * throwing readers so the error page is shown instead.
 */
export const getCatalogSummariesSafe = cache(async (): Promise<CatalogRead> => {
  const { value, failed } = await withDbFallback(
    "Catalog companies",
    () => readSummaries(),
    [] as CompanySummary[],
  );
  return { companies: value, unavailable: failed };
});

export const getCatalogMetadataSafe = cache(async (): Promise<CatalogMetadata> => {
  const { value } = await withDbFallback("Catalog metadata", () => readMetadata(), DEFAULT_METADATA);
  return value;
});
