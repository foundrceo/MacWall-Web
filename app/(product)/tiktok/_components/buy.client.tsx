"use client"

import {
  TrackedDownloadButton,
  TrackedPricingButton,
} from "@/components/analytics/tracked-marketing-buttons"
import { useMarketingPricing } from "@/components/pricing/pricing-context.client"
import { actionVariants } from "@/components/product/action"
import { macwallInstallerLatestPath } from "@/lib/macwall-site"
import { MACS_PER_KEY, maxExtraSeats } from "@/lib/pricing/mac-seats"
import { cn } from "@/lib/utils"

function AppleLogo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
    </svg>
  )
}

/**
 * The paid-traffic buy strip: Pro's sale-aware regional price, then Get Pro
 * (straight to checkout) and Download for macOS, both tracked with location
 * "tiktok_landing" as on the legacy page. Every visitor sees both buttons,
 * as before.
 */
export function TikTokBuy() {
  const pricing = useMarketingPricing()
  const regular = pricing.sale?.regular.permanentPrice ?? null
  const onSale = regular !== null && regular !== pricing.permanentPrice

  return (
    <div className="flex flex-col items-center font-system">
      <p className="flex flex-wrap items-baseline justify-center gap-x-3 gap-y-1">
        <span className="text-[40px] leading-[1.1] font-semibold tracking-[0em] tabular-nums price-pending:invisible md:text-stat">
          {onSale ? (
            <>
              <s className="text-[21px] font-normal tracking-[0.011em] text-ink-faint">
                <span className="sr-only">Was </span>
                {regular}
              </s>{" "}
              <span className="sr-only">now </span>
            </>
          ) : null}
          {pricing.permanentPrice}
        </span>
        <span className="text-[17px] tracking-[-0.022em] text-ink-soft">
          one-time
        </span>
      </p>
      <p className="mt-1 text-[14px] leading-[1.43] tracking-[-0.016em] text-ink-soft">
        For {MACS_PER_KEY} Macs, up to {MACS_PER_KEY + maxExtraSeats(1)} on one
        license. No subscription.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <TrackedPricingButton
          href={pricing.checkoutUrl}
          location="tiktok_landing"
          className={cn(
            actionVariants({ variant: "primary", size: "lg" }),
            "aria-busy:opacity-70"
          )}
        >
          {pricing.getProCta}
        </TrackedPricingButton>
        <TrackedDownloadButton
          href={macwallInstallerLatestPath}
          location="tiktok_landing"
          className={actionVariants({ variant: "secondary", size: "lg" })}
        >
          <AppleLogo className="size-4 -translate-y-px" />
          Download for macOS
        </TrackedDownloadButton>
      </div>
    </div>
  )
}
