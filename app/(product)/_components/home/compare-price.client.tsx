"use client"

import { FootnoteRef } from "@/components/product/footnote-ref"
import { Price, useOfferPrice } from "@/components/product/price.client"

/**
 * A plan's price in the visitor's region and currency, from the same pricing
 * context the pricing page uses. The server renders the global USD price;
 * the regional one replaces it once the visitor's country is known.
 */
export function ComparePrice({ plan }: { plan: "pro" | "pro-plus" }) {
  // "pro-plus" is the column's old id (kept for its analytics location):
  // Pro for 10 Macs.
  const offer = plan === "pro" ? "permanent" : "permanent_10"
  const { perMac } = useOfferPrice(offer)

  return (
    <>
      <span className="block text-ink-strong">
        <Price offer={offer} />, paid once
        <FootnoteRef n={3} />
      </span>
      {perMac ? (
        <span className="block text-ink-soft">{perMac} per Mac</span>
      ) : null}
    </>
  )
}
