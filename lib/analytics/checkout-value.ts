import type { CheckoutHrefParams } from "@/lib/checkout/prefetch-checkout"
import {
  licenseOfferFromSlug,
  licenseOfferPriceCents,
} from "@/lib/license/offers.shared"
import { parseMacSeatOffer, quoteMacSeats } from "@/lib/pricing/mac-seats"
import type { MarketingPricing } from "@/lib/pricing/marketing-pricing"
import { applySaleCents } from "@/lib/sale.shared"

/**
 * What a checkout link costs this visitor in US dollars, before tax: the same
 * sum as lib/stripe/create-macwall-checkout-session.ts. Null when the page
 * can't know it: the visitor's country hasn't loaded, or the link brings a
 * promo code, whose discount only the server looks up.
 */
export function checkoutValueUsd(
  params: Pick<CheckoutHrefParams, "offer" | "promo"> | null,
  pricing: Pick<MarketingPricing, "country" | "region" | "sale">
): number | null {
  if (!params || params.promo?.trim() || !pricing.country) return null
  const { region, sale } = pricing
  let cents: number
  if (params.offer.startsWith("mac_seats")) {
    const seats = parseMacSeatOffer(params.offer)
    if (!seats) return null
    cents = quoteMacSeats(seats.keys, seats.extra, region).chargeCents
  } else {
    cents = licenseOfferPriceCents(licenseOfferFromSlug(params.offer), region)
  }
  return (sale ? applySaleCents(cents, sale.percentOff) : cents) / 100
}
