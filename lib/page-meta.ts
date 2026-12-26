import type { Metadata } from "next";
import { CATEGORY_LABELS, isNonIt, type CompanyProfile } from "./companies";
import { SITE_NAME } from "./site-meta";

/**
 * Titles, descriptions and link-preview (Open Graph / Twitter) tags for every public page.
 * Preview images are drawn by app/og/[page] and app/og/companies/[slug].
 */

export const PREVIEW_IMAGE_SIZE = { width: 1200, height: 630 };

/** Raise this when the image design changes, so apps and the CDN fetch the new images. */
const IMAGE_VERSION = 2;

type PageEntry = {
  path: string;
  /** Page title. The site name is added after it, except on the home page. */
  title: string;
  description: string;
  /** Text drawn on the preview image. */
  card: { eyebrow: string; headline: string; text: string };
};

export const PAGES = {
  home: {
    path: "/",
    title: `${SITE_NAME} — Company type directory`,
    description:
      "Look up an IT company and see whether it is product-based, service-based or hybrid before you apply.",
    card: {
      eyebrow: "Company type directory",
      headline: "Product, service or hybrid?",
      text: "Know your company type before you apply.",
    },
  },
  companies: {
    path: "/companies",
    title: "Companies",
    description:
      "Browse verified product-based and service-based companies. Filter by location, type, and industry.",
    card: {
      eyebrow: "Directory",
      headline: "Browse verified companies",
      text: "Filter by city, company type or industry.",
    },
  },
  submit: {
    path: "/submit",
    title: "Submit request form",
    description:
      "Use this form to request a new company or suggest an edit to a profile. No sign-in required.",
    card: {
      eyebrow: "No sign-in required",
      headline: "Submit request form",
      text: "Ask us to add a company or correct a profile.",
    },
  },
  "coming-soon": {
    path: "/coming-soon",
    title: "Review Queue",
    description:
      "Browse companies in progress and awaiting review before they become verified profiles.",
    card: {
      eyebrow: "Coming soon",
      headline: "Review queue",
      text: "Company requests being checked before they are published.",
    },
  },
  feedback: {
    path: "/feedback",
    title: "Feedback",
    description: "Share whether Know Your IT Hub helped you pick the right company for your career.",
    card: {
      eyebrow: "Your opinion matters",
      headline: "Site feedback",
      text: "Did the site help you before applying? Tell us.",
    },
  },
  contact: {
    path: "/contact",
    title: "Contact",
    description: "Contact Know Your IT Hub for questions, privacy requests, or partnerships.",
    card: {
      eyebrow: "Get in touch",
      headline: "Contact us",
      text: "Questions, privacy requests and partnerships.",
    },
  },
  about: {
    path: "/about",
    title: "About",
    description:
      "Learn who runs Know Your IT Hub, how we verify product vs service company profiles, and how to contact us.",
    card: {
      eyebrow: "About us",
      headline: "Who we are and how we verify",
      text: "How company profiles are checked before they are published.",
    },
  },
  "privacy-policy": {
    path: "/privacy-policy",
    title: "Privacy Policy",
    description:
      "What information Know Your IT Hub collects, how it is used, and the choices you have.",
    card: {
      eyebrow: "Policy",
      headline: "Privacy policy",
      text: "What we collect, how it is used, and your choices.",
    },
  },
  "terms-and-conditions": {
    path: "/terms-and-conditions",
    title: "Terms and Conditions",
    description:
      "Terms for using Know Your IT Hub: acceptable use, data accuracy, submissions and liability.",
    card: {
      eyebrow: "Policy",
      headline: "Terms and conditions",
      text: "Acceptable use, accuracy, submissions and liability.",
    },
  },
  brief: {
    path: "/brief",
    title: "The Brief",
    description:
      "Stakeholder brief: what Know Your IT Hub covers — product vs service companies, profiles, feasibility, and roadmap.",
    card: {
      eyebrow: "Stakeholder brief",
      headline: "The brief",
      text: "What the directory covers, and the roadmap.",
    },
  },
} satisfies Record<string, PageEntry>;

export type PageKey = keyof typeof PAGES;

export function isPageKey(value: string): value is PageKey {
  return Object.hasOwn(PAGES, value);
}

type SocialInput = {
  title: string;
  description: string;
  /** Omit when there is no page to point to (not found, site-wide defaults). */
  path?: string;
  image: string;
  imageAlt: string;
};

/**
 * Next replaces a parent's `openGraph` and `twitter` as a whole, never field by field, so
 * always set both from here. Relative URLs are made absolute by `metadataBase`.
 */
export function socialMetadata({
  title,
  description,
  path,
  image,
  imageAlt,
}: SocialInput): Pick<Metadata, "openGraph" | "twitter"> {
  const images = [{ url: image, ...PREVIEW_IMAGE_SIZE, type: "image/png", alt: imageAlt }];
  return {
    openGraph: { title, description, url: path, siteName: SITE_NAME, type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export function pageImage(key: PageKey) {
  const { headline, text } = PAGES[key].card;
  return { image: `/og/${key}.png?v=${IMAGE_VERSION}`, imageAlt: `${SITE_NAME}: ${/[?.]$/.test(headline) ? headline : `${headline}.`} ${text}` };
}

export function pageMetadata(key: PageKey): Metadata {
  const { path, title, description } = PAGES[key];
  const isHome = key === "home";
  return {
    title: isHome ? { absolute: title } : title,
    description,
    ...socialMetadata({
      title: isHome ? title : `${title} | ${SITE_NAME}`,
      description,
      path,
      ...pageImage(key),
    }),
  };
}

/** For addresses that have nothing to show, such as an unknown company. */
export function notFoundMetadata(title: string): Metadata {
  return {
    title,
    ...socialMetadata({
      title: `${title} | ${SITE_NAME}`,
      description: PAGES.home.description,
      ...pageImage("home"),
    }),
  };
}

/** Stored values that mean "we don't know", which a preview should leave out. */
const PLACEHOLDER = /^(unknown|n\/?a|none|tbd|-+|not (\w+ )?(disclosed|available|specified|known))\.?$/i;

function known(value: string | number | null | undefined) {
  const text = String(value ?? "").trim();
  return text && !PLACEHOLDER.test(text) ? text : undefined;
}

export type CompanyCard = {
  name: string;
  category: CompanyProfile["category"];
  typeLabel?: string;
  tagline?: string;
  facts: { label: string; value: string }[];
};

/** What a company's preview shows. Stored profile values only; missing ones are left out. */
export function getCompanyCard(company: CompanyProfile): CompanyCard {
  const typeLabel = CATEGORY_LABELS[company.category];
  const industry = (company.domains ?? []).map(known).filter(Boolean).slice(0, 2).join(", ");
  const facts = [
    { label: "Headquarters", value: known(company.hq) },
    { label: "Founded", value: known(company.founded) },
    { label: "Industry", value: known(industry) },
  ];
  return {
    name: company.name,
    category: company.category,
    typeLabel: isNonIt(company) ? "Non-IT company" : typeLabel ? `${typeLabel} company` : undefined,
    tagline: known(company.tagline),
    facts: facts.filter((fact): fact is { label: string; value: string } => Boolean(fact.value)),
  };
}

/** Short fingerprint, so a changed profile gets a new image address and skips old caches. */
function fingerprint(value: unknown) {
  let hash = 5381;
  for (const char of JSON.stringify(value)) hash = (Math.imul(hash, 33) ^ char.codePointAt(0)!) >>> 0;
  return hash.toString(36);
}

export function companySocialMetadata(company: CompanyProfile) {
  const card = getCompanyCard(company);
  const sentences = [
    card.typeLabel,
    card.tagline,
    ...card.facts.map(({ label, value }) => `${label}: ${value}`),
  ].filter((part): part is string => Boolean(part));

  return socialMetadata({
    title: `${card.name}: ${card.typeLabel ?? "company"} profile`,
    description:
      sentences.map((part) => part.replace(/\.$/, "")).join(". ") + (sentences.length ? "." : "") ||
      `${card.name} on ${SITE_NAME}`,
    path: `/companies/${company.slug}`,
    image: `/og/companies/${company.slug}.png?v=${fingerprint([IMAGE_VERSION, card])}`,
    imageAlt: [card.name, card.typeLabel, `${SITE_NAME} profile`].filter(Boolean).join(", "),
  });
}
