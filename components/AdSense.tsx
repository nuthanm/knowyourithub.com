"use client";

import Script from "next/script";
import { useEffect, useState } from "react";
import { getAdSenseClient } from "@/lib/adsense";
import { getAdConsent } from "./CookieConsent";

export function AdSenseScript() {
  const client = getAdSenseClient();
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    function sync() {
      setEnabled(getAdConsent() === "accepted" && client !== null);
    }
    sync();
    window.addEventListener("knowyourithub-consent-change", sync);
    return () => window.removeEventListener("knowyourithub-consent-change", sync);
  }, [client]);

  if (!enabled || !client) return null;

  return (
    <Script
      id="adsense-script"
      async
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`}
      crossOrigin="anonymous"
      strategy="afterInteractive"
    />
  );
}

/** Renders nothing without a `slot`: AdSense rejects ad units that have no ad unit ID. */
export function AdSlot({ slot, format = "auto" }: { slot?: string; format?: string }) {
  const client = getAdSenseClient();
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    function sync() {
      setEnabled(getAdConsent() === "accepted" && client !== null);
    }
    sync();
    window.addEventListener("knowyourithub-consent-change", sync);
    return () => window.removeEventListener("knowyourithub-consent-change", sync);
  }, [client]);

  useEffect(() => {
    if (!enabled || !slot) return;
    try {
      // @ts-expect-error adsbygoogle global
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // ignore ad push failures
    }
  }, [enabled, slot]);

  if (!enabled || !client || !slot) return null;

  return (
    <ins
      className="adsbygoogle ad-slot"
      style={{ display: "block" }}
      data-ad-client={client}
      data-ad-slot={slot}
      data-ad-format={format}
      data-full-width-responsive="true"
    />
  );
}
