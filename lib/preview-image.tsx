import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { BRAND_MARK_PATHS } from "@/components/BrandMark";
import { PAGES, PREVIEW_IMAGE_SIZE, type CompanyCard, type PageKey } from "./page-meta";
import { SITE_NAME } from "./site-meta";

/** Link-preview images (1200x630 PNG). Colours match app/globals.css. */
const COLORS = {
  navy: "#0c1929",
  cream: "#f7f5f0",
  line: "#d9d3c7",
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

const oneLine = { display: "block", lineClamp: 1 } as const;
const twoLines = { display: "block", lineClamp: 2 } as const;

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
    <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
      <Mark height={66} />
      <span style={{ fontFamily: "Fraunces", fontSize: 40, color: COLORS.navy }}>{SITE_NAME}</span>
    </div>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "52px 64px",
        background: COLORS.cream,
        color: COLORS.navy,
        fontFamily: "DM Sans",
        fontWeight: 500,
      }}
    >
      {children}
    </div>
  );
}

export function renderPageImage(key: PageKey, cacheControl = "public, max-age=86400") {
  const { eyebrow, headline, text } = PAGES[key].card;
  return toImage(
    <Frame>
      <Logo />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", flexDirection: "column", width: 760 }}>
          <div style={{ fontSize: 30, fontWeight: 700, color: COLORS.accent }}>{eyebrow}</div>
          <div
            style={{ marginTop: 14, fontFamily: "Fraunces", fontSize: 80, lineHeight: 1.08 }}
          >
            {headline}
          </div>
          <div style={{ marginTop: 24, fontSize: 34, lineHeight: 1.35, color: COLORS.soft }}>
            {text}
          </div>
        </div>
        <Mark height={270} />
      </div>
      <div style={{ fontSize: 28, color: COLORS.faint }}>{SITE_HOST}</div>
    </Frame>,
    cacheControl,
  );
}

/** "Houston, Texas, United States" should wrap before "United", not inside the country. */
function keepLastPartTogether(value: string) {
  const start = value.lastIndexOf(", ") + 2;
  return start < 2 ? value : value.slice(0, start) + value.slice(start).replaceAll(" ", "\u00a0");
}

function nameSize(name: string) {
  if (name.length <= 16) return 108;
  if (name.length <= 26) return 80;
  return 64;
}

export function renderCompanyImage(card: CompanyCard, cacheControl: string) {
  return toImage(
    <Frame>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Logo />
        {card.typeLabel && (
          <div
            style={{
              display: "flex",
              padding: "12px 28px",
              borderRadius: 999,
              fontSize: 30,
              fontWeight: 700,
              ...TYPE_COLORS[card.category],
            }}
          >
            {card.typeLabel}
          </div>
        )}
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div
          style={{
            ...twoLines,
            fontFamily: "Fraunces",
            fontSize: nameSize(card.name),
            lineHeight: 1.08,
            wordBreak: "break-word",
          }}
        >
          {card.name}
        </div>
        {card.tagline && (
          <div
            style={{ ...twoLines, marginTop: 18, fontSize: 36, lineHeight: 1.3, color: COLORS.soft }}
          >
            {card.tagline}
          </div>
        )}
      </div>
      {card.facts.length > 0 ? (
        <div
          style={{
            display: "flex",
            gap: 48,
            paddingTop: 26,
            borderTop: `2px solid ${COLORS.line}`,
          }}
        >
          {card.facts.map(({ label, value }) => (
            <div
              key={label}
              style={{
                display: "flex",
                flexDirection: "column",
                ...(label === "Founded" ? { width: 130 } : { flex: 1 }),
              }}
            >
              <div style={{ fontSize: 24, color: COLORS.faint }}>{label}</div>
              <div style={{ ...twoLines, marginTop: 6, fontSize: 30, lineHeight: 1.25, fontWeight: 700 }}>
                {keepLastPartTogether(value)}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ ...oneLine, fontSize: 28, color: COLORS.faint }}>{SITE_HOST}</div>
      )}
    </Frame>,
    cacheControl,
  );
}
