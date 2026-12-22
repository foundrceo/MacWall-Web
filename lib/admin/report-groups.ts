/**
 * Reports as the admin reads them: one entry per wallpaper or still, with
 * what people said about it. Pure TypeScript, so the tests load it whole.
 */

export type ReportRow = {
  kind: "wallpaper" | "still"
  item_id: string
  reason: string
  details: string | null
  source: "app" | "website"
  reporter: string
  email: string | null
  app_version: string | null
  updated_at: string
  resolution: "fixed" | "dismissed" | null
}

export type ReportNote = {
  reason: string
  details: string
  email: string | null
  source: "app" | "website"
  appVersion: string | null
  at: string
}

export type ReportGroup = {
  kind: "wallpaper" | "still"
  itemId: string
  /** People, not reports: one person can give several reasons. */
  people: number
  /** Most given first. */
  reasons: { id: string; count: number }[]
  /** The ones with words or an email, newest first. */
  notes: ReportNote[]
  latestAt: string
  resolution: "fixed" | "dismissed" | null
}

/** Most people first, then the newest. */
export function groupReports(rows: readonly ReportRow[]): ReportGroup[] {
  const byItem = new Map<string, ReportRow[]>()
  for (const row of rows) {
    const key = `${row.kind}/${row.item_id}`
    const list = byItem.get(key)
    if (list) list.push(row)
    else byItem.set(key, [row])
  }
  return [...byItem.values()]
    .map((list): ReportGroup => {
      const newestFirst = [...list].sort((a, b) =>
        b.updated_at.localeCompare(a.updated_at)
      )
      const counts = new Map<string, number>()
      for (const row of newestFirst) {
        counts.set(row.reason, (counts.get(row.reason) ?? 0) + 1)
      }
      return {
        kind: newestFirst[0].kind,
        itemId: newestFirst[0].item_id,
        people: new Set(list.map((row) => row.reporter)).size,
        reasons: [...counts]
          .map(([id, count]) => ({ id, count }))
          .sort((a, b) => b.count - a.count),
        notes: newestFirst
          .filter((row) => row.details || row.email)
          .map((row) => ({
            reason: row.reason,
            details: row.details ?? "",
            email: row.email,
            source: row.source,
            appVersion: row.app_version,
            at: row.updated_at,
          })),
        latestAt: newestFirst[0].updated_at,
        resolution: newestFirst[0].resolution,
      }
    })
    .sort(
      (a, b) => b.people - a.people || b.latestAt.localeCompare(a.latestAt)
    )
}
