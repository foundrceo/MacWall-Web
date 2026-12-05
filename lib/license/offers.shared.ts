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
export const PRICING_REGIONS = [
  "default",
  "tier_2",
  "tier_3",
  "tier_4",
  "india",
] as const

export type PricingRegion = (typeof PRICING_REGIONS)[number]

export type LicenseOffer = {
  slug: LicenseOfferSlug
  name: string
  billingModel: LicenseBillingModel
  maxDevices: number
  usdCents: number
  /** Tier 2 PPP price in USD cents (e.g. ES, IT, PL, KR). */
  tier2UsdCents: number
  /** Tier 3 PPP price in USD cents (e.g. BR, MX, TH, TR). */
  tier3UsdCents: number
  /** Tier 4 / India PPP price in USD cents (e.g. IN, ID, PH, VN). Set in USD; the site shows live local currency. */
  indiaUsdCents: number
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
 *   Tier 1 / Global (USD): Pro 3 Macs $12.99 · Pro+ 5 Macs $19.99 · 10 Macs $34.99
 *   Tier 2          (USD): Pro 3 Macs  $8.99 · Pro+ 5 Macs $13.99 · 10 Macs $23.99
 *   Tier 3          (USD): Pro 3 Macs  $6.99 · Pro+ 5 Macs $10.99 · 10 Macs $18.99
 *   Tier 4 / India  (USD): Pro 3 Macs  $4.99 · Pro+ 5 Macs  $7.99 · 10 Macs $12.99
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
    tier2UsdCents: 899,
    tier3UsdCents: 699,
    indiaUsdCents: 499,
  },
  annual: {
    slug: "annual",
    name: "Annual plan",
    billingModel: "annual",
    maxDevices: 3,
    usdCents: 499,
    tier2UsdCents: 349,
    tier3UsdCents: 249,
    indiaUsdCents: 199,
  },
  permanent_5: {
    slug: "permanent_5",
    name: "Pro+ (5 Macs)",
    billingModel: "permanent",
    maxDevices: 5,
    usdCents: 1999,
    tier2UsdCents: 1399,
    tier3UsdCents: 1099,
    indiaUsdCents: 799,
  },
  permanent_10: {
    slug: "permanent_10",
    name: "Pro+ (10 Macs)",
    billingModel: "permanent",
    maxDevices: 10,
    usdCents: 3499,
    tier2UsdCents: 2399,
    tier3UsdCents: 1899,
    indiaUsdCents: 1299,
  },
  // Retired: kept so old checkout links and analytics still resolve.
  permanent_15: {
    slug: "permanent_15",
    name: "15-Mac license (retired)",
    billingModel: "permanent",
    maxDevices: 15,
    usdCents: 3499,
    tier2UsdCents: 2399,
    tier3UsdCents: 1899,
    indiaUsdCents: 1299,
  },
  permanent_20: {
    slug: "permanent_20",
    name: "20-Mac license (retired)",
    billingModel: "permanent",
    maxDevices: 20,
    usdCents: 3499,
    tier2UsdCents: 2399,
    tier3UsdCents: 1899,
    indiaUsdCents: 1299,
  },
}

export const DEFAULT_LICENSE_OFFER_SLUG: LicenseOfferSlug = "permanent"

/** Checkout cross-sell add-ons in USD cents, per region. */
export const CHECKOUT_ADDONS = {
  /** Pro → Pro+ (+2 Macs). */
  upgradeProPlus: { usd: 700, tier2Usd: 500, tier3Usd: 400, indiaUsd: 300 },
  /** Pro+ → 10 Macs (+5 Macs). */
  addon5Macs: { usd: 1500, tier2Usd: 1000, tier3Usd: 800, indiaUsd: 500 },
} as const

export function checkoutAddonAmount(
  addon: keyof typeof CHECKOUT_ADDONS,
  region: PricingRegion
): number {
  const amounts = CHECKOUT_ADDONS[addon]
  switch (region) {
    case "tier_2":
      return amounts.tier2Usd
    case "tier_3":
      return amounts.tier3Usd
    case "tier_4":
    case "india":
      return amounts.indiaUsd
    default:
      return amounts.usd
  }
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
  switch (region) {
    case "tier_2":
      return offer.tier2UsdCents
    case "tier_3":
      return offer.tier3UsdCents
    case "tier_4":
    case "india":
      return offer.indiaUsdCents
    default:
      return offer.usdCents
  }
}

export function formatUsd(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`
}

export function licenseOfferCheckoutPath(slug: LicenseOfferSlug): string {
  return `/api/checkout/create-session?${new URLSearchParams({ offer: slug }).toString()}`
}
