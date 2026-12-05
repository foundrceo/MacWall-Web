/**
 * After Pro or Pro+, the buyer gets one $5 coupon. They can use it on
 * another license or send it to a friend. Stripe creates the code; these
 * facts are what the site, checkout, and the license email all say.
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
