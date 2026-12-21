import { cache } from "react";
import Link from "next/link";
import { AppHeader } from "@/components/AppHeader";
import { BrandMark } from "@/components/BrandMark";
import { SubscriberPill } from "@/components/SubscriberPill";
import { getCatalogSummariesSafe } from "@/lib/catalog-db";
import { ALL_SEARCH_ENTRIES } from "@/lib/companies";
import { companyProfileToEntry } from "@/lib/company-search";
import stats from "@/data/site-stats.json";

type AppShellProps = {
  children: React.ReactNode;
  active?: "home" | "companies" | "queue" | "brief" | "submit" | "feedback" | "about" | "contact";
  wide?: boolean;
};

const FOOTER_COLUMNS = [
  {
    title: "Catalog",
    links: [
      { href: "/companies", label: "Companies" },
      { href: "/coming-soon", label: "Review queue" },
      { href: "/brief", label: "The Brief" },
    ],
  },
  {
    title: "Contribute",
    links: [
      { href: "/submit", label: "Submit request" },
      { href: "/feedback", label: "Feedback" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "About",
    links: [
      { href: "/about", label: "About us" },
      { href: "/privacy-policy", label: "Privacy Policy" },
      { href: "/terms-and-conditions", label: "Terms" },
    ],
  },
] as const;

/**
 * Header search entries: live catalog plus bundled entries; falls back to bundled only.
 * Slim on purpose (slug, name, type, status, industries): this list is embedded in every page.
 */
export const getSearchEntries = cache(async () => {
  const { companies } = await getCatalogSummariesSafe();
  const catalogEntries = companies.map(companyProfileToEntry);
  const catalogSlugs = new Set(catalogEntries.map((entry) => entry.slug));
  return [
    ...catalogEntries,
    ...ALL_SEARCH_ENTRIES.filter((entry) => !catalogSlugs.has(entry.slug)),
  ];
});

export async function AppShell({ children, active, wide }: AppShellProps) {
  const showSubscriberPill =
    stats.showSubscriberCount && stats.subscriberCount > 0;
  const { unavailable: catalogUnavailable } = await getCatalogSummariesSafe();
  const searchEntries = await getSearchEntries();

  return (
    <div className="app-shell">
      <header className="app-nav">
        <AppHeader
          active={active === "about" || active === "contact" ? undefined : active}
          trailing={showSubscriberPill ? <SubscriberPill /> : undefined}
          searchEntries={active === "home" ? undefined : searchEntries}
          showSearch={active !== "home"}
        />
      </header>
      <main className={`app-main ${wide ? "app-main-wide" : ""}`.trim()}>
        {catalogUnavailable && (
          <div className="catalog-outage" role="status">
            <strong>Company profiles can&apos;t load right now.</strong> Lists may look empty for a
            few minutes. You can still <Link href="/submit">submit a request</Link>.
          </div>
        )}
        {children}
      </main>
      <footer className="app-footer">
        <div className="app-footer-inner">
          <div className="app-footer-brand">
            <Link href="/" className="app-brand" aria-label="Know Your IT Hub home">
              <BrandMark />
            </Link>
            <p>
              Know your company type before you apply — manually verified profiles from official
              sources.
            </p>
          </div>
          <nav className="app-footer-cols" aria-label="Footer">
            {FOOTER_COLUMNS.map((column) => (
              <div key={column.title} className="app-footer-col">
                <h2>{column.title}</h2>
                <ul>
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href}>{link.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <p className="app-footer-note">
          Community directory. Not affiliated with listed companies.
        </p>
      </footer>
    </div>
  );
}
