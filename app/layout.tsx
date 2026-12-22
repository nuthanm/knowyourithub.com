import type { Metadata } from "next";
import { AdSenseScript } from "@/components/AdSense";
import { CookieConsent } from "@/components/CookieConsent";
import { getAdSenseClient } from "@/lib/adsense";
import { SITE_NAME, SITE_TAGLINE, getSiteUrl } from "@/lib/site-meta";
import { fontVariables } from "./fonts";
import "./globals.css";

const siteUrl = getSiteUrl("https://knowyourithub.com");
const adSenseClient = getAdSenseClient();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${SITE_NAME} — Company type directory`,
    template: `%s | ${SITE_NAME}`,
  },
  description: `${SITE_TAGLINE}. Product vs service company profiles for job seekers and researchers.`,
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    apple: "/apple-icon",
  },
  openGraph: {
    title: `${SITE_NAME} — Company type directory`,
    description: "Browse product vs service companies. Submit adds or edits without sign-in.",
    siteName: SITE_NAME,
    url: siteUrl,
    type: "website",
  },
  // Lets AdSense verify the site without loading any ad script before consent.
  ...(adSenseClient ? { other: { "google-adsense-account": adSenseClient } } : {}),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${fontVariables} h-full antialiased`}>
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        {children}
        <CookieConsent />
        <AdSenseScript />
      </body>
    </html>
  );
}
