/**
 * The one line the site says about a release, written from its own release
 * notes so nobody has to type it: the opening words of its highlights
 * ("The Notch Hub, rebuilt: it is smaller…" → "The Notch Hub, rebuilt."),
 * as many as fit on the announcement line.
 */

/** With "MacWall 4.3.2 is here." and the link, about one line at 1440. */
export const RELEASE_HEADLINE_MAX = 76
const LEAD_MAX = 60

/** A highlight's opening words: up to its first colon, or its first sentence. */
export function highlightLead(item: string): string | null {
  const text = item.replace(/\s+/g, " ").trim()
  const lead = (text.split(/:\s|(?<=[.!?])\s/)[0] ?? "")
    .replace(/[\s.:;,]+$/, "")
    .trim()
  if (lead.length < 8 || lead.length > LEAD_MAX) return null
  return `${lead}.`
}

export function releaseHeadline(
  highlights: readonly string[],
  max = RELEASE_HEADLINE_MAX
): string | null {
  const leads: string[] = []
  for (const item of highlights) {
    const lead = highlightLead(item)
    if (!lead) continue
    if ([...leads, lead].join(" ").length > max) continue
    leads.push(lead)
  }
  return leads.length > 0 ? leads.join(" ") : null
}

/** The Highlights of a release's plain-text notes (`releases/version.json`). */
export function highlightsFromNotes(notes: string): string[] {
  const lines = notes.split(/\r?\n/).map((line) => line.trim())
  const start = lines.findIndex((line) => /^#*\s*highlights$/i.test(line))
  if (start === -1) return []
  const items: string[] = []
  for (const line of lines.slice(start + 1)) {
    if (!line) continue
    if (!/^[-•*]\s/.test(line)) break
    items.push(line.replace(/^[-•*]\s+/, ""))
  }
  return items
}

/** Semver order: positive when `a` is the newer one. */
export function compareVersions(a: string, b: string): number {
  const left = a.split(".").map(Number)
  const right = b.split(".").map(Number)
  for (let i = 0; i < Math.max(left.length, right.length); i += 1) {
    const diff = (left[i] ?? 0) - (right[i] ?? 0)
    if (diff !== 0) return diff
  }
  return 0
}
