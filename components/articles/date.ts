/**
 * "November 6, 2026". Content dates are calendar days (YYYY-MM-DD), read as
 * UTC so the day never shifts with the server's time zone. Same output as
 * the legacy article shells' formatters.
 */
export function formatArticleDate(iso: string): string {
  return new Date(`${iso.slice(0, 10)}T00:00:00Z`).toLocaleDateString(
    "en-US",
    {
      month: "long",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    }
  )
}
