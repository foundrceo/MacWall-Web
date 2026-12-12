import type { PricingRegion } from "@/lib/license/offers.shared"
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
  "Prices are set in USD; Stripe Checkout may show and charge your local currency, and the total is shown before you pay."

/**
 * The running sales, one line per region, each only while it is live:
 * "Current promotion: Black Friday: 30% off Pro and Pro+ until Dec 1, 2026
 * (code BLACKFRIDAY, …)" and "In India: Black Friday: …". Empty outside a sale.
 */
export function currentPromotionLines(now: number = Date.now()): string[] {
  const lines: string[] = []
  const global = currentPromotionLine("default", now)
  if (global) lines.push(`Current promotion: ${global}`)
  const india = currentPromotionLine("india", now)
  if (india) lines.push(`In India: ${india}`)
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

/** The regular (non-sale) Pro price for a region: "$12.99", "$4.99". */
export function proRegularPriceText(region: PricingRegion = "default"): string {
  return formatPriceCents(proPriceFor(region, 0).regularCents)
}

/** Fewest Macs one license covers: the Pro price. */
export const LICENSE_MIN_MACS = MACS_PER_KEY
/** Most Macs one license can be bought with (the app's slider goes this far). */
export const LICENSE_MAX_MACS = MACS_PER_KEY + maxExtraSeats(1)
/** Mac counts the summaries quote, from the cheapest to the largest license. */
export const QUOTED_MAC_COUNTS = [
  LICENSE_MIN_MACS,
  5,
  10,
  LICENSE_MAX_MACS,
] as const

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

/** Percent less per Mac than the smallest license, e.g. 43 at 99 Macs. */
export function perMacSavingPercent(
  macs: number,
  region: PricingRegion = "default"
): number {
  const base = macsPriceFor(LICENSE_MIN_MACS, region, 0).perMacCents
  const per = macsPriceFor(macs, region, 0).perMacCents
  return Math.max(0, Math.round((1 - per / base) * 100))
}

/**
 * "3 Macs $12.99, 5 Macs $19.99, 10 Macs $34.99, 99 Macs $245.92" at the
 * regular price, or the sale prices while one runs.
 */
export function macPriceList(
  region: PricingRegion = "default",
  now: number = Date.now()
): string {
  return QUOTED_MAC_COUNTS.map((macs) => {
    const price = macsPriceFor(macs, region, now)
    return `${macs} Macs ${formatPriceCents(price.currentCents)}`
  }).join(", ")
}

/**
 * One sentence on the license for summaries:
 * "One Pro license covers any number of Macs from 3 to 99, paid once:
 * 3 Macs $12.99, 5 Macs $19.99, 10 Macs $34.99, 99 Macs $245.92 (India: 3
 * Macs $4.99, …), and each extra Mac costs less."
 * During a sale every figure is the sale price, and the sentence says so.
 */
export function licenseSummarySentence(now: number = Date.now()): string {
  const base = `One Pro license covers any number of Macs from ${LICENSE_MIN_MACS} to ${LICENSE_MAX_MACS}, paid once: ${macPriceList("default", now)} (India: ${macPriceList("india", now)}), and each extra Mac costs less. Every license has the same features.`
  const onSale =
    activeSiteSale("default", now) !== null ||
    activeSiteSale("india", now) !== null
  return onSale
    ? `${base} These are current sale prices; the regular prices and the end date are under Current promotion.`
    : base
}

/**
 * Markdown rows for a range of license sizes, with the price now and the
 * regular price for both regions, so the regular figures are always present.
 */
export function licenseTableRows(now: number = Date.now()): string[][] {
  const sizes = [LICENSE_MIN_MACS, 5, 10, 25, 50, LICENSE_MAX_MACS]
  const shown = (price: MacsPrice) =>
    price.saleCents === null
      ? formatPriceCents(price.currentCents)
      : `${formatPriceCents(price.currentCents)} (sale price)`
  return sizes.map((macs) => {
    const global = macsPriceFor(macs, "default", now)
    const india = macsPriceFor(macs, "india", now)
    return [
      `${macs} Macs`,
      formatPriceCents(global.perMacCents),
      shown(global),
      formatPriceCents(global.regularCents),
      shown(india),
      formatPriceCents(india.regularCents),
    ]
  })
}

export const LICENSE_TABLE_COLUMNS = [
  "Macs",
  "Per Mac",
  "Price now",
  "Regular price",
  "India, now",
  "India, regular",
] as const
