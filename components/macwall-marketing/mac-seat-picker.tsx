"use client"

import { useMemo } from "react"

import { useMarketingPricing } from "@/components/marketing/marketing-pricing-context"
import { licenseOfferPriceCents, LICENSE_OFFERS } from "@/lib/license/offers.shared"
import { pricingRegionForCountry } from "@/lib/pricing/ppp-regions"
import {
  macSeatOfferSlug,
  quoteMacSeats,
  type KeyCount,
} from "@/lib/pricing/mac-seats"
import { convertUsdCentsWithRate, formatMoney } from "@/lib/pricing/money"
import { applySaleCents } from "@/lib/sale.shared"

type Presented = {
  macs: number
  extra: number
  currency: string
  locale: string
  chargeMajor: number
  charge: string
  /** Price before the sitewide sale, in the display currency. */
  regular: string | null
  /** "Set in USD: $19.99" when the big number is a local estimate. */
  usdHint: string | null
  listMajor: number
  list: string
  save: string
  hasSave: boolean
  perSeat: string | null
  seatPercentOff: number
  href: string
  saleLabel: string | null
}

function withPromo(href: string, checkoutUrl: string): string {
  try {
    const from = new URL(checkoutUrl, "https://macwall.app")
    const next = new URL(href, "https://macwall.app")
    const promo = from.searchParams.get("promo")
    const until = from.searchParams.get("until")
    if (promo) next.searchParams.set("promo", promo)
    if (until) next.searchParams.set("until", until)
    return `${next.pathname}${next.search}`
  } catch {
    return href
  }
}

function usePresentedSeat(
  keys: KeyCount,
  extra: number,
  checkoutUrl: string
): Presented {
  const pricing = useMarketingPricing()
  return useMemo(() => {
    const region = pricing.region ?? pricingRegionForCountry(pricing.country)
    const quote = quoteMacSeats(keys, extra, region)
    const percent = pricing.sale?.percentOff ?? 0
    const chargeCents = applySaleCents(quote.chargeCents, percent)
    const listCents = applySaleCents(quote.listCents, percent)
    const perSeatCents = applySaleCents(quote.perSeatCents, percent)
    const proCents = licenseOfferPriceCents(LICENSE_OFFERS.permanent, region)
    const fullLocal = pricing.sale
      ? pricing.sale.regular.permanentPriceMajor
      : pricing.permanentPriceMajor
    const localized =
      pricing.isLocalized &&
      pricing.currency !== "usd" &&
      fullLocal > 0
    const usdPerUnit = localized ? proCents / 100 / fullLocal : 0
    const money = (cents: number) => {
      if (!localized) {
        const major = cents / 100
        return {
          major,
          formatted: formatMoney(major, "usd", pricing.locale || "en-US"),
        }
      }
      const major = convertUsdCentsWithRate(cents, pricing.currency, usdPerUnit)
      return {
        major,
        formatted: formatMoney(major, pricing.currency, pricing.locale),
      }
    }
    const charge = money(chargeCents)
    const list = money(listCents)
    const saveCents = Math.max(0, listCents - chargeCents)
    const save = money(saveCents)
    return {
      macs: quote.macs,
      extra: quote.extra,
      currency: localized ? pricing.currency : "usd",
      locale: pricing.locale || "en-US",
      chargeMajor: charge.major,
      charge: charge.formatted,
      regular: percent > 0 ? money(quote.chargeCents).formatted : null,
      usdHint: localized
        ? `Set in USD: $${(chargeCents / 100).toFixed(2)}`
        : null,
      listMajor: list.major,
      list: list.formatted,
      save: save.formatted,
      hasSave: saveCents > 0,
      perSeat: quote.extra > 0 ? money(perSeatCents).formatted : null,
      seatPercentOff: quote.seatPercentOff,
      href: withPromo(
        `/api/checkout/create-session?offer=${macSeatOfferSlug(quote.keys, quote.extra)}`,
        checkoutUrl
      ),
      saleLabel: pricing.sale
        ? `${pricing.sale.name} · ${pricing.sale.percentOff}% off`
        : null,
    }
  }, [checkoutUrl, extra, keys, pricing])
}

export function useMacSeatSummary(keys: KeyCount, extra: number, checkoutUrl: string) {
  return usePresentedSeat(keys, extra, checkoutUrl)
}
