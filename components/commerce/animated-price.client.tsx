"use client"

import NumberFlow from "@number-flow/react"
import { useSyncExternalStore } from "react"

import { hasAmbiguousDollarSign, moneyFractionDigits } from "@/lib/pricing/money"
import { priceSlot } from "@/lib/pricing/price-slots"
import { cn } from "@/lib/utils"

/**
 * A price that rolls to its new value when it changes (the pricing page's
 * Mac-count slider, the regional price swapping in). Same logic as the legacy
 * PricingPriceDisplay: NumberFlow formats `priceMajor` in `currency`, except
 * where the locale writes that currency as a bare "$" (NumberFlow can't swap
 * the sign), where the preformatted `price` (S$, CA$, A$…) shows as is.
 * Rolling respects Reduce Motion (NumberFlow's default).
 */
export function AnimatedPrice({
  price,
  priceMajor,
  currency = "usd",
  locale,
  className,
  slot,
}: {
  price: string
  priceMajor?: number
  currency?: string
  locale?: string
  className?: string
  /** Price-slot path (lib/pricing/price-slots.ts) while this shows a value
   * the Worker can fill, e.g. "permanentPrice" for the 3-Mac starting count. */
  slot?: string
}) {
  // The server HTML (and the hydrating render) is plain text the Worker can
  // fill with the visitor's own price; the rolling NumberFlow takes over
  // once the page is running.
  const hydrated = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false
  )
  const ambiguousSign =
    locale !== undefined && hasAmbiguousDollarSign(currency, locale)

  if (
    hydrated &&
    typeof priceMajor === "number" &&
    Number.isFinite(priceMajor) &&
    !ambiguousSign
  ) {
    const digits = moneyFractionDigits(priceMajor, currency)
    return (
      <NumberFlow
        // A new currency is a new number, not a roll from $ to ₹.
        key={currency}
        className={cn("tabular-nums", className)}
        value={priceMajor}
        // The country's own way of writing it: "￥1,791", not "JP¥1,791".
        locales={locale}
        format={{
          style: "currency",
          currency: currency.toUpperCase(),
          minimumFractionDigits: digits,
          maximumFractionDigits: digits,
        }}
      />
    )
  }

  return (
    <span
      {...(slot ? priceSlot(slot) : null)}
      className={cn("tabular-nums", className)}
    >
      {price}
    </span>
  )
}

/** Hydration flag only: nothing to subscribe to. */
function subscribeNever(): () => void {
  return () => {}
}
