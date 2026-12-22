"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";
import { GlobalCompanySearch } from "@/components/GlobalCompanySearch";
import type { CompanySearchEntry } from "@/lib/company-search";
import {
  IconBrief,
  IconClose,
  IconCompanies,
  IconFeedback,
  IconHome,
  IconMenu,
  IconQueue,
  IconSubmit,
} from "@/components/PortalIcons";

type NavKey = "home" | "companies" | "queue" | "guides" | "submit" | "feedback";

type AppHeaderProps = {
  active?: NavKey;
  trailing?: React.ReactNode;
  searchEntries?: CompanySearchEntry[];
  /** Off on the home page, whose hero already has the same search. */
  showSearch?: boolean;
};

const NAV_ITEMS: Array<{
  key: NavKey;
  href: string;
  label: string;
  Icon: typeof IconHome;
}> = [
  { key: "home", href: "/", label: "Home", Icon: IconHome },
  { key: "companies", href: "/companies", label: "Companies", Icon: IconCompanies },
  { key: "queue", href: "/coming-soon", label: "Review queue", Icon: IconQueue },
  { key: "guides", href: "/guides", label: "Guides", Icon: IconBrief },
  { key: "submit", href: "/submit", label: "Submit request", Icon: IconSubmit },
  { key: "feedback", href: "/feedback", label: "Feedback", Icon: IconFeedback },
];

const DESKTOP_LINKS = NAV_ITEMS.filter(({ key }) =>
  key === "companies" || key === "queue" || key === "guides",
);

export function AppHeader({ active, trailing, searchEntries, showSearch = true }: AppHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    document.body.classList.toggle("nav-menu-open", menuOpen);
    return () => document.body.classList.remove("nav-menu-open");
  }, [menuOpen]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <>
      <div className="app-nav-inner">
        <Link href="/" className="app-brand" aria-label="Know Your IT Hub home">
          <BrandMark />
        </Link>

        {showSearch ? (
          <div className="app-nav-search">
            <GlobalCompanySearch variant="nav" entries={searchEntries} />
          </div>
        ) : (
          <div className="app-nav-search" aria-hidden="true" />
        )}

        <div className="app-nav-end">
          <nav className="app-nav-links" aria-label="Main">
            {DESKTOP_LINKS.map(({ key, href, label }) => (
              <Link
                key={key}
                href={href}
                className={`app-nav-link ${active === key ? "active" : ""}`.trim()}
                aria-current={active === key ? "page" : undefined}
              >
                {label}
              </Link>
            ))}
          </nav>

          <Link
            href="/submit"
            className={`app-nav-cta ${active === "submit" ? "active" : ""}`.trim()}
            aria-current={active === "submit" ? "page" : undefined}
          >
            <IconSubmit size={15} />
            Submit request
          </Link>

          {trailing && <div className="app-nav-trailing">{trailing}</div>}

          <button
            type="button"
            className="app-nav-menu-btn"
            aria-expanded={menuOpen}
            aria-controls="app-mobile-nav"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <IconClose size={20} /> : <IconMenu size={20} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <button
          type="button"
          className="app-nav-backdrop"
          aria-label="Close menu"
          onClick={() => setMenuOpen(false)}
        />
      )}

      {showSearch && (
        <div className="app-nav-search-mobile-bar">
          <GlobalCompanySearch
            variant="nav"
            inputId="global-company-search-bar"
            entries={searchEntries}
          />
        </div>
      )}

      <nav
        id="app-mobile-nav"
        className={`app-nav-mobile ${menuOpen ? "open" : ""}`.trim()}
        aria-label="Mobile"
        aria-hidden={!menuOpen}
      >
        <ul className="app-nav-mobile-list">
          {NAV_ITEMS.map(({ key, href, label, Icon }) => (
            <li key={key}>
              <Link
                href={href}
                className={active === key ? "active" : undefined}
                aria-current={active === key ? "page" : undefined}
                onClick={() => setMenuOpen(false)}
              >
                <Icon size={20} />
                <span>{label}</span>
              </Link>
            </li>
          ))}
        </ul>
        {trailing && <div className="app-nav-mobile-trailing">{trailing}</div>}
      </nav>
    </>
  );
}
