import localFont from "next/font/local";

/**
 * Fonts are bundled so a build never fails because Google Fonts is unreachable.
 * Each family has a latin file and an on-demand latin-ext file (accented names, the ₹ sign).
 * globals.css joins each pair into --font-dm-sans and --font-fraunces.
 */
const dmSans = localFont({
  src: "./dm-sans-latin.woff2",
  variable: "--font-dm-sans-latin",
  weight: "400 700",
  adjustFontFallback: "Arial",
});

const dmSansExt = localFont({
  src: "./dm-sans-latin-ext.woff2",
  variable: "--font-dm-sans-ext",
  weight: "400 700",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF",
    },
  ],
});

const fraunces = localFont({
  src: "./fraunces-latin.woff2",
  variable: "--font-fraunces-latin",
  weight: "600 700",
  adjustFontFallback: "Times New Roman",
});

const frauncesExt = localFont({
  src: "./fraunces-latin-ext.woff2",
  variable: "--font-fraunces-ext",
  weight: "600 700",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF",
    },
  ],
});

/** Put on <html> so the font variables are available everywhere. */
export const fontVariables = [dmSans, dmSansExt, fraunces, frauncesExt]
  .map((font) => font.variable)
  .join(" ");
