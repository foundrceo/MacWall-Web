/** A guild member as Discord's list-members API returns it (the part used). */
export type GuildMember = {
  user?: { id: string; bot?: boolean }
  joined_at: string
}

/** The newest join time already welcomed, and the ids that joined at it. */
export type WelcomeMarker = { since: string; ids: string[] }

export const WELCOME_MARKER_KEY = "macwall:discord:welcome:since"
/**
 * At most this many welcome DMs a run; the rest go next run. Each costs about
 * 7 subrequests (KV, Stripe, Discord) and the Workers Free plan allows 50 per
 * invocation, shared with checkout-recovery on the same trigger.
 */
export const WELCOME_BATCH = 4

export function parseWelcomeMarker(raw: string | null): WelcomeMarker | null {
  if (!raw) return null
  try {
    const value = JSON.parse(raw) as Partial<WelcomeMarker>
    if (typeof value.since !== "string" || Number.isNaN(Date.parse(value.since)))
      return null
    return {
      since: value.since,
      ids: Array.isArray(value.ids)
        ? value.ids.filter((id): id is string => typeof id === "string")
        : [],
    }
  } catch {
    return null
  }
}

/** Humans who joined since the marker, oldest first, at most one batch. */
export function membersToWelcome(
  members: readonly GuildMember[],
  marker: WelcomeMarker
): { id: string; joinedAt: number }[] {
  const sinceMs = Date.parse(marker.since)
  const done = new Set(marker.ids)
  return members
    .filter((m) => m.user && !m.user.bot && !done.has(m.user.id))
    .map((m) => ({ id: m.user!.id, joinedAt: Date.parse(m.joined_at) }))
    .filter((m) => Number.isFinite(m.joinedAt) && m.joinedAt >= sinceMs)
    .sort((a, b) => a.joinedAt - b.joinedAt)
    .slice(0, WELCOME_BATCH)
}

/** The marker after welcoming `done` (oldest first). */
export function nextWelcomeMarker(
  marker: WelcomeMarker,
  done: readonly { id: string; joinedAt: number }[]
): WelcomeMarker {
  const last = done[done.length - 1]
  if (!last) return marker
  const ids = done.filter((m) => m.joinedAt === last.joinedAt).map((m) => m.id)
  if (Date.parse(marker.since) === last.joinedAt) ids.push(...marker.ids)
  return { since: new Date(last.joinedAt).toISOString(), ids: [...new Set(ids)] }
}
