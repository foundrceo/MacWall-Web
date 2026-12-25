/** Share of visitors whose page views are stored; every other event is stored for everyone. */
export const PAGE_VIEW_SAMPLE_RATE = 0.1

/** UTC day page views began to be sampled. Older rows hold every view. */
export const PAGE_VIEW_SAMPLED_SINCE = "2026-08-03"

/**
 * Picks whole sessions, always the same ones, so a sampled visit keeps all its
 * pages and "pages per visit" stays true.
 */
export function sessionIsSampled(sessionId: string): boolean {
  let hash = 0
  for (let i = 0; i < sessionId.length; i++) {
    hash = (hash * 31 + sessionId.charCodeAt(i)) >>> 0
  }
  return hash % 1000 < PAGE_VIEW_SAMPLE_RATE * 1000
}

/** How many real page views one stored row (or a day of rows) stands for. */
export function pageViewWeight(dayOrTimestamp: string | undefined): number {
  return dayOrTimestamp && dayOrTimestamp >= PAGE_VIEW_SAMPLED_SINCE
    ? 1 / PAGE_VIEW_SAMPLE_RATE
    : 1
}

/**
 * Real number of sessions behind the ones seen. Only sampled sessions leave
 * page views, so they are the ones scaled up. Rows stored before whole
 * sessions were sampled come out about as counted, not ten times over.
 */
export function estimateSessions(seen: ReadonlySet<string>): number {
  let sampled = 0
  for (const id of seen) if (sessionIsSampled(id)) sampled += 1
  return Math.max(seen.size, Math.round(sampled / PAGE_VIEW_SAMPLE_RATE))
}
