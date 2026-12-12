import type { Metadata } from "next"
import { Suspense } from "react"

import { macwall, macwallOpenWallpaperPath } from "@/lib/macwall-site"
import { canonicalSitePath } from "@/lib/site-url"

import { OpenFallback, OpenWallpaperRedirect } from "./_components/open.client"

export const metadata: Metadata = {
  title: `Open in ${macwall.name}`,
  description: `Open a live wallpaper in the ${macwall.name} Mac app.`,
  alternates: { canonical: canonicalSitePath(macwallOpenWallpaperPath) },
  robots: { index: false, follow: false },
}

export default function OpenWallpaperPage() {
  return (
    <Suspense fallback={<OpenFallback />}>
      <OpenWallpaperRedirect />
    </Suspense>
  )
}
