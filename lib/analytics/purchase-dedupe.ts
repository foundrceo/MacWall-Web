/**
 * A buyer can reopen /activate?session_id=… any number of times (browser
 * history, tab restore, the Stripe success URL bookmarked). Each mount used to
 * send another purchase to the site stats, GA4, Google Ads and Meta. Meta drops
 * a repeat event id only within 48 hours; the others never drop it.
 *
 * A checkout counts once: only while it is recent, and only the first time
 * this browser sees it.
 */

/** Meta's dedup window, counted from when the payment cleared. */
export const PURCHASE_TRACK_MAX_AGE_SEC = 48 * 60 * 60

const STORAGE_KEY = "macwall_tracked_checkouts"
const MAX_REMEMBERED = 50

/**
 * True when the payment cleared recently enough to be a new sale. Unknown time
 * counts as new. verify-session calls this with the server clock, so a Mac with
 * a wrong clock cannot drop or let through a sale.
 */
export function isRecentPurchase(
  paidAtSec: number | null | undefined,
  nowMs: number
): boolean {
  if (typeof paidAtSec !== "number" || !Number.isFinite(paidAtSec)) {
    return true
  }
  return nowMs / 1000 - paidAtSec <= PURCHASE_TRACK_MAX_AGE_SEC
}

/** Session ids in the stored list, ignoring anything malformed. */
export function parseTrackedCheckouts(raw: string | null): string[] {
  if (!raw) return []
  try {
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string")
      : []
  } catch {
    return []
  }
}

/** The list with `sessionId` added last, keeping the newest MAX_REMEMBERED. */
export function addTrackedCheckout(list: string[], sessionId: string): string[] {
  return [...list.filter((id) => id !== sessionId), sessionId].slice(
    -MAX_REMEMBERED
  )
}

/**
 * Records `sessionId` as tracked in this browser. Returns false when it was
 * already recorded, so the caller skips the purchase events.
 */
export function claimPurchaseTracking(sessionId: string): boolean {
  try {
    const list = parseTrackedCheckouts(window.localStorage.getItem(STORAGE_KEY))
    if (list.includes(sessionId)) return false
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(addTrackedCheckout(list, sessionId))
    )
  } catch {
    // Storage blocked (private mode): the age check still applies.
  }
  return true
}
