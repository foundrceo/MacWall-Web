"use client"

import { ArrowUpRight, X } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"

import { useMarketingPricing } from "@/components/marketing/marketing-pricing-context"
import {
  dismissSiteBanner,
  isSiteBannerDismissed,
  SITE_BANNER_ATTRIBUTE,
  SITE_BANNER_AWAY_ATTRIBUTE,
  SITE_BANNER_DISMISSED,
} from "@/lib/marketing/site-banner"
import {
  formatSaleRemaining,
  localDecemberFirstStartMs,
} from "@/lib/sale.shared"

/** Scroll distance after which the strip slides away below 1024px. */
const SCROLL_AWAY_PX = 16

/**
 * Keeps the <html> banner attributes in sync: re-applies a dismissal the
 * inline restore script missed (client navigation from a page without it)
 * and flags `data-site-banner-away` once the page scrolls. The layout itself
 * is all CSS (app/globals.css), so this never re-renders the banner.
 */
function useSiteBannerState() {
  useEffect(() => {
    const root = document.documentElement
    if (isSiteBannerDismissed()) {
      root.setAttribute(SITE_BANNER_ATTRIBUTE, SITE_BANNER_DISMISSED)
    }

    let away = false
    const update = () => {
      const next = window.scrollY > SCROLL_AWAY_PX
      if (next === away) return
      away = next
      root.toggleAttribute(SITE_BANNER_AWAY_ATTRIBUTE, next)
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    return () => {
      window.removeEventListener("scroll", update)
      root.removeAttribute(SITE_BANNER_AWAY_ATTRIBUTE)
    }
  }, [])
}

/**
 * Hours left until 12:00am on 1 Dec on this device's clock. Returns null
 * once that local midnight has passed, so the strip can unmount.
 */
function useLocalSaleCountdown(): string | null | undefined {
  const [label, setLabel] = useState<string | null | undefined>(undefined)

  useEffect(() => {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone
    const end = localDecemberFirstStartMs(zone)
    const tick = () => {
      const remaining = formatSaleRemaining(new Date(end).toISOString())
      if (!remaining) {
        document.documentElement.setAttribute(
          SITE_BANNER_ATTRIBUTE,
          SITE_BANNER_DISMISSED
        )
        setLabel(null)
        return
      }
      const clock = new Intl.DateTimeFormat(undefined, {
        hour: "numeric",
        minute: "2-digit",
        timeZoneName: "short",
      }).format(new Date(end))
      setLabel(`⏳ ${remaining} left · ends ${clock}`)
    }
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [])

  return label
}

/**
 * Full-bleed sale strip above the navbar while any `SITE_SALES` entry runs.
 * Same slot and height (`--marketing-banner-height`) as `AnnouncementBanner`.
 * Content follows the visitor's regional sale and drops back to the plain
 * price line when their region has none. It can be closed for the session,
 * and below 1024px it slides away once the page scrolls so only the navbar
 * stays pinned.
 */
export default function SaleBanner() {
  const pricing = useMarketingPricing()
  const sale = pricing.sale
  const countdown = useLocalSaleCountdown()
  useSiteBannerState()

  if (countdown === null) return null

  return (
    <div
      id="launch-banner"
      className="fixed inset-x-0 top-0 z-[51] h-[var(--marketing-banner-height)] bg-[#67EDEC] text-black lg:relative lg:z-auto"
    >
      <Link
        href="/pricing"
        className="flex h-full w-full items-center justify-center gap-1.5 ps-4 pe-10 outline-none hover:opacity-80 focus-visible:ring-2 focus-visible:ring-black/30 focus-visible:ring-offset-2 focus-visible:ring-offset-[#67EDEC] sm:gap-2 sm:px-10"
      >
        <span className="line-clamp-2 min-w-0 text-center text-[12px] leading-[15px] font-medium tracking-normal sm:line-clamp-1 sm:text-[13px] sm:leading-5">
          {sale ? (
            <>
              <strong className="font-semibold">
                {sale.name}: {sale.percentOff}% off
              </strong>{" "}
              Pro is now{" "}
              <s className="opacity-60">{sale.regular.permanentPrice}</s>{" "}
              <strong className="font-semibold">
                {pricing.permanentPrice}
              </strong>
              , paid once.
            </>
          ) : (
            pricing.priceLine
          )}
        </span>
        <span className="shrink-0 text-[12px] font-semibold tabular-nums sm:text-[13px]">
          <span className="sr-only">
            Ends at 12:00 AM in your local time, when December 1 starts.{" "}
          </span>
          <span aria-hidden>{countdown ?? "⏳ Ends 12:00 AM"}</span>
        </span>
        <ArrowUpRight
          className="size-3.5 shrink-0 sm:size-4"
          strokeWidth={2}
          aria-hidden
        />
      </Link>
      <button
        type="button"
        aria-label="Close banner"
        onClick={dismissSiteBanner}
        className="absolute end-1 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full outline-none hover:opacity-70 focus-visible:ring-2 focus-visible:ring-black/30 sm:end-2"
      >
        <X className="size-3.5" strokeWidth={2} aria-hidden />
      </button>
    </div>
  )
}
