import { cookies } from "next/headers"
import { unstable_cache } from "next/cache"
import { NextResponse } from "next/server"

import {
  applyCountryCookie,
  COUNTRY_COOKIE,
} from "@/lib/geo/country"
import { resolveVisitorCountry } from "@/lib/geo/resolve-visitor-country"
import {
  LICENSE_OFFERS,
  licenseOfferPriceCents,
  PRICE_POINTS,
} from "@/lib/license/offers.shared"
import { pricingRegionForCountry } from "@/lib/pricing/ppp-regions"
import {
  MACS_PER_KEY,
  macSeatOfferSlug,
  maxExtraSeats,
  quoteMacSeats,
} from "@/lib/pricing/mac-seats"
import {
  activeSiteSale,
  applySaleCents,
  checkoutSaleTimeZone,
} from "@/lib/sale.shared"
import {
  buildDefaultMarketingPricing,
  buildMarketingPricingFromLocalized,
  type MarketingPricing,
} from "@/lib/pricing/marketing-pricing"
import {
  convertUsdCentsWithRate,
  formatMoney,
  getStripeUsdPerUnitForCountry,
  type LocalizedMoney,
} from "@/lib/pricing/stripe-fx"

export const runtime = "nodejs"

function toLocalMoney(
  usdCents: number,
  currency: string,
  locale: string,
  usdPerUnit: number
): LocalizedMoney {
  const major = convertUsdCentsWithRate(usdCents, currency, usdPerUnit)
  return {
    currency,
    locale,
    major,
    formatted: formatMoney(major, currency, locale),
    isLocalized: currency !== "usd",
  }
}

type FxRate = { currency: string; locale: string; usdPerUnit: number }

/** One row of the app's Mac slider: what checkout charges for `macs` Macs. */
type MacPrice = {
  macs: number
  offer: string
  price: string
  priceMajor: number
  currency: string
  percentOff: number
}

/**
 * Every Mac count one license can be bought with, 3 to 99 Macs, priced by
 * the seat rules checkout charges (lib/pricing/mac-seats.ts: 3 Macs = Pro,
 * 5 = Pro+, 10 = the 10-Mac pack, each extra Mac cheaper), in the visitor's
 * currency. The app's Mac slider shows exactly these, and `offer`
 * (`mac_seats_1_<extra>`) is what it sends to checkout. A running sale is
 * taken off here too, as it is off every other price in the response.
 */
function macPrices(
  country: string | null,
  region: ReturnType<typeof pricingRegionForCountry>,
  fx: FxRate | null
): MacPrice[] {
  const rows: MacPrice[] = []
  const salePercent = saleForCountry(country, region)?.percentOff ?? 0
  for (let extra = 0; extra <= maxExtraSeats(1); extra += 1) {
    const quote = quoteMacSeats(1, extra, region)
    const cents = applySaleCents(quote.chargeCents, salePercent)
    const money = fx
      ? toLocalMoney(cents, fx.currency, fx.locale, fx.usdPerUnit)
      : {
          currency: "usd",
          major: cents / 100,
          formatted: formatMoney(cents / 100, "usd", "en-US"),
        }
    rows.push({
      macs: MACS_PER_KEY + extra,
      offer: macSeatOfferSlug(1, extra),
      price: money.formatted,
      priceMajor: money.major,
      currency: money.currency,
      percentOff: quote.seatPercentOff,
    })
  }
  return rows
}

/**
 * The sale checkout would apply for this country when it isn't told a time
 * zone, which is all this route knows too (India ends at its own midnight).
 */
function saleForCountry(
  country: string | null,
  region: ReturnType<typeof pricingRegionForCountry>
) {
  return activeSiteSale(region, Date.now(), checkoutSaleTimeZone({ country }))
}

function normalizeCountryParam(value: string | null): string | null {
  const code = value?.trim().toUpperCase()
  if (!code || !/^[A-Z]{2}$/.test(code) || code === "XX") return null
  return code
}

type PricingWithMacs = MarketingPricing & { macPrices: MacPrice[] }

async function resolvePricingForCountry(
  country: string | null
): Promise<PricingWithMacs> {
  const pricing = await resolveMarketingPricing(country)
  let fx: FxRate | null = null
  if (country && country !== "US") {
    const rate = await getStripeUsdPerUnitForCountry(country).catch(() => null)
    if (rate && rate.currency !== "usd") {
      fx = { currency: rate.currency, locale: rate.locale, usdPerUnit: rate.usdPerUnit }
    }
  }
  return { ...pricing, macPrices: macPrices(country, pricing.region, fx) }
}

async function resolveMarketingPricing(
  country: string | null
): Promise<MarketingPricing> {
  try {
    if (!country || country === "US") {
      return buildMarketingPricingFromLocalized({
        country: country ?? "US",
        permanentLocal: null,
        proPlusLocal: null,
      })
    }

    const fx = await getStripeUsdPerUnitForCountry(country)
    if (!fx || fx.currency === "usd") {
      return buildMarketingPricingFromLocalized({
        country,
        permanentLocal: null,
        proPlusLocal: null,
      })
    }

    const region = pricingRegionForCountry(country)
    return buildMarketingPricingFromLocalized({
      country,
      permanentLocal: toLocalMoney(
        licenseOfferPriceCents(LICENSE_OFFERS.permanent, region),
        fx.currency,
        fx.locale,
        fx.usdPerUnit
      ),
      proPlusLocal: toLocalMoney(
        licenseOfferPriceCents(LICENSE_OFFERS.permanent_5, region),
        fx.currency,
        fx.locale,
        fx.usdPerUnit
      ),
      fx: {
        currency: fx.currency,
        locale: fx.locale,
        usdPerUnit: fx.usdPerUnit,
      },
    })
  } catch {
    return buildDefaultMarketingPricing()
  }
}

const cachedPricingForSale = unstable_cache(
  // `saleKey` and `stepKey` only split the cache: a sale starting or ending,
  // or a country moving to another step of the price ladder (or a step's
  // price changing), gets fresh prices at once instead of after 6h.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async (countryKey: string, _saleKey: string, _stepKey: string) =>
    resolvePricingForCountry(countryKey === "_" ? null : countryKey),
  ["marketing-pricing-by-country-v17"],
  // Display-only local prices (Stripe converts at checkout), so a 6h FX
  // refresh is plenty; each refresh is a KV write per active country.
  { revalidate: 6 * 60 * 60 }
)

function cachedPricingForCountry(countryKey: string) {
  const country = countryKey === "_" ? null : countryKey
  const region = pricingRegionForCountry(country)
  const point = PRICE_POINTS[region]
  const sale = saleForCountry(country, region)
  return cachedPricingForSale(
    countryKey,
    // The name too: a sale can change it midway (Christmas, then New Year).
    sale ? `${sale.id}:${sale.name}` : "none",
    `${region}:${point.pro}:${point.proPlus}:${point.tenMacs}`
  )
}

/**
 * Localized marketing prices for client hydration (keeps HTML pages static/ISR).
 *
 * `?c=XX` (the client sends its country cookie) depends on nothing but the
 * URL, so the Worker keeps a copy per colo for 5 minutes (worker/edge.ts
 * `edgeCacheEntry`). Checkout computes its own prices. The bare
 * call resolves geo per visitor, stays private, and sets the country cookie so
 * every later call takes the cached `?c=` path. The proxy skips this route.
 */
export async function GET(request: Request) {
  const url = new URL(request.url)
  const fromQuery = normalizeCountryParam(url.searchParams.get("c"))

  if (fromQuery) {
    return NextResponse.json(await cachedPricingForCountry(fromQuery), {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600",
      },
    })
  }

  const cookieStore = await cookies()
  const cookieCountry = cookieStore.get(COUNTRY_COOKIE)?.value
  // Cookie / geo header / IP / egress. Localhost has no geo header, so the IP
  // fallback is what still gives India visitors an INR hint there.
  const country = await resolveVisitorCountry({
    headers: request.headers,
    cookieCountry,
  })

  const response = NextResponse.json(
    await cachedPricingForCountry(country ?? "_"),
    { headers: { "Cache-Control": "private, no-store" } }
  )
  return country === cookieCountry
    ? response
    : applyCountryCookie(response, country)
}
