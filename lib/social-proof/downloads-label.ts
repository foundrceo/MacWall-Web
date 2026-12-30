/** 63005 → "63,000+": rounded down to the thousand, never up. */
export function downloadsLabel(total: number): string {
  return `${(Math.floor(total / 1000) * 1000).toLocaleString("en-US")}+`
}
