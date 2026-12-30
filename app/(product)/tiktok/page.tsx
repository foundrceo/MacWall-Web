import type { Metadata } from "next"

import { ProductNav } from "@/components/site/product-nav"
import { Ribbon } from "@/components/site/ribbon"
import { macwall, macwallLockScreenMacOSVersion } from "@/lib/macwall-site"
import { formatPriceCents, proPriceFor } from "@/lib/pricing/sale-aware-price"
import {
  canonicalSitePath,
  openGraphImageAbsoluteUrl,
  openGraphImageSize,
} from "@/lib/site-url"

import { Hero } from "../_components/home/hero"
import { LandingSections } from "../_components/home/landing-sections"

/** Sale-aware: the sale-boundary cron re-renders every page when a price changes. */
export function generateMetadata(): Metadata {
  const price = formatPriceCents(proPriceFor("default").currentCents)
  const PAGE_DESCRIPTION = `Live wallpapers for Mac. 4K on the desktop, Lock Screen on ${macwallLockScreenMacOSVersion}. ${macwall.name} Pro is ${price} once.`
  return {
    title: "Live wallpapers for Mac",
    description: PAGE_DESCRIPTION,
    alternates: { canonical: canonicalSitePath("/tiktok") },
    robots: { index: false, follow: false },
    openGraph: {
      title: `${macwall.name} for ${price}, paid once`,
      description: PAGE_DESCRIPTION,
      url: canonicalSitePath("/tiktok"),
      siteName: macwall.name,
      type: "website",
      images: [
        {
          url: openGraphImageAbsoluteUrl(),
          width: openGraphImageSize.width,
          height: openGraphImageSize.height,
          alt: macwall.fullTagline,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${macwall.name} for ${price}, paid once`,
      description: PAGE_DESCRIPTION,
      images: [openGraphImageAbsoluteUrl()],
    },
  }
}

/**
 * Paid-traffic landing (noindex): the home landing page, word for word below
 * the hero, with the hero's text matched to the TikTok ad (owner,
 * 2026-12-13: "use same ... change the text as per /tiktok page"). The
 * eyebrow ties back to the clip; the buttons keep the `tiktok_landing`
 * analytics location the page has always used.
 */
/** The ribbon follows the released version: hourly, and at once by the
 * site-release cron when a new one ships. */
export const revalidate = 3600

export default function TikTokLandingPage() {
  return (
    <>
      <Ribbon tone="dark" />
      <ProductNav />
      <Hero
        eyebrow="The clip you watched is the wallpaper"
        lead="Live wallpapers"
        restBefore="for"
        tryLocation="tiktok_landing"
        buyLocation="tiktok_landing"
        checkoutLocation="tiktok_landing"
      />
      <LandingSections />
    </>
  )
}
