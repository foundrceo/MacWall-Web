"use client"

import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react"

import { actionVariants } from "@/components/product/action"
import { platformHideClass } from "@/components/product/on-platform"
import { SendToMacAction } from "@/components/product/send-to-mac.client"
import {
  trackSiteEventClient,
  withAnalyticsSessionHref,
} from "@/lib/analytics/client"
import {
  cannotOpenInstaller,
  installerPlatformFromUserAgent,
} from "@/lib/installer-platform"
import { hasDownloadedInstaller } from "@/lib/installer-seen"
import {
  macwallInstallerLatestPath,
  macwallWallpaperDeepLink,
} from "@/lib/macwall-site"
import { cn } from "@/lib/utils"

/**
 * The wallpaper page's main action:
 *
 * - `send`: phones, tablets and Windows can't run MacWall: "Send to my Mac"
 *   (location `wallpaper_detail_send_to_mac`), sharing this page's URL.
 * - `download`: a Mac that never downloaded MacWall here: "Download free"
 *   (`download_click`, location `wallpaper_detail_download`, with the
 *   wallpaper id) plus "Have MacWall? Open it".
 * - `open`: the app is probably installed: "Set on Mac" opens
 *   `macwall://wallpaper?id=` (`download_click`, location
 *   `wallpaper_detail_set_on_mac`, which analytics never counts as an
 *   installer download). If MacWall hasn't taken focus after 3.5 s, an
 *   inline hint offers the download; nothing auto-navigates.
 *
 * The device is only known in the browser. Until then the server HTML shows
 * the download pair to Macs (and crawlers) and "Send to my Mac" to everyone
 * else, switched by the pre-paint platform variants, so nobody sees the
 * wrong button flash.
 */

const APP_OPEN_WAIT_MS = 3500

type Mode = "open" | "download" | "send"

function detectMode(): Mode {
  const platform = installerPlatformFromUserAgent(navigator.userAgent)
  const isMobile = document.documentElement.dataset.platform === "mobile"
  if (isMobile || cannotOpenInstaller(platform)) return "send"
  return hasDownloadedInstaller() ? "open" : "download"
}

const primary = actionVariants({ variant: "primary", size: "lg" })

export function SetOnMac({
  wallpaperId,
  wallpaperName,
  sharePath,
  className,
}: {
  wallpaperId: string
  wallpaperName: string
  /** The page's own path; the full URL is read in the browser. */
  sharePath: string
  className?: string
}) {
  const [mode, setMode] = useState<Mode | null>(null)
  const [shareUrl, setShareUrl] = useState<string | undefined>(undefined)
  const [showInstallHint, setShowInstallHint] = useState(false)
  const waitTimerRef = useRef<number | null>(null)
  const settledRef = useRef(false)
  const stopListeningRef = useRef<(() => void) | null>(null)

  const clearWaitTimer = useCallback(() => {
    if (waitTimerRef.current != null) {
      window.clearTimeout(waitTimerRef.current)
      waitTimerRef.current = null
    }
  }, [])

  useEffect(
    () => () => {
      clearWaitTimer()
      stopListeningRef.current?.()
    },
    [clearWaitTimer]
  )

  useEffect(() => {
    // Client-only: the server can't know the visitor's device.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMode(detectMode())
    setShareUrl(window.location.href)
  }, [])

  useEffect(() => {
    if (!showInstallHint) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setShowInstallHint(false)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [showInstallHint])

  const openInApp = useCallback(
    (event: MouseEvent<HTMLAnchorElement>) => {
      // Open the scheme ourselves, inside the click: browsers only launch an
      // app from a top-level navigation with a user gesture.
      event.preventDefault()
      setShowInstallHint(false)
      settledRef.current = false
      clearWaitTimer()
      stopListeningRef.current?.()

      trackSiteEventClient("download_click", {
        location: "wallpaper_detail_set_on_mac",
        wallpaper_id: wallpaperId,
      })

      const deepLink = macwallWallpaperDeepLink(wallpaperId)

      const stopListening = () => {
        document.removeEventListener("visibilitychange", onVisibilityChange)
        window.removeEventListener("blur", settleOpened)
        stopListeningRef.current = null
      }

      function settleOpened() {
        settledRef.current = true
        clearWaitTimer()
        setShowInstallHint(false)
        stopListening()
      }

      function onVisibilityChange() {
        if (document.visibilityState === "hidden") settleOpened()
      }

      document.addEventListener("visibilitychange", onVisibilityChange)
      window.addEventListener("blur", settleOpened)
      stopListeningRef.current = stopListening

      window.location.href = deepLink

      waitTimerRef.current = window.setTimeout(() => {
        waitTimerRef.current = null
        if (settledRef.current) return
        if (document.visibilityState === "visible" && document.hasFocus()) {
          setShowInstallHint(true)
        }
      }, APP_OPEN_WAIT_MS)
    },
    [wallpaperId, clearWaitTimer]
  )

  const onDownload = (event: MouseEvent<HTMLAnchorElement>) => {
    event.currentTarget.href = withAnalyticsSessionHref(
      macwallInstallerLatestPath
    )
    trackSiteEventClient("download_click", {
      location: "wallpaper_detail_download",
      wallpaper_id: wallpaperId,
    })
  }

  const deepLink = macwallWallpaperDeepLink(wallpaperId)
  const openTitle = `Open “${wallpaperName}” in MacWall`

  const send =
    mode === null || mode === "send" ? (
      <SendToMacAction
        location="wallpaper_detail_send_to_mac"
        size="lg"
        shareUrl={shareUrl}
        wallpaperName={wallpaperName}
        wallpaperPath={sharePath}
        className={mode === null ? platformHideClass("not-mac") : undefined}
      />
    ) : null

  const download =
    mode === null || mode === "download" ? (
      <span
        className={cn(
          "inline-flex flex-wrap items-center justify-center gap-x-6 gap-y-3",
          mode === null && platformHideClass("mac")
        )}
      >
        <a href={macwallInstallerLatestPath} className={primary} onClick={onDownload}>
          Download free
        </a>
        <a
          href={deepLink}
          title={openTitle}
          onClick={openInApp}
          className={actionVariants({ variant: "link", size: "text" })}
        >
          Have MacWall? Open it
        </a>
      </span>
    ) : null

  const open =
    mode === "open" ? (
      <a href={deepLink} title={openTitle} className={primary} onClick={openInApp}>
        Set on Mac
      </a>
    ) : null

  return (
    <span
      className={cn(
        "relative inline-flex flex-col items-center font-system",
        className
      )}
    >
      {send}
      {download}
      {open}
      {showInstallHint ? (
        <div
          role="status"
          className="absolute top-full left-0 z-30 mt-3 w-72 max-w-[calc(100vw-2rem)] rounded-tile-sm sm:left-1/2 sm:-translate-x-1/2 bg-paper p-5 text-left shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_16px_40px_-12px_rgb(0_0_0/0.28)] squircle"
        >
          <p className="text-[17px] leading-[1.24] font-semibold tracking-[-0.022em] text-ink-strong">
            MacWall didn&rsquo;t open?
          </p>
          <p className="mt-1 text-[14px] leading-[1.43] tracking-[-0.016em] text-ink-soft">
            Install the app first, then click Set on Mac again.
          </p>
          <span className="mt-4 flex items-center gap-4">
            <a
              href={macwallInstallerLatestPath}
              className={actionVariants({ variant: "primary", size: "sm" })}
            >
              Download
            </a>
            <button
              type="button"
              onClick={() => setShowInstallHint(false)}
              className={actionVariants({ variant: "link", size: "text" })}
            >
              Dismiss
            </button>
          </span>
        </div>
      ) : null}
    </span>
  )
}
