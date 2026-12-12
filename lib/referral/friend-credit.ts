/**
 * The $5 friend coupon, retired on 2026-12-12 (owner): new purchases get
 * none and the site no longer offers it. Kept only so checkout still accepts
 * a code already emailed, until it expires (30 days).
 */
export const friendCredit = {
  amountCents: 500,
  amountLabel: "$5",
  expiresDays: 30,
  reminderDaysBefore: 3,
  /**
   * The license must cost at least this before the code applies, so $5 off
   * never reduces a cheaper regional price to zero.
   */
  minimumCents: 600,
  couponId: "macwall_friend_5",
  /** Customer-facing codes are this prefix plus 8 letters. */
  codePrefix: "MWF",
} as const

/** True for a friend code, e.g. MWF4K8Q2NP. */
export function isFriendCreditCode(raw: string | null | undefined): boolean {
  const code = (raw ?? "").trim().toUpperCase()
  return /^MWF[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/.test(code)
}
