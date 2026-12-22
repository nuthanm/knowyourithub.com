import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { BRAND_MARK_PATHS } from "@/components/BrandMark";
import { PAGES, PREVIEW_IMAGE_SIZE, type CompanyCard, type PageKey } from "./page-meta";
import { SITE_NAME } from "./site-meta";

/**
 * Link-preview images (1200x630 PNG). Colours match app/globals.css.
 *
 * Teams, and WhatsApp for small previews, crop the image to its middle. Keep the logo, name and
 * type centred and within about 760px, so they are still readable after the crop.
 */
const COLORS = {
  navy: "#0c1929",
  cream: "#f7f5f0",
  soft: "#4a4a4a",
  faint: "#666666",
  accent: "#0a66c2",
};

const TYPE_COLORS: Record<CompanyCard["category"], { background: string; color: string }> = {
  product: { background: "#d4efdf", color: "#057642" },
  service: { background: "#e0e7ff", color: "#4f46e5" },
  hybrid: { background: "#d6eafb", color: "#0a5cad" },
  unknown: { background: "#e8e4dc", color: "#4a4a4a" },
};

const SITE_HOST = "knowyourithub.com";

const SAFE_WIDTH = 760;
const twoLines = { display: "block", lineClamp: 2, textAlign: "center" } as const;

let fonts: ReturnType<typeof readFonts> | undefined;

async function readFonts() {
  // Written out in full so the build can see which files to ship with the function.
  const [sans500, sans700, serif700] = await Promise.all([
    readFile(join(process.cwd(), "app/fonts/og/dm-sans-500.ttf")),
    readFile(join(process.cwd(), "app/fonts/og/dm-sans-700.ttf")),
    readFile(join(process.cwd(), "app/fonts/og/fraunces-700.ttf")),
  ]);
  return [
    { name: "DM Sans", data: sans500, weight: 500 as const },
    { name: "DM Sans", data: sans700, weight: 700 as const },
    { name: "Fraunces", data: serif700, weight: 700 as const },
  ];
}

async function toImage(element: React.ReactElement, cacheControl: string) {
  fonts ??= readFonts();
  return new ImageResponse(element, {
    ...PREVIEW_IMAGE_SIZE,
    fonts: await fonts,
    headers: { "Cache-Control": cacheControl },
  });
}

function Mark({ height }: { height: number }) {
  return (
    <svg viewBox="0 0 32 34" width={(height * 32) / 34} height={height}>
      <path fill={COLORS.navy} d={BRAND_MARK_PATHS.tab} />
      <path fill="#ffffff" d={BRAND_MARK_PATHS.letter} />
    </svg>
  );
}

function Logo() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
      <Mark height={76} />
      <span style={{ fontFamily: "Fraunces", fontSize: 46, color: COLORS.navy }}>{SITE_NAME}</span>
    </div>
  );
}

function Frame({ children, footer }: { children: React.ReactNode; footer: string }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "46px 60px",
        background: COLORS.cream,
        color: COLORS.navy,
        fontFamily: "DM Sans",
        fontWeight: 500,
      }}
    >
      <Logo />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        {children}
      </div>
      <div style={{ ...twoLines, maxWidth: 1080, fontSize: 28, lineHeight: 1.3, color: COLORS.faint }}>
        {footer}
      </div>
    </div>
  );
}

function Headline({ children, size }: { children: string; size: number }) {
  return (
    <div
      style={{
        ...twoLines,
        maxWidth: SAFE_WIDTH,
        fontFamily: "Fraunces",
        fontSize: size,
        lineHeight: 1.08,
        wordBreak: "break-word",
      }}
    >
      {children}
    </div>
  );
}

function Text({ children }: { children: string }) {
  return (
    <div
      style={{
        ...twoLines,
        // Longer text runs wider: showing all of it uncropped matters more.
        maxWidth: children.length > 85 ? 1040 : SAFE_WIDTH,
        marginTop: 22,
        fontSize: 34,
        lineHeight: 1.3,
        color: COLORS.soft,
      }}
    >
      {children}
    </div>
  );
}

export function renderPageImage(key: PageKey, cacheControl = "public, max-age=86400") {
  const { eyebrow, headline, text } = PAGES[key].card;
  return toImage(
    <Frame footer={SITE_HOST}>
      <div style={{ marginBottom: 14, fontSize: 32, fontWeight: 700, color: COLORS.accent }}>
        {eyebrow}
      </div>
      <Headline size={76}>{headline}</Headline>
      <Text>{text}</Text>
    </Frame>,
    cacheControl,
  );
}

/** Average width of a Fraunces letter, as a share of the font size. */
const LETTER_WIDTH = 0.62;

/** One line that fits a square crop when the name is short enough, otherwise two lines. */
function nameSize(name: string) {
  const oneLine = 620 / (name.length * LETTER_WIDTH);
  if (oneLine >= 60) return Math.min(120, Math.floor(oneLine));
  const longestWord = Math.max(...name.split(/\s+/).map((word) => word.length));
  const widest = SAFE_WIDTH / (longestWord * LETTER_WIDTH);
  return Math.max(40, Math.floor(Math.min(name.length <= 26 ? 78 : 64, widest)));
}

export function renderCompanyImage(card: CompanyCard, cacheControl: string) {
  const footer = card.facts
    .map(({ label, value }) => (label === "Founded" ? `Founded ${value}` : value))
    .join("  ·  ");
  return toImage(
    <Frame footer={footer || SITE_HOST}>
      <Headline size={nameSize(card.name)}>{card.name}</Headline>
      {card.typeLabel && (
        <div
          style={{
            display: "flex",
            marginTop: 24,
            padding: "10px 32px",
            borderRadius: 999,
            fontSize: 36,
            fontWeight: 700,
            ...TYPE_COLORS[card.category],
          }}
        >
          {card.typeLabel}
        </div>
      )}
      {card.tagline && <Text>{card.tagline}</Text>}
    </Frame>,
    cacheControl,
  );
}
