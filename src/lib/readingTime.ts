/**
 * Formats a reading-time string (e.g. "6 min") into an explicit label ("6 min read")
 * so it is never mistaken for a relative upload timestamp.
 */
export function formatReadingTime(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "5 min read";
  if (/\bread\b/i.test(trimmed)) return trimmed;
  if (/^\d+$/.test(trimmed)) return `${trimmed} min read`;
  return `${trimmed} read`;
}

/**
 * Estimates reading time from raw MDX source when frontmatter omits `readingTime`.
 */
export function estimateReadingTime(mdxContent: string): string {
  const plainText = mdxContent
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, " ")
    .replace(/[#*_`>\[\]()!|$-]/g, " ");

  const words = plainText.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 200));
  return `${minutes} min`;
}
