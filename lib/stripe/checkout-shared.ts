import "server-only"

import type { getStripe } from "@/lib/stripe/server"

/**
 * Stable Dashboard label for this web Checkout surface.
 * Stripe best practice: include an 8-letter suffix for flow comparison.
 */
export const CHECKOUT_INTEGRATION_ID = "macwall_web_checkout_kxqmvrnp"

export type CreateCheckoutResult =
  | { ok: true; url: string; customerEmail?: string | null }
  | { ok: false; error: string; status: number }

export function checkoutErrorMessage(error: unknown): string {
  const message =
    error instanceof Error ? error.message : "Checkout session failed."

  if (/expired api key/i.test(message)) {
    return "Checkout is temporarily unavailable. Please try again shortly or email support@macwall.app."
  }
  if (/invalid api key/i.test(message)) {
    return "Checkout is temporarily unavailable. Please try again shortly or email support@macwall.app."
  }
  if (/no such price|pricing option is unavailable/i.test(message)) {
    return "This pricing option is unavailable right now. Please refresh and try again."
  }

  return "Could not start checkout. Please try again."
}

export type ResolvedPromotionCode = {
  id: string
  /** Percent off of its coupon; 0 for amount-off coupons. */
  percentOff: number
  /** Fixed discount in the charge currency's minor units. 0 for percent-off. */
  amountOff: number
}

export async function resolvePromotionCode(
  stripe: ReturnType<typeof getStripe>,
  code: string
): Promise<ResolvedPromotionCode | null> {
  try {
    const listed = await stripe.promotionCodes.list({
      code,
      active: true,
      limit: 1,
      expand: ["data.promotion.coupon"],
    })
    const promo = listed.data[0]
    if (!promo) return null
    // Stripe can leave `active` on after a code expires or is used up; such
    // a code must not reach sessions.create (it would fail the checkout).
    if (promo.expires_at && promo.expires_at * 1000 <= Date.now()) return null
    if (
      promo.max_redemptions != null &&
      promo.times_redeemed >= promo.max_redemptions
    ) {
      return null
    }
    const coupon = promo.promotion?.coupon
    const percentOff =
      coupon && typeof coupon === "object" ? (coupon.percent_off ?? 0) : 0
    const amountOff =
      coupon && typeof coupon === "object" ? (coupon.amount_off ?? 0) : 0
    return { id: promo.id, percentOff, amountOff }
  } catch (error) {
    console.error(
      "[checkout] promotion code lookup failed",
      error instanceof Error ? error.message : "error"
    )
    return null
  }
}
