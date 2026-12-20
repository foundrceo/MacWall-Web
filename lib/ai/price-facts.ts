import type { PricingRegion } from "@/lib/license/offers.shared"
import {
  MACS_PER_KEY,
  maxExtraSeats,
  quoteMacSeats,
} from "@/lib/pricing/mac-seats"
import { formatPriceCents, proPriceFor } from "@/lib/pricing/sale-aware-price"
import { activeSiteSale, applySaleCents } from "@/lib/sale.shared"

/**
 * Price sentences for the machine-readable surfaces (/llms.txt, /ai-info,
 * pricing.md, index.md). They quote the regular US starting price; a running
 * sale is temporary and stays on the buy UI. No MacWall price is written here.
 */

/** How Stripe Checkout charges: Adaptive Pricing can bill in local currency, so never say USD-only. */
export const CURRENCY_NOTE =
  "Prices are set in USD; checkout may show and charge your local currency, and the total is shown before you pay."

/**
 * Published copy does not list a temporary sale. Kept so callers can still
 * spread the result; always empty. The sale banner and checkout keep the
 * live sale price.
 */
export function currentPromotionLines(): string[] {
  return []
}

/**
 * The regular Pro starting price for published copy: "$12.99".
 * A running sale is not listed here.
 */
export function proPriceText(
  region: PricingRegion = "default",
  _now?: number
): string {
  void _now
  return proRegularPriceText(region)
}

/** The regular (non-sale) Pro price for a region: "$12.99". */
export function proRegularPriceText(region: PricingRegion = "default"): string {
  return formatPriceCents(proPriceFor(region, 0).regularCents)
}

/** Fewest Macs one license covers: the Pro price. */
export const LICENSE_MIN_MACS = MACS_PER_KEY
/** Most Macs one license can be bought with (the app's slider goes this far). */
export const LICENSE_MAX_MACS = MACS_PER_KEY + maxExtraSeats(1)
export type MacsPrice = {
  macs: number
  region: PricingRegion
  /** What one license for this many Macs costs, USD cents. */
  regularCents: number
  /** Price while a sale runs, USD cents; null otherwise. */
  saleCents: number | null
  /** What checkout charges right now. */
  currentCents: number
  /** Regular price of one Mac on this license, USD cents. */
  perMacCents: number
}

/**
 * One license for `macs` Macs, priced the way checkout charges it
 * (lib/pricing/mac-seats.ts: 3 Macs is Pro, each extra Mac costs less),
 * with a running sale applied like any other checkout.
 */
export function macsPriceFor(
  macs: number,
  region: PricingRegion = "default",
  now: number = Date.now()
): MacsPrice {
  const quote = quoteMacSeats(1, macs - MACS_PER_KEY, region)
  const sale = activeSiteSale(region, now)
  const regularCents = quote.chargeCents
  const saleCents = sale ? applySaleCents(regularCents, sale.percentOff) : null
  return {
    macs: quote.macs,
    region,
    regularCents,
    saleCents,
    currentCents: saleCents ?? regularCents,
    perMacCents: Math.round(regularCents / quote.macs),
  }
}

/** "$19.99": the regular price of one license for `macs` Macs. */
export function macsRegularPriceText(
  macs: number,
  region: PricingRegion = "default"
): string {
  return formatPriceCents(macsPriceFor(macs, region, 0).regularCents)
}

/**
 * One sentence on the license for summaries, with only the starting price:
 * "One Pro license, paid once, starts at $12.99 for 3 Macs and covers up to
 * 99 Macs; each extra Mac costs less. Every license has the same features."
 * Other license sizes are never priced on SEO and AI surfaces (owner,
 * 2026-12-13). A temporary sale is not listed (owner, 2026-12-20).
 */
export function licenseSummarySentence(now: number = Date.now()): string {
  return `One Pro license, paid once, starts at ${proPriceText("default", now)} for ${LICENSE_MIN_MACS} Macs and covers up to ${LICENSE_MAX_MACS} Macs; each extra Mac costs less. Every license has the same features.`
}
