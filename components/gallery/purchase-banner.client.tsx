"use client"

import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"

import { MacWallBar } from "@/components/gallery/macwall-bar.client"
import { useClosingBand } from "@/components/gallery/use-closing-band.client"
import {
  trackSiteEventAfterPaint,
  trackSiteEventClient,
} from "@/lib/analytics/client"
import { hasDownloadedInstaller } from "@/lib/installer-seen"
import { macwall } from "@/lib/macwall-site"
import { cn } from "@/lib/utils"

/*
 * The wallpaper-route purchase banner. Trigger logic, storage keys and
 * analytics events must stay stable (returning visitors carry the keys):
 *
 * - Shows after 15 s of visible time on a wallpaper route, or every 3 to 5
 *   unique wallpaper detail pages in a session.
 * - "try" (this browser never downloaded the installer) offers the free
 *   download (download_click, location wallpaper_purchase_banner_try);
 *   "buy" offers Pro straight to checkout (pricing_click, location
 *   wallpaper_purchase_banner, /api/checkout/create-session?offer=permanent).
 * - cta_click { source: wallpaper_purchase_banner_shown | _dismiss, variant,
 *   view_count, view_threshold }; "shown" is sent once per opening.
 * - Marks <html data-macwall-purchase-banner-open> while open; the gallery's
 *   floating download bar gives way to it. It steps aside itself while the
 *   page's closing call to action is on screen.
 */
const DWELL_MS = 15_000
const PURCHASE_COMPLETE_KEY = "macwall_purchase_complete"
const VIEWS_KEY = "macwall_wp_detail_views_v1"
const THRESHOLD_KEY = "macwall_wp_view_threshold_v1"
const TICK_MS = 1_000
const MIN_VIEWS = 3
const MAX_VIEWS = 5
/** Must be the create-session API path: TrackedLink POSTs and opens Stripe. */

function isWallpaperPath(pathname: string | null): boolean {
  if (!pathname) return false
  return (
    pathname === "/wallpapers" ||
    pathname.startsWith("/wallpapers/") ||
    pathname === "/wallpaper" ||
    pathname.startsWith("/wallpaper/")
  )
}

/** Detail pages only: `/wallpaper/{category}/{slug}`. */
function isWallpaperDetailPath(pathname: string | null): boolean {
  if (!pathname) return false
  const parts = pathname.split("/").filter(Boolean)
  return parts[0] === "wallpaper" && parts.length >= 3
}

function readPurchaseComplete(): boolean {
  try {
    return Boolean(window.sessionStorage.getItem(PURCHASE_COMPLETE_KEY))
  } catch {
    return false
  }
}

function readViewPaths(): string[] {
  try {
    const raw = window.sessionStorage.getItem(VIEWS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : []
  } catch {
    return []
  }
}

function writeViewPaths(paths: string[]): void {
  try {
    window.sessionStorage.setItem(VIEWS_KEY, JSON.stringify(paths))
  } catch {
    // Ignore quota / private mode.
  }
}

function readOrCreateThreshold(): number {
  try {
    const existing = window.sessionStorage.getItem(THRESHOLD_KEY)
    if (existing) {
      const n = Number(existing)
      if (n >= MIN_VIEWS && n <= MAX_VIEWS) return n
    }
  } catch {
    // fall through
  }
  const next =
    MIN_VIEWS + Math.floor(Math.random() * (MAX_VIEWS - MIN_VIEWS + 1))
  try {
    window.sessionStorage.setItem(THRESHOLD_KEY, String(next))
  } catch {
    // Ignore.
  }
  return next
}

function resetViewCycle(): void {
  try {
    window.sessionStorage.removeItem(VIEWS_KEY)
    window.sessionStorage.removeItem(THRESHOLD_KEY)
  } catch {
    // Ignore.
  }
}

export function WallpaperPurchaseBanner() {
  const pathname = usePathname()
  const onWallpaper = isWallpaperPath(pathname)

  const [purchased, setPurchased] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [ready, setReady] = useState(false)
  const [viewCount, setViewCount] = useState(0)
  const [viewThreshold, setViewThreshold] = useState(MIN_VIEWS)
  /** Accumulated visible dwell: a ref so ticking never re-renders the tree. */
  const dwellMsRef = useRef(0)

  // sessionStorage is an external store: hydrate after mount, off the render path.
  useEffect(() => {
    const id = window.setTimeout(() => {
      setPurchased(readPurchaseComplete())
      setViewThreshold(readOrCreateThreshold())
      setViewCount(readViewPaths().length)
    }, 0)
    return () => window.clearTimeout(id)
  }, [])

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === PURCHASE_COMPLETE_KEY && event.newValue) {
        setPurchased(true)
        setHidden(true)
        setReady(false)
      }
    }
    window.addEventListener("storage", onStorage)
    return () => window.removeEventListener("storage", onStorage)
  }, [])

  // Count unique wallpaper detail visits; every 3–5 views can re-open the banner.
  useEffect(() => {
    if (!isWallpaperDetailPath(pathname) || purchased) return

    const id = window.setTimeout(() => {
      const paths = readViewPaths()
      if (paths.includes(pathname)) {
        setViewCount(paths.length)
        return
      }

      const next = [...paths, pathname]
      writeViewPaths(next)
      const threshold = readOrCreateThreshold()
      setViewThreshold(threshold)
      setViewCount(next.length)

      if (next.length >= threshold) {
        setHidden(false)
        setReady(true)
      }
    }, 0)
    return () => window.clearTimeout(id)
  }, [pathname, purchased])

  // Accumulate visible dwell on wallpaper routes (pauses when the tab is hidden).
  useEffect(() => {
    if (!onWallpaper || purchased || ready || hidden) return

    const id = window.setInterval(() => {
      if (document.hidden) return
      dwellMsRef.current += TICK_MS
      if (dwellMsRef.current >= DWELL_MS) {
        setHidden(false)
        setReady(true)
      }
    }, TICK_MS)
    return () => window.clearInterval(id)
  }, [onWallpaper, purchased, ready, hidden])

  const open = onWallpaper && ready && !hidden && !purchased
  const atClosingBand = useClosingBand(open)
  // Only read while open, which is never true on the server.
  const variant: "try" | "buy" =
    open && !hasDownloadedInstaller() ? "try" : "buy"

  useEffect(() => {
    if (!open) {
      delete document.documentElement.dataset.macwallPurchaseBannerOpen
      return
    }
    document.documentElement.dataset.macwallPurchaseBannerOpen = "true"
    return () => {
      delete document.documentElement.dataset.macwallPurchaseBannerOpen
    }
  }, [open])

  // Once per opening: the view count keeps rising while the banner is open.
  const shownRef = useRef(false)
  useEffect(() => {
    if (!open) {
      shownRef.current = false
      return
    }
    if (shownRef.current) return
    shownRef.current = true
    trackSiteEventClient("cta_click", {
      source: "wallpaper_purchase_banner_shown",
      variant,
      view_count: viewCount,
      view_threshold: viewThreshold,
    })
  }, [open, variant, viewCount, viewThreshold])

  const dismissForNow = () => {
    setHidden(true)
    setReady(false)
    dwellMsRef.current = 0
    // Start a fresh 3–5 wallpaper cycle so it can show again.
    resetViewCycle()
    setViewCount(0)
    setViewThreshold(readOrCreateThreshold())
  }

  const dismiss = () => {
    dismissForNow()
    trackSiteEventAfterPaint("cta_click", {
      source: "wallpaper_purchase_banner_dismiss",
      variant,
    })
  }

  return (
    <div
      aria-live="polite"
      inert={atClosingBand}
      className={cn(
        "pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] font-system transition-[opacity,translate] duration-300 ease-apple motion-reduce:transition-opacity sm:px-5 sm:pb-5",
        // Out of the way of the page's own closing buttons.
        atClosingBand && "translate-y-4 opacity-0 motion-reduce:translate-y-0"
      )}
    >
      {open ? (
        <MacWallBar
          role="dialog"
          label={`Unlock ${macwall.name} Pro`}
          title={
            isWallpaperDetailPath(pathname)
              ? "Want this one on your desktop?"
              : "Like these on your Mac?"
          }
          downloadLocation="wallpaper_purchase_banner_try"
          buyLocation="wallpaper_purchase_banner"
          onDismiss={dismiss}
          onAction={dismissForNow}
          className="transition-[opacity,translate,scale] duration-[350ms] ease-out-soft starting:translate-y-6 starting:scale-[0.98] starting:opacity-0 motion-reduce:starting:translate-y-0 motion-reduce:starting:scale-100"
        />
      ) : null}
    </div>
  )
}
