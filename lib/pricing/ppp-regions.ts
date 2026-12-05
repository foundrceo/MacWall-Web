import type { PricingRegion } from "@/lib/license/offers.shared"

/**
 * 4-tier Purchasing Power Parity (PPP) country buckets.
 *
 * - Tier 1 (`default`): High-income markets ($12.99 Pro / $19.99 Pro+ / $34.99 10-Macs)
 * - Tier 2 (`tier_2`):  Upper-middle / Southern & Eastern Europe / Developed-mid (~31% off: $8.99 / $13.99 / $23.99)
 * - Tier 3 (`tier_3`):  Middle-income / LatAm / Emerging (~46% off: $6.99 / $10.99 / $18.99)
 * - Tier 4 (`tier_4` / `india`): Developing / lower-middle PPP (~62% off: $4.99 / $7.99 / $12.99)
 *   India (`IN`) resolves to `"india"` so it keeps its dedicated Stripe Price IDs and
 *   checkout cross-sell items while sharing Tier 4 pricing.
 */

const TIER_2_COUNTRIES = new Set([
  // Southern & Eastern Europe / Baltics
  "ES",
  "IT",
  "PT",
  "GR",
  "CY",
  "MT",
  "SI",
  "SK",
  "CZ",
  "EE",
  "LV",
  "LT",
  "PL",
  "HU",
  "HR",
  "RO",
  "BG",
  // East Asia / Gulf / Americas upper-mid
  "KR",
  "TW",
  "SA",
  "OM",
  "CL",
  "UY",
  "CR",
  "PA",
  "TT",
  "BB",
  "BS",
  "PR",
])

const TIER_3_COUNTRIES = new Set([
  // Latin America & Caribbean
  "BR",
  "MX",
  "CO",
  "PE",
  "AR",
  "EC",
  "DO",
  "GT",
  "SV",
  "HN",
  "NI",
  "BO",
  "PY",
  "JM",
  // Asia & MENA upper-mid
  "MY",
  "TH",
  "CN",
  "TR",
  "JO",
  "LB",
  "TN",
  "MA",
  "DZ",
  "IQ",
  // Africa upper-mid
  "ZA",
  "BW",
  "MU",
  // Balkans & CIS
  "RS",
  "BA",
  "ME",
  "MK",
  "AL",
  "GE",
  "AM",
  "AZ",
  "KZ",
  "RU",
  "BY",
])

const TIER_4_COUNTRIES = new Set([
  // South & Southeast Asia (IN handled separately as "india")
  "ID",
  "PH",
  "VN",
  "KH",
  "LA",
  "MM",
  "PK",
  "BD",
  "LK",
  "NP",
  "BT",
  "MV",
  "AF",
  // Sub-Saharan Africa & North Africa
  "NG",
  "KE",
  "EG",
  "GH",
  "TZ",
  "UG",
  "ET",
  "RW",
  "SN",
  "CI",
  "CM",
  "ZM",
  "ZW",
  "MZ",
  "AO",
  "SD",
  // Eastern Europe / Central Asia / Middle East / LatAm lower-PPP
  "UA",
  "MD",
  "UZ",
  "KG",
  "TJ",
  "TM",
  "MN",
  "YE",
  "SY",
  "PS",
  "HT",
  "VE",
  "CU",
])

export function pricingRegionForCountry(
  country: string | null | undefined
): PricingRegion {
  const code = country?.trim().toUpperCase()
  if (!code || !/^[A-Z]{2}$/.test(code)) return "default"
  if (code === "IN") return "india"
  if (TIER_2_COUNTRIES.has(code)) return "tier_2"
  if (TIER_3_COUNTRIES.has(code)) return "tier_3"
  if (TIER_4_COUNTRIES.has(code)) return "tier_4"
  return "default"
}
