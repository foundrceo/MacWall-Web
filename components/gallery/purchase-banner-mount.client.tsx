"use client"

import dynamic from "next/dynamic"
import { Suspense } from "react"

const WallpaperPurchaseBanner = dynamic(
  () =>
    import("./purchase-banner.client").then((m) => m.WallpaperPurchaseBanner),
  { ssr: false }
)

/**
 * Client boundary for the wallpaper purchase banner (dwell / detail-view
 * trigger, then download or checkout). Mounted once by the product layout
 * (app/(product)/layout.tsx); it only shows on /wallpapers and /wallpaper
 * routes, and its dwell timer keeps running across catalog and detail
 * navigations, as it did in the legacy marketing layout.
 */
export function WallpaperPurchaseBannerMount() {
  return (
    <Suspense fallback={null}>
      <WallpaperPurchaseBanner />
    </Suspense>
  )
}
