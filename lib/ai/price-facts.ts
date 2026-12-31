import type { PricingRegion } from "@/lib/license/offers.shared"
import { TAX_SENTENCE } from "@/lib/pricing/checkout-facts"
import {
  MACS_PER_KEY,
  maxExtraSeats,
  quoteMacSeats,
} from "@/lib/pricing/mac-seats"
import {
  currentPromotionLine,
  formatPriceCents,
  priceWithSaleText,
  proPriceFor,
} from "@/lib/pricing/sale-aware-price"
import { activeSiteSale, applySaleCents } from "@/lib/sale.shared"

/**
 * Price sentences for the machine-readable surfaces (/llms.txt, /ai-info,
 * pricing.md, index.md). Built from the sale-aware helper at render time, so
 * they agree with the banner; the sale-boundary cron revalidates every page
 * that uses them when a sale starts or ends. No MacWall price is written here.
 */

/** How Stripe Checkout charges: Adaptive Pricing can bill in local currency, so never say USD-only. */
export const CURRENCY_NOTE =
  `Prices are set in USD, before tax; Stripe Checkout may show and charge your local currency at its own rate. ${TAX_SENTENCE} The total is shown before you pay.`

/**
 * The running sales, one line per region, each only while it is live:
 * "Current promotion: Black Friday: 30% off Pro and Pro+ until Dec 1, 2026
 * (code BLACKFRIDAY, …)". Empty outside a sale. Only the standard (US dollar)
 * price is ever published; regional prices stay at checkout.
 */
export function currentPromotionLines(now: number = Date.now()): string[] {
  const lines: string[] = []
  const global = currentPromotionLine("default", now)
  if (global) lines.push(`Current promotion: ${global}`)
  return lines
}

/**
 * "$12.99" outside a sale, or "$9.09 (Black Friday price, 30% off until
 * Dec 1, 2026; regular $12.99)" during one.
 */
export function proPriceText(
  region: PricingRegion = "default",
  now: number = Date.now()
): string {
  return priceWithSaleText(proPriceFor(region, now))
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
 * During a sale the starting price carries its sale context. Other license
 * sizes are never priced on SEO and AI surfaces (owner, 2026-12-13).
 */
export function licenseSummarySentence(now: number = Date.now()): string {
  return `One Pro license, paid once, starts at ${proPriceText("default", now)} in the US for ${LICENSE_MIN_MACS} Macs and covers up to ${LICENSE_MAX_MACS} Macs; each extra Mac costs less. Every license has the same features.`
}
