const DISPLAY_DATE_FORMATTER = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/**
 * Centralized date formatter for articles and blueprints.
 * Update options here to change date formatting across the entire site.
 */
export function formatDisplayDate(isoDate: string): string {
  const trimmed = isoDate.trim();
  if (!trimmed) return "";

  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(trimmed)
    ? new Date(`${trimmed}T00:00:00Z`)
    : new Date(trimmed);

  if (Number.isNaN(parsed.getTime())) {
    return trimmed;
  }

  return DISPLAY_DATE_FORMATTER.format(parsed);
}
