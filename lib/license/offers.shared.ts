export const LICENSE_OFFER_SLUGS = [
  "permanent",
  "annual",
  "permanent_5",
  "permanent_10",
  "permanent_15",
  "permanent_20",
] as const

export type LicenseOfferSlug = (typeof LICENSE_OFFER_SLUGS)[number]
export type LicenseBillingModel = "permanent" | "annual"
/**
 * The price ladder: every country sits on one step (lib/pricing/ppp-regions.ts
 * places each one), named by what Pro for 3 Macs costs there in US cents.
 * `default` is the US price ($12.99) and `india` its own step at $4.99, kept
 * apart because India has its own Stripe catalog Prices. Like Apple's and
 * Steam's price tiers: a short ladder of clean prices, so a sale, a coupon
 * and the Mac-count slider work the same on every step.
 */
export const PRICING_REGIONS = [
  "default",
  "usd_1199",
  "usd_1099",
  "usd_999",
  "usd_899",
  "usd_799",
  "usd_699",
  "usd_599",
  "usd_499",
  "india",
  "usd_399",
] as const

export type PricingRegion = (typeof PRICING_REGIONS)[number]

export function isPricingRegion(value: unknown): value is PricingRegion {
  return (PRICING_REGIONS as readonly unknown[]).includes(value)
}

/**
 * What every license and add-on costs on one step of the ladder, in US
 * cents. Pro+ (5 Macs) is Pro plus the two-Mac upgrade; the 10-Mac pack is
 * Pro+ plus "Add 5 more Macs". Every step ends in .99, and the upgrade and
 * the add-on are whole dollars, so the per-Mac rates in
 * lib/pricing/mac-seats.ts stay whole cents.
 */
export type PricePoint = {
  pro: number
  proPlus: number
  tenMacs: number
  /** The retired annual plan, kept so old links still price. */
  annual: number
}

export const PRICE_POINTS: Record<PricingRegion, PricePoint> = {
  // Live today; Stripe catalog Prices exist for these two. Do not change
  // without changing the Prices in Stripe (lib/license/stripe-price-map.ts).
  default: { pro: 1299, proPlus: 1999, tenMacs: 3499, annual: 499 },
  india: { pro: 499, proPlus: 799, tenMacs: 1299, annual: 199 },
  // Inline price_data at checkout.
  usd_1199: { pro: 1199, proPlus: 1799, tenMacs: 3199, annual: 449 },
  usd_1099: { pro: 1099, proPlus: 1699, tenMacs: 2899, annual: 399 },
  usd_999: { pro: 999, proPlus: 1499, tenMacs: 2699, annual: 399 },
  usd_899: { pro: 899, proPlus: 1399, tenMacs: 2399, annual: 349 },
  usd_799: { pro: 799, proPlus: 1199, tenMacs: 2099, annual: 299 },
  usd_699: { pro: 699, proPlus: 1099, tenMacs: 1899, annual: 249 },
  usd_599: { pro: 599, proPlus: 899, tenMacs: 1599, annual: 249 },
  usd_499: { pro: 499, proPlus: 799, tenMacs: 1299, annual: 199 },
  usd_399: { pro: 399, proPlus: 599, tenMacs: 999, annual: 199 },
}

export type LicenseOffer = {
  slug: LicenseOfferSlug
  name: string
  billingModel: LicenseBillingModel
  maxDevices: number
  /** The US price; every other country's is in PRICE_POINTS. */
  usdCents: number
  /** Which PricePoint field prices this offer on each step. */
  point: keyof PricePoint
}

/** Percent off vs catalog USD (rounded). */
export function indiaDiscountPercentOff(
  usdCents: number,
  indiaUsdCents: number
): number {
  if (usdCents <= 0) return 0
  return Math.round((1 - indiaUsdCents / usdCents) * 100)
}

/**
 * Every pack is Pro; packs only differ by Mac count.
 *
 *   US (USD): Pro 3 Macs $12.99 · Pro+ 5 Macs $19.99 · 10 Macs $34.99
 *   Every other country: its step in PRICE_POINTS.
 *
 * Prices are set in USD; Stripe Adaptive Pricing may charge local currency.
 * Visitors see prices converted to local currency at the live rate on the site. The 10-Mac pack is Pro+ plus the “Add 5 more
 * Macs” add-on. 15/20-Mac packs are retired; old links normalize to 10 Macs.
 */
export const LICENSE_OFFERS: Record<LicenseOfferSlug, LicenseOffer> = {
  permanent: {
    slug: "permanent",
    name: "Pro",
    billingModel: "permanent",
    maxDevices: 3,
    usdCents: 1299,
    point: "pro",
  },
  annual: {
    slug: "annual",
    name: "Annual plan",
    billingModel: "annual",
    maxDevices: 3,
    usdCents: 499,
    point: "annual",
  },
  permanent_5: {
    slug: "permanent_5",
    name: "Pro+ (5 Macs)",
    billingModel: "permanent",
    maxDevices: 5,
    usdCents: 1999,
    point: "proPlus",
  },
  permanent_10: {
    slug: "permanent_10",
    name: "Pro+ (10 Macs)",
    billingModel: "permanent",
    maxDevices: 10,
    usdCents: 3499,
    point: "tenMacs",
  },
  // Retired: kept so old checkout links and analytics still resolve.
  permanent_15: {
    slug: "permanent_15",
    name: "15-Mac license (retired)",
    billingModel: "permanent",
    maxDevices: 15,
    usdCents: 3499,
    point: "tenMacs",
  },
  permanent_20: {
    slug: "permanent_20",
    name: "20-Mac license (retired)",
    billingModel: "permanent",
    maxDevices: 20,
    usdCents: 3499,
    point: "tenMacs",
  },
}

export const DEFAULT_LICENSE_OFFER_SLUG: LicenseOfferSlug = "permanent"

/** Checkout cross-sell add-ons: Pro → Pro+ (+2 Macs), Pro+ → 10 Macs (+5 Macs). */
export type CheckoutAddon = "upgradeProPlus" | "addon5Macs"

/** An add-on's price on a step, in US cents: the gap between two packs. */
export function checkoutAddonAmount(
  addon: CheckoutAddon,
  region: PricingRegion
): number {
  const point = PRICE_POINTS[region] ?? PRICE_POINTS.default
  return addon === "upgradeProPlus"
    ? point.proPlus - point.pro
    : point.tenMacs - point.proPlus
}

/** Multi-Mac packs on sale (Pro+). */
export const MULTI_MAC_OFFER_SLUGS = [
  "permanent_5",
  "permanent_10",
] as const satisfies readonly LicenseOfferSlug[]

export const INDIA_DISCOUNT_ELIGIBLE_OFFER_SLUGS = [
  "permanent",
  "annual",
  "permanent_5",
  "permanent_10",
  "permanent_15",
  "permanent_20",
] as const satisfies readonly LicenseOfferSlug[]

export function isIndiaDiscountEligible(slug: LicenseOfferSlug): boolean {
  return (INDIA_DISCOUNT_ELIGIBLE_OFFER_SLUGS as readonly string[]).includes(
    slug
  )
}

export function isMultiMacOfferSlug(
  value: string | null | undefined
): value is (typeof MULTI_MAC_OFFER_SLUGS)[number] {
  return (MULTI_MAC_OFFER_SLUGS as readonly string[]).includes(value ?? "")
}

export function isLicenseOfferSlug(
  value: string | null | undefined
): value is LicenseOfferSlug {
  if (!value) return false
  return (LICENSE_OFFER_SLUGS as readonly string[]).includes(value)
}

export function normalizeLicenseOfferSlug(
  value: string | null | undefined
): LicenseOfferSlug {
  // Annual is retired: old ?offer=annual links become permanent one-time.
  if (value === "annual") return "permanent"
  // 15/20-Mac packs are retired: the largest pack is 10 Macs.
  if (value === "permanent_15" || value === "permanent_20")
    return "permanent_10"

  if (isLicenseOfferSlug(value)) return value

  // Preserve old shared checkout links while moving off Pro / Pro Plus.
  if (value === "pro_plus" || value === "pro_max") return "permanent_5"
  return DEFAULT_LICENSE_OFFER_SLUG
}

export function licenseOfferFromSlug(
  slug: string | null | undefined
): LicenseOffer {
  return LICENSE_OFFERS[normalizeLicenseOfferSlug(slug)]
}

/** What the buyer is charged, in USD cents. */
export function licenseOfferPriceCents(
  offer: LicenseOffer,
  region: PricingRegion
): number {
  return (PRICE_POINTS[region] ?? PRICE_POINTS.default)[offer.point]
}

export function formatUsd(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`
}

export function licenseOfferCheckoutPath(slug: LicenseOfferSlug): string {
  return `/api/checkout/create-session?${new URLSearchParams({ offer: slug }).toString()}`
}
