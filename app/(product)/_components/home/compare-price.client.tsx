"use client"

import { FootnoteRef } from "@/components/product/footnote-ref"
import { Price, useOfferPrice } from "@/components/product/price.client"
import { priceSlot } from "@/lib/pricing/price-slots"

/**
 * Pro's price in the visitor's region and currency, from the same pricing
 * context the pricing page uses. The server renders the global USD price;
 * the regional one replaces it once the visitor's country is known.
 */
export function ComparePrice() {
  const offer = "permanent"
  const { perMac } = useOfferPrice(offer)

  return (
    <>
      <span className="block text-ink-strong">
        <Price offer={offer} />, paid once
        <FootnoteRef n={3} />
      </span>
      {perMac ? (
        <span className="block text-ink-soft">
          <span {...priceSlot("permanentPerMacPrice")}>{perMac}</span> per Mac
        </span>
      ) : null}
    </>
  )
}
