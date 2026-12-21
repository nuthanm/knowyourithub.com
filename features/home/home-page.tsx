import Link from "next/link";
import {
  CATEGORY_LABELS,
  type CompanyCategory,
  type CompanySummary,
} from "@/lib/companies";
import { CategoryGuide } from "@/components/CategoryGuide";
import { GlobalCompanySearch } from "@/components/GlobalCompanySearch";
import { VerificationStatusTag } from "@/components/VerificationStatusTag";
import type { CompanySearchEntry } from "@/lib/company-search";
import {
  IconArrowRight,
  IconNodes,
  IconPackage,
  IconSubmit,
  IconUsers,
} from "@/components/PortalIcons";

const CATALOG_GOAL = 1000;
const FEATURED_COUNT = 6;

function categoryClass(category: CompanyCategory) {
  if (category === "product") return "tag product";
  if (category === "service") return "tag service";
  if (category === "hybrid") return "tag hybrid";
  return "tag";
}

function pct(part: number, total: number) {
  if (total <= 0) return "0%";
  return `${Math.round((part / total) * 100)}%`;
}

type HomePageProps = {
  companies: CompanySummary[];
  /** The catalog could not be read; show no numbers rather than misleading zeros. */
  catalogUnavailable?: boolean;
  searchEntries: CompanySearchEntry[];
  metadata: { dataYear: string | number; catalogUpdated: string };
  queueCounts?: { awaitingReview: number; inProgress: number };
};

/** Most recently verified first, so returning visitors see what is new. */
function pickFeatured(companies: CompanySummary[]) {
  return [...companies]
    .sort((a, b) => (b.lastVerified || "").localeCompare(a.lastVerified || ""))
    .slice(0, FEATURED_COUNT);
}

export function HomePage({
  companies,
  catalogUnavailable = false,
  searchEntries,
  metadata,
  queueCounts = { awaitingReview: 0, inProgress: 0 },
}: HomePageProps) {
  const verified = companies.length;
  const featured = pickFeatured(companies);
  const categoryCounts = companies.reduce(
    (counts, company) => {
      if (company.category !== "unknown") counts[company.category] += 1;
      return counts;
    },
    { product: 0, service: 0, hybrid: 0 },
  );
  const { awaitingReview, inProgress } = queueCounts;
  const queued = awaitingReview + inProgress;
  const goalPercent = Math.min(100, Math.round((verified / CATALOG_GOAL) * 100));

  const typeStats = [
    { id: "product" as const, label: "Product", icon: IconPackage },
    { id: "service" as const, label: "Service", icon: IconUsers },
    { id: "hybrid" as const, label: "Hybrid", icon: IconNodes },
  ];

  return (
    <div className="landing-page">
      <section className="landing-hero">
        <div className="landing-hero-copy">
          <span className="landing-eyebrow">For job seekers · {metadata.dataYear}</span>
          <h1>
            Know if a company is product or service <span>before you apply</span>
          </h1>
          <p className="landing-lead">
            Search an IT company to see what it builds, where its offices are, and how big it is —
            each profile checked by a person against the company&apos;s own pages.
          </p>
          <div className="landing-hero-search">
            <label htmlFor="hero-company-search" className="sr-only">
              Search companies
            </label>
            <GlobalCompanySearch
              variant="nav"
              inputId="hero-company-search"
              entries={searchEntries}
            />
          </div>
          <div className="landing-hero-actions">
            <Link href="/companies" className="landing-btn primary">
              {verified > 0 ? `Browse ${verified} verified companies` : "Browse companies"}
              <IconArrowRight size={16} />
            </Link>
            <Link href="/submit" className="landing-text-link">
              Can&apos;t find one? Request it
            </Link>
          </div>
        </div>

        {catalogUnavailable ? (
          <aside className="landing-hero-panel landing-hero-panel-paused" aria-label="Catalog at a glance">
            <span className="landing-panel-label">Catalog at a glance</span>
            <p>
              Live numbers are paused for a few minutes while we reconnect. Search and profiles
              will be back shortly.
            </p>
          </aside>
        ) : (
          <aside className="landing-hero-panel" aria-label="Catalog at a glance">
            <div className="landing-panel-head">
              <span className="landing-panel-label">Catalog at a glance</span>
              <span className="landing-panel-updated">Updated {metadata.catalogUpdated}</span>
            </div>
            <div className="landing-panel-score">
              <strong>{verified}</strong>
              <span>verified companies</span>
            </div>
            <div
              className="landing-progress-track"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={CATALOG_GOAL}
              aria-valuenow={verified}
              aria-label={`${verified} of ${CATALOG_GOAL} company goal`}
            >
              <div className="landing-progress-fill" style={{ width: `${goalPercent}%` }} />
            </div>
            <p className="landing-panel-meta landing-panel-goal">
              <span>Goal: {CATALOG_GOAL.toLocaleString()} companies</span>
              <span>{goalPercent}%</span>
            </p>
            <div className="landing-panel-stats">
              {typeStats.map(({ id, label, icon: Icon }) => (
                <div key={id} className={`is-${id}`}>
                  <span className="landing-panel-stat-icon" aria-hidden="true">
                    <Icon size={16} />
                  </span>
                  <span className="landing-panel-stat-label">{label}</span>
                  <strong>{categoryCounts[id]}</strong>
                  <em>{pct(categoryCounts[id], verified)}</em>
                </div>
              ))}
            </div>
          </aside>
        )}
      </section>

      {featured.length > 0 && (
        <section className="landing-featured" aria-labelledby="featured-heading">
          <div className="landing-section-head">
            <div>
              <h2 id="featured-heading">Recently verified</h2>
              <p>Open a profile to see its type, offices, headcount and the sources behind them.</p>
            </div>
            <Link href="/companies" className="landing-text-link">
              See all companies →
            </Link>
          </div>
          <ul className="landing-featured-grid">
            {featured.map((company) => (
              <li key={company.slug}>
                <Link href={`/companies/${company.slug}`} className="landing-company-card">
                  <div className="landing-company-card-top">
                    <h3>{company.name}</h3>
                    <VerificationStatusTag status="verified" size="sm" />
                  </div>
                  <p>{company.tagline}</p>
                  <div className="landing-company-card-meta">
                    {company.category !== "unknown" && (
                      <span className={categoryClass(company.category)}>
                        {CATEGORY_LABELS[company.category]}
                      </span>
                    )}
                    {company.hq && <span>{company.hq.split(",")[0]?.trim()}</span>}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <CategoryGuide />

      <section className="landing-cta" aria-labelledby="landing-cta-heading">
        <div className="landing-cta-copy">
          <h2 id="landing-cta-heading">Missing a company, or spotted something out of date?</h2>
          <p>
            Send it in without signing up. We check every request against official pages before
            anything goes live.
          </p>
          {queued > 0 && (
            <p className="landing-cta-queue">
              <Link href="/coming-soon">
                <strong>{inProgress}</strong> being verified · <strong>{awaitingReview}</strong>{" "}
                waiting in the review queue →
              </Link>
            </p>
          )}
        </div>
        <div className="landing-cta-actions">
          <Link href="/submit" className="landing-btn primary">
            <IconSubmit size={16} />
            Submit request
          </Link>
          <Link href="/feedback" className="landing-btn secondary">
            Share feedback
          </Link>
        </div>
      </section>
    </div>
  );
}
