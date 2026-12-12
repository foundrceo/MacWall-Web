import type { Metadata } from "next"

import { PurchaseTerms } from "@/components/commerce/purchase-terms"
import { WalkthroughVideo } from "@/components/commerce/walkthrough-video.client"
import { Container, Section } from "@/components/product/layout"
import { macwall, macwallLockScreenMacOSVersion } from "@/lib/macwall-site"
import { formatPriceCents, proPriceFor } from "@/lib/pricing/sale-aware-price"
import {
  canonicalSitePath,
  openGraphImageAbsoluteUrl,
  openGraphImageSize,
} from "@/lib/site-url"

import { TikTokBuy } from "./_components/buy.client"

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
 * Paid-traffic landing (noindex): finishes the ad's conversation in one
 * screen. The eyebrow ties back to the clip, then the headline, one line of
 * proof, the price with Get Pro and Download, the purchase terms, and the
 * app walkthrough film. No closing CTA: this page is the CTA.
 */
export default function TikTokLandingPage() {
  return (
    <Section
      tone="light"
      space="none"
      aria-labelledby="tiktok-title"
      className="pt-12 pb-20 md:pt-16 md:pb-28 lg:pt-20"
    >
      <Container width="page" className="text-center font-system">
        <p className="text-[17px] leading-[1.18] font-semibold tracking-[-0.022em] md:text-eyebrow">
          The clip you watched is the wallpaper
        </p>
        <h1
          id="tiktok-title"
          className="mx-auto mt-2 max-w-[14ch] text-[40px] leading-[1.1] font-semibold tracking-[0em] text-balance md:mt-3 md:text-[64px] md:leading-[1.0625] md:tracking-[-0.009em] lg:text-[80px] lg:leading-[1.05] lg:tracking-[-0.015em]"
        >
          Live wallpapers for Mac
        </h1>
        <p className="mx-auto mt-5 max-w-copy text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-soft md:mt-6 md:text-[21px] md:leading-[1.381] md:tracking-[0.011em]">
          4K loops on the desktop. Lock Screen on macOS 26. Pay once, keep it.
        </p>

        <div className="mt-10">
          <TikTokBuy />
        </div>
        <PurchaseTerms className="mx-auto mt-5 max-w-md" />
      </Container>

      <Container width="wide" className="mt-12 md:mt-16">
        <WalkthroughVideo
          endCaption={`Live wallpapers on your Mac with ${macwall.name}.`}
          label={`${macwall.name} preview`}
        />
      </Container>
    </Section>
  )
}
