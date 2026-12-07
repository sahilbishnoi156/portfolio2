import type { CSSProperties } from "react";
import localFont from "next/font/local";
import { FONT_STACKS } from "@/lib/fontStacks";

/**
 * Central font registry — control all 3 typography roles from this single file:
 *   1. `display`: Hero headlines, section headings, article/page titles (`font-display`, h1-h4)
 *   2. `sans`:    Body prose, paragraphs, navigation, controls (`font-sans`, body)
 *   3. `mono`:    Code blocks, captions, tags, keyboard shortcuts (`font-mono`)
 *
 * To test a Google Font, import from `next/font/google` (e.g. `Inter`, `JetBrains_Mono`)
 * with the matching `variable` (`--font-app-display` / `--font-app-sans` / `--font-app-mono`)
 * and assign it below. To fall back to a native stack in `src/lib/fontStacks.ts`, set the
 * font loader to `null`.
 */

type FontSlot = { readonly variable: string } | null;

const sansFont: FontSlot = localFont({
  src: "./fonts/Supreme-Variable.woff2",
  weight: "100 800",
  display: "swap",
  variable: "--font-app-sans",
  fallback: ["Arial", "Helvetica", "sans-serif"],
});

// Optional separate overrides: when `displayFont` is `null`, headings/display inherit `sansFont`.
// Example Google Font swap:
// import { Inter, JetBrains_Mono } from "next/font/google";
// const displayFont: FontSlot = Inter({ subsets: ["latin"], variable: "--font-app-display", display: "swap" });
// const monoFont: FontSlot = JetBrains_Mono({ subsets: ["latin"], variable: "--font-app-mono", display: "swap" });
const displayFont = null as FontSlot;
const monoFont = null as FontSlot;

export const FONT_VARIABLE_CLASSES = [
  displayFont?.variable,
  sansFont?.variable,
  monoFont?.variable,
]
  .filter(Boolean)
  .join(" ");

export const FONT_INLINE_VARS: CSSProperties = {
  ...(sansFont ? {} : { "--font-app-sans": FONT_STACKS.sans }),
  ...(displayFont || sansFont ? {} : { "--font-app-display": FONT_STACKS.display }),
  ...(monoFont ? {} : { "--font-app-mono": FONT_STACKS.mono }),
} as CSSProperties;
