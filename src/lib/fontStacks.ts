/**
 * Pure native fallback font stacks shared across UI, OG image rendering,
 * and standalone HTML responses (no `next/font` import so Route Handlers stay light).
 */
export const FONT_STACKS = {
  display: "Arial, Helvetica, sans-serif",
  sans: "Arial, Helvetica, sans-serif",
  mono: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
} as const;
