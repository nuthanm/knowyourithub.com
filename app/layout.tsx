import type { Metadata } from "next";
import { AdSenseScript } from "@/components/AdSense";
import { CookieConsent } from "@/components/CookieConsent";
import { getAdSenseClient } from "@/lib/adsense";
import { PAGES, pageImage, socialMetadata } from "@/lib/page-meta";
import { SITE_NAME, SITE_TAGLINE, getSiteUrl } from "@/lib/site-meta";
import { fontVariables } from "./fonts";
import "./globals.css";

const siteUrl = getSiteUrl("https://knowyourithub.com");
const adSenseClient = getAdSenseClient();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: PAGES.home.title,
    template: `%s | ${SITE_NAME}`,
  },
  description: `${SITE_TAGLINE}. Product vs service company profiles for job seekers and researchers.`,
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    apple: "/apple-icon",
  },
  // Fallback for pages without their own preview. No `url`, because it would be wrong for them.
  ...socialMetadata({
    title: PAGES.home.title,
    description: PAGES.home.description,
    ...pageImage("home"),
  }),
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
