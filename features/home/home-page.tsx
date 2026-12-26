import Link from "next/link";
import {
  CATEGORY_LABELS,
  type CompanyCategory,
  type CompanySummary,
} from "@/lib/companies";
import { CatalogPaused } from "@/components/CatalogPaused";
import { GlobalCompanySearch } from "@/components/GlobalCompanySearch";
import type { CompanySearchEntry } from "@/lib/company-search";
import {
  IconArrowRight,
  IconFeedback,
  IconLink,
  IconNodes,
  IconPackage,
  IconShieldCheck,
  IconSubmit,
  IconUsers,
} from "@/components/PortalIcons";

const FEATURED_COUNT = 6;
const QUICK_PICKS = 5;

type TypeId = Exclude<CompanyCategory, "unknown">;

const TYPES: Array<{
  id: TypeId;
  icon: typeof IconPackage;
  summary: string;
  dayToDay: string;
}> = [
  {
    id: "product",
    icon: IconPackage,
    summary: "Builds and sells its own software. Revenue comes from the product.",
    dayToDay: "You work on one product for a long time and see how users react to it.",
  },
  {
    id: "service",
    icon: IconUsers,
    summary: "Delivers technology work for client companies: projects, support, consulting.",
    dayToDay: "You move between client projects and tech stacks, often on client timelines.",
  },
  {
    id: "hybrid",
    icon: IconNodes,
    summary: "Runs its own platform and also has large delivery or operations teams.",
    dayToDay: "Depends on the team: some build the platform, others run operations at scale.",
  },
];

const STEPS = [
  {
    icon: IconLink,
    title: "Official pages first",
    body: "We read the company's own site: what it sells, who its customers are, where it has offices.",
  },
  {
    icon: IconShieldCheck,
    title: "A person decides the label",
    body: "Not scraped from job posts or review sites. Someone reads the sources and assigns the type.",
  },
  {
    icon: IconSubmit,
    title: "Sources you can open",
    body: "Every profile lists the pages we used. Spot something wrong? Send a correction.",
  },
];

type HomePageProps = {
  companies: CompanySummary[];
  /** The catalog could not be read: show no search, counts or company links. */
  catalogUnavailable?: boolean;
  searchEntries: CompanySearchEntry[];
  metadata: { dataYear: string | number; catalogUpdated: string };
  queueCounts?: { awaitingReview: number; inProgress: number };
};

function byNewest(companies: CompanySummary[]) {
  return [...companies].sort((a, b) => (b.lastVerified || "").localeCompare(a.lastVerified || ""));
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function HomePage({
  companies,
  catalogUnavailable = false,
  searchEntries,
  metadata,
  queueCounts = { awaitingReview: 0, inProgress: 0 },
}: HomePageProps) {
  const live = !catalogUnavailable && companies.length > 0;
  const newest = byNewest(companies);
  const featured = newest.slice(0, FEATURED_COUNT);
  const quickPicks = newest.slice(0, QUICK_PICKS);

  const byType = TYPES.map((type) => {
    // The descriptions above are about IT work, so Non-IT companies are counted separately.
    const inType = companies.filter((company) => company.category === type.id && !company.nonIt);
    return { ...type, count: inType.length, examples: inType.slice(0, 2) };
  });

  const nonItCount = companies.filter((company) => company.nonIt).length;
  const queued = queueCounts.awaitingReview + queueCounts.inProgress;

  return (
    <div className="home">
      {live ? (
        <section className="home-hero" aria-labelledby="home-title">
          <p className="home-pill">
            <span className="home-pill-dot" aria-hidden="true" />
            {companies.length} companies verified · updated {formatDate(metadata.catalogUpdated)}
          </p>
          <h1 id="home-title">
            Product, service or hybrid?
            <span>Know before you apply.</span>
          </h1>
          <p className="home-lead">
            Look up an IT company to see what it builds, where its offices are and how big it is.
            Every profile is checked by a person against the company&apos;s own pages.
          </p>

          <div className="home-search">
            <GlobalCompanySearch variant="nav" inputId="hero-company-search" entries={searchEntries} />
          </div>

          {quickPicks.length > 0 && (
            <div className="home-quick">
              <span>Recently added:</span>
              <ul>
                {quickPicks.map((company) => (
                  <li key={company.slug}>
                    <Link href={`/companies/${company.slug}`}>{company.name}</Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <Link href="/companies" className="home-hero-link">
            Browse all {companies.length} companies <IconArrowRight size={15} />
          </Link>
        </section>
      ) : catalogUnavailable ? (
        <CatalogPaused variant="page" retryHref="/" />
      ) : (
        <section className="home-hero" aria-labelledby="home-title">
          <h1 id="home-title">
            Product, service or hybrid?
            <span>Know before you apply.</span>
          </h1>
          <p className="home-lead">
            The first verified profiles are being prepared. Tell us which company you want to see
            first.
          </p>
          <div className="catalog-paused-actions">
            <Link href="/submit" className="home-btn home-btn-primary">
              <IconSubmit size={16} />
              Request a company
            </Link>
          </div>
        </section>
      )}

      <section className="home-section" aria-labelledby="types-title">
        <div className="home-section-head">
          <h2 id="types-title">What the labels mean</h2>
          <p>The type tells you what kind of work you&apos;re likely to do there.</p>
        </div>
        <ul className="home-types">
          {byType.map(({ id, icon: Icon, summary, dayToDay, count, examples }) => (
            <li key={id} className={`home-type home-type-${id}`}>
              <div className="home-type-top">
                <span className="home-type-icon" aria-hidden="true">
                  <Icon size={20} />
                </span>
                <h3>{CATEGORY_LABELS[id]}</h3>
              </div>
              <p>{summary}</p>
              <p className="home-type-day">{dayToDay}</p>
              {live && count > 0 && (
                <div className="home-type-foot">
                  {examples.length > 0 && (
                    <span className="home-type-examples">
                      e.g.{" "}
                      {examples.map((company, i) => (
                        <span key={company.slug}>
                          {i > 0 && ", "}
                          <Link href={`/companies/${company.slug}`}>{company.name}</Link>
                        </span>
                      ))}
                    </span>
                  )}
                  <Link href={`/companies?type=${id}&sector=it`} className="home-type-all">
                    See {count} <IconArrowRight size={14} />
                  </Link>
                </div>
              )}
            </li>
          ))}
        </ul>
        {live && nonItCount > 0 && (
          <p className="home-non-it">
            <span className="tag non-it">Non-IT</span> marks companies whose main business is something
            else, such as retail or banking. Each profile says what they do.{" "}
            <Link href="/companies?sector=non-it">See {nonItCount}</Link>
          </p>
        )}
      </section>

      {live && featured.length > 0 && (
        <section className="home-section" aria-labelledby="recent-title">
          <div className="home-section-head home-section-head-row">
            <div>
              <h2 id="recent-title">Recently verified</h2>
              <p>The newest profiles in the directory.</p>
            </div>
            <Link href="/companies" className="home-text-link">
              See all <IconArrowRight size={14} />
            </Link>
          </div>
          <ul className="home-cards">
            {featured.map((company) => (
              <li key={company.slug}>
                <Link href={`/companies/${company.slug}`} className="home-card">
                  <span className="home-card-initial" aria-hidden="true">
                    {company.name.charAt(0)}
                  </span>
                  <span className="home-card-body">
                    <strong>{company.name}</strong>
                    <span className="home-card-tagline">{company.tagline}</span>
                    <span className="home-card-meta">
                      {company.nonIt && <span className="tag non-it">Non-IT</span>}
                      {company.category !== "unknown" && (
                        <span className={`tag ${company.category}`}>{CATEGORY_LABELS[company.category]}</span>
                      )}
                      {company.hq && <span>{company.hq.split(",")[0]?.trim()}</span>}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="home-section" aria-labelledby="how-title">
        <div className="home-section-head">
          <h2 id="how-title">How a profile gets verified</h2>
        </div>
        <ol className="home-steps">
          {STEPS.map(({ icon: Icon, title, body }, index) => (
            <li key={title}>
              <span className="home-step-num" aria-hidden="true">
                {index + 1}
              </span>
              <span className="home-step-icon" aria-hidden="true">
                <Icon size={18} />
              </span>
              <h3>{title}</h3>
              <p>{body}</p>
            </li>
          ))}
        </ol>
      </section>

      {!catalogUnavailable && (
      <section className="home-band" aria-labelledby="band-title">
        <div>
          <h2 id="band-title">Can&apos;t find a company?</h2>
          <p>
            Ask us to add it, no sign-up needed. We check official pages before anything goes live.
          </p>
          {live && queued > 0 && (
            <p className="home-band-queue">
              <Link href="/coming-soon">
                {queued} {queued === 1 ? "company is" : "companies are"} in the review queue right now →
              </Link>
            </p>
          )}
        </div>
        <div className="home-band-actions">
          <Link href="/submit" className="home-btn home-btn-light">
            <IconSubmit size={16} />
            Request a company
          </Link>
          <Link href="/feedback" className="home-btn home-btn-outline-light">
            <IconFeedback size={16} />
            Share feedback
          </Link>
        </div>
      </section>
      )}
    </div>
  );
}
