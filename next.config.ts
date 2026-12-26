import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

const baseSecurityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=()",
  },
];

const productionCsp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://pagead2.googlesyndication.com https://www.googletagmanager.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https:",
  "font-src 'self' data:",
  "connect-src 'self' https://pagead2.googlesyndication.com",
  "frame-src https://googleads.g.doubleclick.net https://tpc.googlesyndication.com",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

/** Profiles removed as duplicates, renamed, or merged into another company: old slug to current slug. */
const movedCompanies: Record<string, string> = {
  autolivery: "autoliv",
  "cigna-investment-management": "cigna-group",
  centurylink: "lumen-technologies",
  "happiest-minds": "happiest-minds-technologies",
  "hartford-financial-services-group": "hartford-financial-services",
  "northrop-grumman-innovation-systems": "northrop-grumman",
  "raytheon-technologies": "rtx-corporation",
  "cabot-oil-gas": "devon-energy",
  "coterra-energy": "devon-energy",
  "discover-financial-services": "capital-one-financial",
  "interpublic-group": "omnicom-group",
};

const nextConfig: NextConfig = {
  images: { unoptimized: true },
  // Always put title and preview tags in <head>. By default Next streams them into <body> for
  // user agents it doesn't know, and link crawlers such as Telegram's are not on its list.
  htmlLimitedBots: /.*/,
  async headers() {
    const headers = [...baseSecurityHeaders];
    if (isProd) {
      headers.push({ key: "Content-Security-Policy", value: productionCsp });
    }
    return [{ source: "/(.*)", headers }];
  },
  async redirects() {
    return [
      { source: "/privacy", destination: "/privacy-policy", permanent: true },
      { source: "/terms", destination: "/terms-and-conditions", permanent: true },
      { source: "/prototype", destination: "/", permanent: false },
      ...Object.entries(movedCompanies).map(([from, to]) => ({
        source: `/companies/${from}`,
        destination: `/companies/${to}`,
        permanent: true,
      })),
    ];
  },
};

export default nextConfig;
