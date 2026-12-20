import type { ReactNode } from "react"

import { MarketingPricingProvider } from "@/components/pricing/pricing-context.client"
import { WallpaperPurchaseBannerMount } from "@/components/gallery/purchase-banner-mount.client"
import { ClosingCta } from "@/components/site/closing-cta"
import { GlobalNav } from "@/components/site/global-nav"
import { InstallGuide } from "@/components/site/install-guide.client"
import { SendOnArrival } from "@/components/site/send-on-arrival.client"
import { SiteFooter } from "@/components/site/site-footer"
import { getR2PublicBaseUrl } from "@/lib/env/catalog-storage"

/**
 * Product pages (the rebuilt site): light, Apple-style chrome. Pages here
 * compose sections from components/product and their own _components; the
 * layout owns the global nav, the footer and the shared providers.
 */
export default function ProductLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <MarketingPricingProvider>
      <div className="min-h-svh bg-paper font-system text-ink-strong antialiased [color-scheme:light]">
        <link rel="preconnect" href={getR2PublicBaseUrl()} />
        <GlobalNav />
        {/* The skip link to #main-content is the root layout's. */}
        <main id="main-content">
          {children}
          <ClosingCta />
        </main>
        <SiteFooter />
        {/* Opens when /download/latest sent a phone or PC back here. */}
        <SendOnArrival />
        {/* Opens when a Mac visitor starts the installer download. */}
        <InstallGuide />
        {/* Path-gated to /wallpapers and /wallpaper pages; mounted once here
            so its dwell timer carries across catalog and detail navigations. */}
        <WallpaperPurchaseBannerMount />
      </div>
    </MarketingPricingProvider>
  )
}
