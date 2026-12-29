import { isDiscordMemberCode } from "@/lib/discord/bot/member-code"
import { isFriendCreditCode } from "@/lib/referral/friend-credit"

/** App + email conversion codes that may auto-apply at Checkout. */

export const CONVERSION_PROMO_CODES = [
  "MAC10",
  "WALL10",
  "WALL50",
  "X9K4Q2MH",
  "R7N2WP8J",
  "T4V8CL6Y",
  "B3H9KF5Q",
  "SFM6TCBY",
  // Black Friday email links (the Stripe code itself expires Dec 1 PT).
  "BLACKFRIDAY",
  // Christmas / New Year Sale email links (checkout drops it after Dec 31).
  "HOLIDAY30",
] as const

export type ConversionPromoCode = (typeof CONVERSION_PROMO_CODES)[number]

/**
 * A Mac's own single-use offer code from the app's `offer-codes` function: MW
 * plus 10 unambiguous letters/digits (CODE_ALPHABET in its ladder.ts).
 */
const APP_OFFER_CODE = /^MW[A-HJ-NP-Z2-9]{10}$/

const ALLOWLIST = new Set<string>(CONVERSION_PROMO_CODES)

/**
 * Codes that must not be readable in this public repo, such as a 100%-off one:
 * comma-separated in the PRIVATE_PROMO_CODES secret. Stripe still decides
 * whether each is live, what it takes off and how often it can be used.
 */
function isPrivatePromoCode(code: string): boolean {
  if (!code) return false
  return (process.env.PRIVATE_PROMO_CODES ?? "")
    .split(",")
    .some((entry) => entry.trim().toUpperCase() === code)
}

const TIMED_PROMOS = new Set(["X9K4Q2MH", "R7N2WP8J", "T4V8CL6Y", "B3H9KF5Q", "SFM6TCBY"])

const FLOOR_PROMO = "MAC10"

const TRIAL_OFFER_PROMO = "WALL10"

const EMAIL_TWENTY = "R7N2WP8J"
const EMAIL_THIRTY = "B3H9KF5Q"

const HOUR_MS = 60 * 60 * 1000

/**
 * The longest a genuine link for each timed code stays open: the 30% step
 * lasts 12 hours, the 20% steps 24 (the app's ladder and the emails). The
 * `until` in a link is written by the app or an email, so a link claiming more
 * than this was edited, and gets the floor code instead of a code that never
 * ends. One hour of slack covers a Mac whose clock runs a little fast.
 */
const TIMED_PROMO_WINDOW_MS: Record<string, number> = {
  X9K4Q2MH: 24 * HOUR_MS,
  R7N2WP8J: 24 * HOUR_MS,
  T4V8CL6Y: 24 * HOUR_MS,
  SFM6TCBY: 24 * HOUR_MS,
  [EMAIL_THIRTY]: 12 * HOUR_MS,
}
const CLOCK_SLACK_MS = HOUR_MS

function timedOfferIsOpen(code: string, offerUntil: Date | null | undefined, now: number): boolean {
  if (!offerUntil) return false
  const until = offerUntil.getTime()
  if (!Number.isFinite(until) || until < now) return false
  const window = TIMED_PROMO_WINDOW_MS[code] ?? 24 * HOUR_MS
  return until <= now + window + CLOCK_SLACK_MS
}

export function normalizeConversionPromo(
  raw: string | null | undefined,
  offerUntil?: Date | null
): string | null {
  const code = raw?.trim().toUpperCase() || ""
  // Issued after a purchase. Stripe is the source of truth for expiry and
  // the one-use limit; a code that isn't live simply doesn't apply.
  if (isFriendCreditCode(code)) return code
  // A Discord member's personal code (the MacWall bot): Stripe enforces its
  // 24-hour expiry and one use, like friend codes.
  if (isDiscordMemberCode(code)) return code
  // Stripe enforces the expiry and one use of these too.
  if (APP_OFFER_CODE.test(code)) return code
  if (isPrivatePromoCode(code)) return code
  if (!code || !ALLOWLIST.has(code)) return null
  if (TIMED_PROMOS.has(code) && !timedOfferIsOpen(code, offerUntil, Date.now())) {
    return FLOOR_PROMO
  }
  // WALL10 has no expiry of its own, but a link may carry a deadline (the
  // trial offer email gives it 24 hours). Past that the link pays full price;
  // WALL10 links without a deadline keep working.
  if (code === TRIAL_OFFER_PROMO && offerUntil && offerUntil.getTime() < Date.now()) {
    return null
  }
  return code
}

export function parseOfferUntil(raw: string | null | undefined): Date | null {
  if (!raw?.trim()) return null
  const n = Number(raw)
  if (Number.isFinite(n) && n > 1_000_000_000) {
    return new Date(n > 1e12 ? n : n * 1000)
  }
  const parsed = Date.parse(raw)
  return Number.isNaN(parsed) ? null : new Date(parsed)
}

export function ladderTierFromReason(
  reason: string | null | undefined
): { code: ConversionPromoCode; percent: string; expiresHours: number } | null {
  const match = reason?.match(/ladder:(WALL20|WALL30|R7N2WP8J|B3H9KF5Q)/i)
  if (!match) return null
  const raw = match[1].toUpperCase()
  if (raw === "WALL20" || raw === EMAIL_TWENTY) {
    return { code: EMAIL_TWENTY, percent: "20%", expiresHours: 24 }
  }
  return { code: EMAIL_THIRTY, percent: "30%", expiresHours: 12 }
}
