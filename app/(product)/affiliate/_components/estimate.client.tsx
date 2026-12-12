"use client"

import NumberFlow from "@number-flow/react"
import { useId, useState } from "react"

import { RangeInput } from "@/components/commerce/range-input"
import { AFFONSO_COOKIE_DURATION_DAYS } from "@/lib/macwall-affiliate"
import {
  AFFILIATE_COMMISSION_PERCENT,
  AFFILIATE_EXAMPLE_EARNING,
  AFFILIATE_EXAMPLE_PRICE_USD,
  macwallAffiliateCopy as copy,
} from "@/lib/macwall-affiliate-copy"

const MIN_SALES = 1
const MAX_SALES = 200
const START_SALES = 20

const PER_SALE_USD =
  (AFFILIATE_EXAMPLE_PRICE_USD * AFFILIATE_COMMISSION_PERCENT) / 100

/** The three facts the estimate is built from, shown under the slider. */
const FACTS = [
  { label: "Per sale", value: AFFILIATE_EXAMPLE_EARNING },
  { label: "Commission", value: `${AFFILIATE_COMMISSION_PERCENT}%` },
  { label: "Link tracks for", value: `${AFFONSO_COOKIE_DURATION_DAYS} days` },
] as const

/**
 * Sales a month in, estimated earnings out: one big number, one slider and
 * the three facts behind the sum: 1 to 200 sales, starting at 20, at the commission on Pro's list price.
 */
export function AffiliateEstimate() {
  const sliderId = useId()
  const [sales, setSales] = useState(START_SALES)
  const earnings = Math.round(sales * PER_SALE_USD)

  return (
    <div className="mx-auto max-w-page text-center font-system">
      <p
        className="flex flex-wrap items-baseline justify-center gap-x-3"
        aria-live="polite"
      >
        <NumberFlow
          className="text-[72px] leading-none font-semibold tracking-[-0.02em] tabular-nums md:text-[120px] lg:text-[144px]"
          value={earnings}
          format={{
            style: "currency",
            currency: "USD",
            maximumFractionDigits: 0,
          }}
        />
        <span className="text-[17px] leading-[1.47] tracking-[-0.022em] text-ink-soft md:text-[21px]">
          {copy.estimateResultLabel}
        </span>
      </p>

      <div className="mx-auto mt-10 w-full max-w-[40rem] md:mt-14">
        <label
          htmlFor={sliderId}
          className="block text-[17px] leading-[1.47] tracking-[-0.022em] text-ink-soft"
        >
          <span className="font-semibold text-ink-strong tabular-nums">
            {sales}
          </span>{" "}
          {copy.estimateSalesLabel}
        </label>
        <RangeInput
          id={sliderId}
          min={MIN_SALES}
          max={MAX_SALES}
          step={1}
          value={sales}
          aria-valuetext={`${sales} ${copy.estimateSalesLabel}`}
          onChange={(event) => setSales(Number(event.target.value))}
          className="mt-3"
        />
        <div
          className="flex justify-between text-fine text-ink-faint tabular-nums"
          aria-hidden
        >
          <span>{MIN_SALES}</span>
          <span>{MAX_SALES}</span>
        </div>

        <dl className="mt-10 grid grid-cols-3 divide-x divide-line border-y border-line">
          {FACTS.map((fact) => (
            <div key={fact.label} className="px-2 py-6">
              <dt className="text-[12px] leading-[1.33] text-ink-soft md:text-[14px] md:leading-[1.43]">
                {fact.label}
              </dt>
              <dd className="mt-1 text-[21px] leading-[1.19] font-semibold tracking-[0.011em] tabular-nums md:text-[28px] md:leading-[1.143]">
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>

        <p className="mx-auto mt-6 max-w-[52ch] text-fine text-pretty text-ink-soft md:text-[14px] md:leading-[1.43]">
          {copy.estimateNote}
        </p>
      </div>
    </div>
  )
}
