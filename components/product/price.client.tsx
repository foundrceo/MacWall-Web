"use client"

import { useMarketingPricing } from "@/components/pricing/pricing-context.client"
import { formatUsd, LICENSE_OFFERS } from "@/lib/license/offers.shared"
import { cn } from "@/lib/utils"

/**
 * Localised prices, read from the shared pricing context
 * (components/pricing/pricing-context.client.tsx, provided by the
 * product layout). The server renders the global USD price; the visitor's
 * regional price swaps in once their country is known (cached before paint
 * for return visitors). While a sale runs, the context's prices are sale
 * prices and `regular` is the full price.
 *
 *   type PriceOffer = "permanent" | "permanent_5" | "permanent_10"
 *     one Pro license at 3, 5 or 10 Macs (the slugs are checkout's; any
 *     other count comes from lib/pricing/mac-seats via the pricing page's
 *     Mac-count slider)
 *
 *   useOfferPrice(offer) => { price, perMac, regular, macs, usdHint }
 *     for custom layouts inside another client island.
 *
 *   <Price offer format? strike? className? />
 *     format "amount"  (default) the price, with the regular price struck
 *                      through first while a sale runs (strike={false} to
 *                      drop it)
 *     format "per-mac" the price divided by its Macs ("$4.33"); renders
 *                      nothing when unknown
 *     format "regular" the full (non-sale) price
 *     format "usd-hint" "Set in USD: $12.99" when the visitor sees a local
 *                      currency; nothing otherwise
 */
export type PriceOffer = "permanent" | "permanent_5" | "permanent_10"

export type OfferPrice = {
  price: string
  perMac: string | null
  /** Full price while a sale runs and it differs from `price`, else null. */
  regular: string | null
  macs: number
  usdHint: string | null
}

export function useOfferPrice(offer: PriceOffer): OfferPrice {
  const pricing = useMarketingPricing()

  if (offer === "permanent") {
    const regular = pricing.sale?.regular.permanentPrice ?? null
    return {
      price: pricing.permanentPrice,
      perMac: pricing.permanentPerMacPrice,
      regular: regular && regular !== pricing.permanentPrice ? regular : null,
      macs: pricing.permanentMacs,
      usdHint: pricing.permanentLocalHint,
    }
  }

  const current = pricing.multiMacOffers.find((o) => o.slug === offer)
  const regularOffer = pricing.sale?.regular.multiMacOffers.find(
    (o) => o.slug === offer
  )
  const price = current?.price ?? formatUsd(LICENSE_OFFERS[offer].usdCents)
  const regular = regularOffer?.price ?? null
  return {
    price,
    perMac: current?.perMacPrice ?? null,
    regular: regular && regular !== price ? regular : null,
    macs: current?.macs ?? LICENSE_OFFERS[offer].maxDevices,
    usdHint: current?.localPriceHint ?? null,
  }
}

export function Price({
  offer,
  format = "amount",
  strike = true,
  className,
}: {
  offer: PriceOffer
  format?: "amount" | "per-mac" | "regular" | "usd-hint"
  strike?: boolean
  className?: string
}) {
  const p = useOfferPrice(offer)

  if (format === "per-mac") {
    return p.perMac ? (
      <span className={cn("tabular-nums price-pending:invisible", className)}>
        {p.perMac}
      </span>
    ) : null
  }
  if (format === "regular") {
    return (
      <span className={cn("tabular-nums price-pending:invisible", className)}>
        {p.regular ?? p.price}
      </span>
    )
  }
  if (format === "usd-hint") {
    return p.usdHint ? (
      <span className={cn("price-pending:invisible", className)}>{p.usdHint}</span>
    ) : null
  }

  return (
    <span className={cn("tabular-nums price-pending:invisible", className)}>
      {strike && p.regular ? (
        <>
          <s className="font-normal text-ink-faint on-dark:text-night-faint">
            <span className="sr-only">Was </span>
            {p.regular}
          </s>{" "}
          <span className="sr-only">now </span>
        </>
      ) : null}
      {p.price}
    </span>
  )
}
