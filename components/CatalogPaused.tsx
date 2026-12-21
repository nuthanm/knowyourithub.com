import Link from "next/link";
import { IconRefresh, IconSubmit } from "@/components/PortalIcons";

type CatalogPausedProps = {
  /** "page" fills the top of a page (home, directory); "inline" sits inside other content. */
  variant?: "page" | "inline";
  /** Where "Check again" reloads. */
  retryHref?: string;
};

/**
 * Shown instead of search, lists and counts when company profiles can't be read.
 * Offers only things that still work, so nothing on screen leads to an empty page.
 */
export function CatalogPaused({ variant = "page", retryHref = "/" }: CatalogPausedProps) {
  const Heading = variant === "page" ? "h1" : "h2";

  return (
    <section className={`catalog-paused catalog-paused-${variant}`} aria-labelledby="catalog-paused-title">
      <span className="catalog-paused-icon" aria-hidden="true">
        <IconRefresh size={22} />
      </span>
      <p className="catalog-paused-eyebrow">Temporarily unavailable</p>
      <Heading id="catalog-paused-title">Company profiles are offline for now</Heading>
      <p className="catalog-paused-lead">
        We can&apos;t show company profiles at the moment, so search and the directory are switched
        off until they&apos;re back. Nothing is wrong on your side.
      </p>
      <div className="catalog-paused-actions">
        <Link href="/submit" className="home-btn home-btn-primary">
          <IconSubmit size={16} />
          Request a company
        </Link>
        <a href={retryHref} className="home-btn home-btn-ghost">
          Check again
        </a>
      </div>
      <p className="catalog-paused-note">
        Requests still reach our team while profiles are offline.
      </p>
    </section>
  );
}
