import type { MetadataRoute } from "next";
import { GUIDES } from "@/features/guides/guides";
import { getSiteUrl } from "@/lib/site-meta";
import { getCatalogMetadata, getCatalogSitemapRows } from "@/lib/catalog-db";

export const dynamic = "force-dynamic";

const STATIC_PATHS: { path: string; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]; priority: number }[] = [
  { path: "", changeFrequency: "weekly", priority: 1 },
  { path: "/companies", changeFrequency: "daily", priority: 0.9 },
  { path: "/about", changeFrequency: "monthly", priority: 0.7 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.7 },
  { path: "/guides", changeFrequency: "monthly", priority: 0.8 },
  { path: "/privacy-policy", changeFrequency: "yearly", priority: 0.3 },
  { path: "/terms-and-conditions", changeFrequency: "yearly", priority: 0.3 },
];

function toUrl(base: string, path: string) {
  const normalized = path === "" ? "/" : path;
  return `${base}${normalized === "/" ? "/" : normalized}`;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl("https://knowyourithub.com");
  const [companies, metadata] = await Promise.all([getCatalogSitemapRows(), getCatalogMetadata()]);
  const catalogDate = new Date(metadata.catalogUpdated);

  const staticEntries: MetadataRoute.Sitemap = STATIC_PATHS.map(({ path, changeFrequency, priority }) => ({
    url: toUrl(base, path),
    lastModified: catalogDate,
    changeFrequency,
    priority,
  }));

  const guideEntries: MetadataRoute.Sitemap = GUIDES.map((guide) => ({
    url: toUrl(base, `/guides/${guide.slug}`),
    lastModified: new Date(guide.updated),
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const companyEntries: MetadataRoute.Sitemap = companies.map((company) => ({
    url: toUrl(base, `/companies/${company.slug}`),
    lastModified: company.last_verified ? new Date(company.last_verified) : catalogDate,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticEntries, ...guideEntries, ...companyEntries];
}
