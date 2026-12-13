/**
 * Price slots: the text of every element that prints a price carries
 * `data-mw-price="<path>"`, a path into the visitor's MarketingPricing (the
 * `/api/pricing` JSON). The Cloudflare Worker (worker/index.ts) fills each
 * slot with the visitor's own price, in their own currency, while it sends
 * the page, so the first paint already shows "₹465.78" in India and "$12.99"
 * in the US: no blank, no dollar flash (owner, 2026-12-13).
 *
 * React hydrates with the US price in its tree; each slot has
 * `suppressHydrationWarning`, so React keeps the Worker's text, and the
 * pricing context then sets the same value. Without the Worker (local dev, a
 * failed lookup) the slot simply shows the US price until the context swaps.
 *
 * Paths:
 *   permanentPrice | permanentPerMacPrice | permanentLocalHint
 *   multi.<slug>.price | multi.<slug>.perMacPrice | multi.<slug>.localPriceHint
 *   sale.permanentPrice | sale.multi.<slug>.price   (regular price in a sale)
 *
 * No imports: the Worker bundles this file as is.
 */

export const PRICE_SLOT_ATTRIBUTE = "data-mw-price"

/** Props for an element whose whole text is one price. */
export function priceSlot(path: string) {
  return {
    [PRICE_SLOT_ATTRIBUTE]: path,
    suppressHydrationWarning: true,
  } as const
}

type Offer = {
  slug?: string
  price?: string
  perMacPrice?: string
  localPriceHint?: string | null
}

type PricingLike = {
  permanentPrice?: string
  permanentPerMacPrice?: string
  permanentLocalHint?: string | null
  multiMacOffers?: Offer[]
  sale?: { regular?: PricingLike } | null
}

const OFFER_FIELDS = new Set(["price", "perMacPrice", "localPriceHint"])

/** The text for a slot, or null when the pricing has none (leave it). */
export function resolvePriceSlot(
  pricing: PricingLike | null | undefined,
  path: string
): string | null {
  if (!pricing) return null
  const parts = path.split(".")
  if (parts[0] === "sale") {
    return resolvePriceSlot(pricing.sale?.regular, parts.slice(1).join("."))
  }
  if (parts[0] === "multi" && parts.length === 3 && OFFER_FIELDS.has(parts[2])) {
    const offer = pricing.multiMacOffers?.find((item) => item.slug === parts[1])
    const value = offer?.[parts[2] as keyof Offer]
    return typeof value === "string" ? value : null
  }
  if (
    path === "permanentPrice" ||
    path === "permanentPerMacPrice" ||
    path === "permanentLocalHint"
  ) {
    const value = pricing[path]
    return typeof value === "string" ? value : null
  }
  return null
}
