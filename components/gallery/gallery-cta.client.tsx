"use client"

import { useEffect, useRef, useState } from "react"

import { platformHideClass } from "@/components/product/on-platform"
import { Price } from "@/components/product/price.client"
import { SendToMacAction } from "@/components/product/send-to-mac.client"
import { DownloadAction } from "@/components/product/tracked-action"
import { trackSiteEventAfterPaint } from "@/lib/analytics/client"
import { macwallTrial } from "@/lib/macwall-site"
import { cn } from "@/lib/utils"

import { MacWallBar } from "./macwall-bar.client"
import { useClosingBand } from "./use-closing-band.client"

/** Same keys as the legacy GalleryDownloadCta, so a dismissal carries over. */
const DISMISS_KEY = "macwall_gallery_bar_dismissed"
/** Read by the social-proof toasts so they never stack on top of this bar. */
const BAR_OPEN_ATTR = "macwallDownloadBarOpen"

/**
 * Download on Macs, "Send to my Mac" everywhere else, picked by CSS before
 * paint: the site's one split (get-macwall.tsx), so a Windows visitor never
 * gets a download that can't open.
 */
function PlatformPill({
  location,
  size,
}: {
  location: string
  size: "sm" | "md"
}) {
  return (
    <>
      <DownloadAction
        location={location}
        size={size}
        className={platformHideClass("mac")}
      >
        Download free for Mac
      </DownloadAction>
      <SendToMacAction
        location={location}
        size={size}
        className={platformHideClass("not-mac")}
      />
    </>
  )
}

/**
 * The catalog's download call to action (rebuilt from the legacy
 * GalleryDownloadCta, same behaviour and analytics): a pill and a price line
 * in the page header, and a slim floating bar at the bottom of the window
 * once that pill has scrolled above the viewport.
 *
 * - The bar is the shared `MacWallBar` (owner, 2026-12-09: one bar design).
 * - Analytics: the header pill reports `location`, the bar `${location}_sticky`
 *   (download_click, pricing_click, or cta_click send_to_mac_open), and hiding the bar sends
 *   cta_click { location: `${location}_sticky`, action: "dismiss" }.
 * - Hidden for the rest of the session once dismissed (sessionStorage).
 * - Gives way to the wallpaper purchase banner, which uses the same spot
 *   (`data-macwall-purchase-banner-open` on <html>), and marks <html> with
 *   `data-macwall-download-bar-open` while it shows.
 */
export function GalleryCta({
  location,
  align = "center",
}: {
  location: string
  /** "start" in a left-aligned header (the gallery and category hubs). */
  align?: "center" | "start"
}) {
  const inlineRef = useRef<HTMLDivElement>(null)
  const [inlineVisible, setInlineVisible] = useState(true)
  const [dismissed, setDismissed] = useState(true)
  const [purchaseBannerOpen, setPurchaseBannerOpen] = useState(false)

  useEffect(() => {
    let wasDismissed = false
    try {
      wasDismissed = window.sessionStorage.getItem(DISMISS_KEY) === "1"
    } catch {
      // Storage blocked: show the bar.
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDismissed(wasDismissed)

    const el = inlineRef.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => {
      // Only once the visitor has scrolled past it, not before it shows.
      setInlineVisible(entry.isIntersecting || entry.boundingClientRect.top > 0)
    })
    io.observe(el)

    const root = document.documentElement
    const sync = () =>
      setPurchaseBannerOpen(root.dataset.macwallPurchaseBannerOpen === "true")
    sync()
    const mo = new MutationObserver(sync)
    mo.observe(root, {
      attributes: true,
      attributeFilter: ["data-macwall-purchase-banner-open"],
    })

    return () => {
      io.disconnect()
      mo.disconnect()
    }
  }, [])

  const wanted = !inlineVisible && !dismissed && !purchaseBannerOpen
  const barOpen = !useClosingBand(wanted) && wanted

  useEffect(() => {
    const root = document.documentElement
    if (barOpen) root.dataset[BAR_OPEN_ATTR] = "true"
    else delete root.dataset[BAR_OPEN_ATTR]
    return () => {
      delete root.dataset[BAR_OPEN_ATTR]
    }
  }, [barOpen])

  const dismiss = () => {
    setDismissed(true)
    try {
      window.sessionStorage.setItem(DISMISS_KEY, "1")
    } catch {
      // Storage blocked: hidden for this page only.
    }
    trackSiteEventAfterPaint("cta_click", {
      location: `${location}_sticky`,
      action: "dismiss",
    })
  }

  return (
    <>
      <div
        ref={inlineRef}
        className={cn(
          "flex flex-col gap-3 font-system",
          align === "start" ? "items-start" : "items-center"
        )}
      >
        <div
          className={cn(
            "flex flex-wrap items-center gap-3",
            align === "center" && "justify-center"
          )}
        >
          <PlatformPill location={location} size="md" />
        </div>
        <p className="text-[14px] leading-[1.43] tracking-[-0.016em] text-ink-soft">
          Free for {macwallTrial.hours} hours, then{" "}
          <Price offer="permanent" className="text-ink-strong" /> once.
        </p>
      </div>

      <div
        inert={!barOpen}
        className={cn(
          "fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] font-system transition-[opacity,translate] duration-300 ease-apple motion-reduce:transition-opacity sm:pb-5",
          barOpen
            ? "translate-y-0 opacity-100"
            : "pointer-events-none translate-y-4 opacity-0 motion-reduce:translate-y-0"
        )}
      >
        <MacWallBar
          title="Like these on your Mac?"
          downloadLocation={`${location}_sticky`}
          buyLocation={`${location}_sticky`}
          onDismiss={dismiss}
        />
      </div>
    </>
  )
}
