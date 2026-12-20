"use client"

import { usePathname } from "next/navigation"
import type { ReactNode } from "react"

import { TrackedPricingButton } from "@/components/analytics/tracked-marketing-buttons"
import { useMarketingPricing } from "@/components/pricing/pricing-context.client"
import { useSaleCountdown } from "@/components/pricing/use-sale-countdown.client"
import { ChevronRightIcon } from "@/components/product/icons"
import { macwall } from "@/lib/macwall-site"
import { cn } from "@/lib/utils"

/** Pages with nothing to sell on them: a key, a hand-off, an opt-out. */
const HIDDEN_UNDER: readonly string[] = [
  "/activate",
  "/checkout",
  "/legal",
  "/open",
  "/thank-you",
  "/unsubscribe",
  "/upload",
]

// Flex into the space left over after the message, even on the last day.
const winterEdge = (
  <span
    aria-hidden="true"
    className="pointer-events-none flex-1 self-stretch bg-[url('/media/winter-ridge.svg')] bg-size-[auto_100%] bg-left bg-no-repeat mask-r-from-50% last:-scale-x-100"
  />
)

/**
 * The sale banner, above the global nav on every page that sells while a
 * `SITE_SALES` entry runs (lib/sale.shared.ts): one sentence, centred, and
 * one link. The holiday sales add winter artwork in the margins only.
 * It scrolls away with the page and replaces the release `Ribbon`.
 *
 * The countdown is the hook, so no date is printed. It runs to the end of the
 * sale being named: the Christmas Sale's is the end of Dec 25, then the
 * pricing context renames the sale and the New Year Sale counts to the end of
 * Dec 31. At zero the banner goes and full prices return.
 */
export function SaleRibbon() {
  const pathname = usePathname() ?? ""
  const { sale } = useMarketingPricing()
  const countdown = useSaleCountdown(sale)
  const hidden = HIDDEN_UNDER.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`)
  )
  if (!sale || hidden) return null

  const winter = sale.theme === "christmas" || sale.theme === "new-year"
  return (
    <section
      aria-label={sale.name}
      data-tone="dark"
      className={cn("font-system text-white", winter ? "bg-winter" : "bg-action")}
    >
      <TrackedPricingButton
        href="/pricing#plans"
        location="sale_ribbon"
        ariaLabel={`${sale.name}: ${sale.percentOff}% off ${macwall.name} Pro. Buy now`}
        className="group flex h-11 items-center justify-center gap-[0.3em] text-[14px] leading-none tracking-[-0.016em] whitespace-nowrap focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white sm:h-12 sm:text-[15px]"
      >
        {winter && winterEdge}
        <span className="font-semibold">
          {sale.percentOff}% off
          <span className="max-sm:hidden"> {macwall.name} Pro</span>.
        </span>
        <span>
          <span className="max-sm:hidden">
            {countdown?.lastDay ? `Last hours. ${sale.name}` : sale.name} ends
            in
          </span>
          <span className="sm:hidden">Ends in</span>
        </span>
        {/* Room for the longest time, so the line never shifts as it ticks. */}
        <span className="min-w-[7.6em] font-semibold tabular-nums">
          {countdown?.left ?? "\u00a0"}
        </span>
        <span className="ml-2 flex items-center gap-1 font-semibold group-hover:underline sm:ml-3">
          Buy<span className="max-sm:hidden"> now</span>
          <ChevronRightIcon className="size-[0.7em]" />
        </span>
        {winter && winterEdge}
      </TrackedPricingButton>
      {countdown ? (
        <span className="sr-only">
          Ends at midnight on {countdown.endsOn}, your time.
        </span>
      ) : null}
    </section>
  )
}

/** Holds the release ribbon back while the sale banner is showing. */
export function UnlessSale({ children }: { children: ReactNode }) {
  return useMarketingPricing().sale ? null : children
}
