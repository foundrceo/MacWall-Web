"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import { StatusPage } from "@/components/commerce/status-page"
import { AppMark, Spinner } from "@/components/commerce/status-marks"
import { actionVariants } from "@/components/product/action"
import { GetMacWall } from "@/components/product/get-macwall"
import { platformHideClass } from "@/components/product/on-platform"
import { macwallWallpaperDeepLink } from "@/lib/macwall-site"
import { cn } from "@/lib/utils"
import { canOpenMacApp } from "@/lib/visitor-platform"

const APP_OPEN_WAIT_MS = 2500

type OpenState = "opening" | "needs-install"

/** Download on a Mac, Send to my Mac anywhere else. */
function DownloadLink({ variant }: { variant: "primary" | "secondary" }) {
  return (
    <GetMacWall location="open_page" variant={variant} size="lg">
      Download MacWall
    </GetMacWall>
  )
}

/** The opening state, without a name: also what the server HTML shows. */
export function OpenFallback({ name = "this wallpaper" }: { name?: string }) {
  return (
    <StatusPage
      live
      mark={<Spinner label="Opening MacWall" />}
      title={`Opening ${name} in MacWall…`}
      actions={<DownloadLink variant="secondary" />}
    >
      <p>
        If the app doesn&rsquo;t open in a moment, install it below — nothing
        downloads on its own.
      </p>
    </StatusPage>
  )
}

/**
 * /open?id=…&name=…: "Set on Mac" from the website. Fires the
 * `macwall://wallpaper?id=` deep link as a top-level navigation, waits
 * 2.5 s, and if the page never lost focus (no app took over) shows the
 * install card. No `id` sends the visitor to /wallpapers. Logic unchanged
 * from the legacy MarketingOpenWallpaper; only the look is new.
 */
export function OpenWallpaperRedirect() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [state, setState] = useState<OpenState>("opening")
  const settledRef = useRef(false)
  const timerRef = useRef<number | null>(null)

  const wallpaperId = useMemo(() => {
    const raw = searchParams.get("id")?.trim()
    return raw && raw.length > 0 ? raw : null
  }, [searchParams])
  const wallpaperName = useMemo(
    () => searchParams.get("name")?.trim() || "this wallpaper",
    [searchParams]
  )

  const fireDeepLink = useCallback(() => {
    if (!wallpaperId) return
    // A phone or a PC can't open the app: straight to the install card.
    if (!canOpenMacApp()) {
      timerRef.current = window.setTimeout(() => setState("needs-install"), 0)
      return
    }
    settledRef.current = false

    const deepLink = macwallWallpaperDeepLink(wallpaperId)

    const settle = () => {
      if (settledRef.current) return
      settledRef.current = true
      if (timerRef.current != null) {
        window.clearTimeout(timerRef.current)
        timerRef.current = null
      }
      document.removeEventListener("visibilitychange", onVisibilityChange)
      window.removeEventListener("blur", onWindowBlur)
    }

    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        // MacWall took focus: leave the timer dead, stay on this page.
        settle()
      }
    }
    const onWindowBlur = () => settle()

    document.addEventListener("visibilitychange", onVisibilityChange)
    window.addEventListener("blur", onWindowBlur)

    // Top-level navigation: browsers don't launch apps from a hidden iframe
    // (Safari ignores it, Chrome blocks it). A custom scheme never unloads
    // this page, so the install card still shows if no app handles it.
    window.location.href = deepLink

    timerRef.current = window.setTimeout(() => {
      document.removeEventListener("visibilitychange", onVisibilityChange)
      window.removeEventListener("blur", onWindowBlur)
      if (!settledRef.current && document.visibilityState === "visible") {
        settledRef.current = true
        setState("needs-install")
      }
    }, APP_OPEN_WAIT_MS)
  }, [wallpaperId])

  const handleRetry = useCallback(() => {
    setState("opening")
    // Let the state commit before firing so the spinner shows.
    window.setTimeout(() => fireDeepLink(), 0)
  }, [fireDeepLink])

  useEffect(() => {
    if (!wallpaperId) {
      router.replace("/wallpapers")
      return
    }
    fireDeepLink()
    return () => {
      if (timerRef.current != null) window.clearTimeout(timerRef.current)
    }
  }, [router, wallpaperId, fireDeepLink])

  if (!wallpaperId) return null

  if (state === "opening") return <OpenFallback name={wallpaperName} />

  return (
    <StatusPage
      live
      mark={<AppMark />}
      title={`Get MacWall to set ${wallpaperName}`}
      actions={
        <>
          <DownloadLink variant="primary" />
          <button
            type="button"
            onClick={handleRetry}
            className={cn(
              actionVariants({ variant: "secondary", size: "lg" }),
              platformHideClass("mac")
            )}
          >
            Try again
          </button>
        </>
      }
    >
      <p className={platformHideClass("not-mac")}>
        {wallpaperName === "this wallpaper" ? "This" : wallpaperName} plays on a
        Mac. Send yourself the link, install MacWall there, then open this page
        on it.
      </p>
      <p className={platformHideClass("mac")}>
        The app isn&rsquo;t installed on this Mac yet. Download it, then come
        back and open this wallpaper.
      </p>
    </StatusPage>
  )
}
