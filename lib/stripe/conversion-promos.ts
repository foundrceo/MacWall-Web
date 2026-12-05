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
] as const

export type ConversionPromoCode = (typeof CONVERSION_PROMO_CODES)[number]

const ALLOWLIST = new Set<string>(CONVERSION_PROMO_CODES)

const TIMED_PROMOS = new Set(["X9K4Q2MH", "R7N2WP8J", "T4V8CL6Y", "B3H9KF5Q", "SFM6TCBY"])

const FLOOR_PROMO = "MAC10"

const TRIAL_OFFER_PROMO = "WALL10"

const EMAIL_TWENTY = "R7N2WP8J"
const EMAIL_THIRTY = "B3H9KF5Q"

export function normalizeConversionPromo(
  raw: string | null | undefined,
  offerUntil?: Date | null
): string | null {
  const code = raw?.trim().toUpperCase() || ""
  // Issued after a purchase. Stripe is the source of truth for expiry and
  // the one-use limit; a code that isn't live simply doesn't apply.
  if (isFriendCreditCode(code)) return code
  if (!code || !ALLOWLIST.has(code)) return null
  if (TIMED_PROMOS.has(code) && (!offerUntil || offerUntil.getTime() < Date.now())) {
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
