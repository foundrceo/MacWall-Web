import { LICENSE_OFFERS } from "@/lib/license/offers.shared"
import { macwall } from "@/lib/macwall-site"

export const META_TRACK_EVENTS = [
  "PageView",
  "ViewContent",
  "AddToCart",
  "InitiateCheckout",
  "Lead",
  "Purchase",
] as const

export type MetaTrackEvent = (typeof META_TRACK_EVENTS)[number]

export function isMetaTrackEvent(value: string): value is MetaTrackEvent {
  return (META_TRACK_EVENTS as readonly string[]).includes(value)
}

/** First-party copy of Meta's `_fbc`, read by checkout into Stripe metadata. */
export const META_CLICK_ID_COOKIE = "mw_fbc"
/** Meta click ids stay matchable for 90 days. */
export const META_CLICK_ID_MAX_AGE_SEC = 60 * 60 * 24 * 90

/**
 * Shared by the browser pixel on `/activate` and the Stripe webhook so Meta
 * keeps one Purchase. Keep both in sync.
 */
export function metaPurchaseEventId(checkoutSessionId: string): string {
  return `${checkoutSessionId}_Purchase`
}

export function macwallProValue(): number {
  return LICENSE_OFFERS.permanent.usdCents / 100
}

/** Standard Meta ecommerce params for MacWall Pro. */
export function macwallMetaPurchaseParams(overrides?: {
  value?: number
  currency?: string
  content_ids?: string[]
  content_name?: string
}) {
  const value =
    typeof overrides?.value === "number" && Number.isFinite(overrides.value)
      ? overrides.value
      : macwallProValue()
  const currency = (overrides?.currency || "USD").toUpperCase()

  return {
    value,
    currency,
    content_ids: overrides?.content_ids ?? ["macwall-pro"],
    content_type: "product",
    content_name: overrides?.content_name ?? `${macwall.name} Pro`,
    contents: [
      {
        id: "macwall-pro",
        quantity: 1,
        item_price: value,
      },
    ],
  }
}
