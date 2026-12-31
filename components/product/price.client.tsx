"use client"

import { useMarketingPricing } from "@/components/pricing/pricing-context.client"
import { formatUsd, LICENSE_OFFERS } from "@/lib/license/offers.shared"
import { priceSlot } from "@/lib/pricing/price-slots"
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
 *     format "usd-hint" "Estimate of $12.99 USD" when the visitor sees a local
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
  strikeClassName,
}: {
  offer: PriceOffer
  format?: "amount" | "per-mac" | "regular" | "usd-hint"
  strike?: boolean
  className?: string
  /** The struck regular price, for a ground its greys don't read on. */
  strikeClassName?: string
}) {
  const p = useOfferPrice(offer)

  // Which value each piece of text is, so the Worker can write the
  // visitor's own price into the HTML (lib/pricing/price-slots.ts).
  const base = offer === "permanent" ? null : `multi.${offer}`
  const slots = {
    price: base ? `${base}.price` : "permanentPrice",
    perMac: base ? `${base}.perMacPrice` : "permanentPerMacPrice",
    hint: base ? `${base}.localPriceHint` : "permanentLocalHint",
    regular: base ? `sale.${base}.price` : "sale.permanentPrice",
  }

  if (format === "per-mac") {
    return p.perMac ? (
      <span
        {...priceSlot(slots.perMac)}
        className={cn("tabular-nums", className)}
      >
        {p.perMac}
      </span>
    ) : null
  }
  if (format === "regular") {
    return (
      <span
        {...priceSlot(p.regular ? slots.regular : slots.price)}
        className={cn("tabular-nums", className)}
      >
        {p.regular ?? p.price}
      </span>
    )
  }
  if (format === "usd-hint") {
    // Always rendered (empty for US visitors), so the Worker can fill it.
    return (
      <span {...priceSlot(slots.hint)} className={className}>
        {p.usdHint ?? ""}
      </span>
    )
  }

  return (
    <span className={cn("tabular-nums", className)}>
      {strike && p.regular ? (
        <>
          <s
            className={cn(
              "font-normal text-ink-soft on-dark:text-night-faint",
              strikeClassName
            )}
          >
            <span className="sr-only">Was </span>
            <span {...priceSlot(slots.regular)}>{p.regular}</span>
          </s>{" "}
          <span className="sr-only">now </span>
        </>
      ) : null}
      <span {...priceSlot(slots.price)}>{p.price}</span>
    </span>
  )
}
