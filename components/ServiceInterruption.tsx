"use client";

import { useCallback, useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";
import { SITE_NAME } from "@/lib/site-meta";

type ServiceInterruptionProps = {
  onRetry: () => void | Promise<void>;
  /** Next.js error digest, shown so a visitor can quote it when they write in. */
  reference?: string;
  previewBanner?: ReactNode;
};

/** One automatic retry. Long enough for the database circuit breaker (30s) to reopen. */
const AUTO_RETRY_SECONDS = 30;

export function ServiceInterruption({ onRetry, reference, previewBanner }: ServiceInterruptionProps) {
  const [retrying, startRetry] = useTransition();
  const [offline, setOffline] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(AUTO_RETRY_SECONDS);
  const autoRetried = useRef(false);

  useEffect(() => {
    document.title = `Page didn't load — ${SITE_NAME}`;
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  const handleRetry = useCallback(() => {
    setCountdown(null);
    // A transition keeps `retrying` true while the segment is fetched again.
    startRetry(async () => {
      await onRetry();
    });
  }, [onRetry]);

  useEffect(() => {
    if (countdown === null || offline) return;
    if (countdown <= 0) {
      if (!autoRetried.current) {
        autoRetried.current = true;
        handleRetry();
      }
      return;
    }
    const timer = window.setTimeout(() => setCountdown((s) => (s === null ? null : s - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [countdown, offline, handleRetry]);

  return (
    <div className="status-interrupt">
      {previewBanner}
      <header className="status-interrupt-nav">
        <Link href="/" className="app-brand" aria-label={`${SITE_NAME} home`}>
          <BrandMark />
        </Link>
        <Link href="/contact" className="status-interrupt-nav-link">
          Contact
        </Link>
      </header>

      <main className="status-interrupt-main">
        <div className="status-interrupt-card">
          <div className="status-interrupt-orb" aria-hidden>
            <span className="status-interrupt-ring" />
            <span className="status-interrupt-ring inner" />
            <BrandMark />
          </div>

          {offline ? (
            <>
              <h1>You seem to be offline</h1>
              <p className="status-interrupt-lead">
                Check your internet connection. This page will load again once you&apos;re back
                online.
              </p>
            </>
          ) : (
            <>
              <h1>This page didn&apos;t load</h1>
              <p className="status-interrupt-lead">
                Something went wrong on our side, not yours. It is usually back within a minute or
                two.
              </p>
            </>
          )}

          <div className="status-interrupt-actions">
            <button
              type="button"
              className="app-btn primary lg"
              onClick={handleRetry}
              disabled={retrying}
            >
              {retrying ? "Trying again…" : "Try again"}
            </button>
            <Link href="/" className="app-btn outline lg">
              Go to home
            </Link>
          </div>

          <p className="status-interrupt-note" aria-live="polite">
            {retrying
              ? "Loading the page again…"
              : countdown !== null && countdown > 0 && !offline
                ? `We'll try again automatically in ${countdown}s.`
                : "Still not working? Search for a company from the home page, or try again later."}
          </p>

          <p className="status-interrupt-help">
            If it keeps happening, <Link href="/contact">tell us</Link>
            {reference ? (
              <>
                {" "}and mention reference <code>{reference}</code>
              </>
            ) : null}
            .
          </p>
        </div>
      </main>
    </div>
  );
}
