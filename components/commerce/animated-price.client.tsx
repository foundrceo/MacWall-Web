"use client"

import NumberFlow from "@number-flow/react"

import { hasAmbiguousDollarSign, moneyFractionDigits } from "@/lib/pricing/money"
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
}: {
  price: string
  priceMajor?: number
  currency?: string
  locale?: string
  className?: string
}) {
  const ambiguousSign =
    locale !== undefined && hasAmbiguousDollarSign(currency, locale)

  if (typeof priceMajor === "number" && Number.isFinite(priceMajor) && !ambiguousSign) {
    const digits = moneyFractionDigits(priceMajor, currency)
    return (
      <NumberFlow
        // A new currency is a new number, not a roll from $ to ₹.
        key={currency}
        className={cn("tabular-nums price-pending:invisible", className)}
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
    <span className={cn("tabular-nums price-pending:invisible", className)}>
      {price}
    </span>
  )
}
