import { JsonLd } from "@/components/seo/json-ld"
import { MARKETING_HERO_VIDEO_MP4_PATH } from "@/lib/marketing-assets-urls"
import { macwallMarketingCopy } from "@/lib/macwall-marketing-copy"
import { macwall, macwallCatalog, macwallSocialProof } from "@/lib/macwall-site"
import { macwallHomeFaq, macwallPricingCopy } from "@/lib/macwall-pricing-copy"
import {
  faqPageJsonLd,
  jsonLdGraph,
  videoObjectJsonLd,
  webPageJsonLd,
} from "@/lib/seo/json-ld-helpers"
import { brandedTitle, OPEN_GRAPH_LOCALE } from "@/lib/seo/create-page-metadata"
import { ogImageForPath } from "@/lib/seo/og-images"
import {
  canonicalSiteOrigin,
  canonicalSitePath,
  feedAlternateTypes,
  openGraphImageAbsoluteUrl,
  openGraphImageSize,
} from "@/lib/site-url"
import type { Metadata } from "next"

import { ProductNav } from "@/components/site/product-nav.client"
import { Ribbon } from "@/components/site/ribbon"

import { Explore } from "./_components/home/explore"
import { Hero } from "./_components/home/hero"
import { LandingSections } from "./_components/home/landing-sections"

const PAGE_DESCRIPTION = `Get ${macwallCatalog.liveCountLabel} live wallpapers for Mac, most in 4K, plus synced lyrics, Notch Hub and a live Lock Screen on macOS 26+. ${macwallSocialProof.downloadsLine}. Free 24-hour trial.`

/**
 * "live wallpaper app for Mac" first (the query family the home page sits
 * just off page one for), 4K kept for "4k backgrounds for mac", brand last
 * like every other page.
 */
const PAGE_TITLE = brandedTitle("Live Wallpaper App for Mac: 4K, Lock Screen")

const SHARE_IMAGE = ogImageForPath("/") ?? {
  url: openGraphImageAbsoluteUrl(),
  width: openGraphImageSize.width,
  height: openGraphImageSize.height,
  alt: macwall.fullTagline,
}

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: canonicalSitePath("/"),
    types: {
      ...feedAlternateTypes(),
      "text/markdown": canonicalSitePath("/index.md"),
    },
  },
  keywords: [
    `${macwall.name} download`,
    "best live wallpaper macOS",
    "best wallpaper app for mac",
    "animated wallpapers Mac Desktop",
    "HD motion backgrounds Mac",
    "Mac live wallpapers",
    "motion desktop background",
    "wallpaper engine alternative mac",
    "lock screen live wallpaper mac",
    "live wallpaper for mac",
    "live wallpaper mac",
    "animated wallpaper mac",
    "moving wallpaper mac",
    "video wallpaper mac",
    "mac live backgrounds",
    "live desktop backgrounds mac",
    "dynamic wallpaper mac",
  ],
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: canonicalSitePath("/"),
    siteName: macwall.name,
    locale: OPEN_GRAPH_LOCALE,
    type: "website",
    images: [SHARE_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [{ url: SHARE_IMAGE.url, alt: SHARE_IMAGE.alt }],
  },
}

/**
 * The hero film, as `hero.tsx` plays it: a 16-second seamless loop of the 4K
 * wallpaper "Autumn Train At Golden Sunset", cut from the catalog's own file
 * to the capture Mac's 3024×1964 screen and encoded at 1920×1246 on
 * 2026-12-12.
 * Keep this in step with `HERO_FILM` in hero.tsx.
 */
const HERO_VIDEO = {
  name: `${macwall.name} on a Mac: a live BMW wallpaper on the desktop`,
  description: `A screen recording of ${macwall.name} on a Mac: a live wallpaper of a lime-green BMW driving down a motorway at night plays on the desktop, under the menu bar and the Dock.`,
  contentUrl: MARKETING_HERO_VIDEO_MP4_PATH,
  poster: "/hero/hero-video-poster.jpg",
  uploadDate: "2026-10-07",
  durationSeconds: 24,
  width: 1662,
  height: 1080,
} as const

/**
 * The home FAQ's structured data. Questions also shown (and marked up) on
 * /pricing are left out, so each FAQ is marked up once; the visible FAQ
 * below still lists them.
 */
const PRICING_FAQ_QUESTIONS = new Set<string>(
  macwallPricingCopy.faq.map((item) => item.q)
)
const HOME_FAQ_STRUCTURED = macwallHomeFaq
  .filter((item) => !PRICING_FAQ_QUESTIONS.has(item.q))
  .map((item) => ({ question: item.q, answer: item.a }))

function homeJsonLd() {
  const origin = canonicalSiteOrigin()
  return jsonLdGraph(
    webPageJsonLd({
      origin,
      pathname: "/",
      name: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
      about: "#softwareapplication",
      mainEntity: "#softwareapplication",
      primaryImageOfPage: {
        "@type": "ImageObject",
        url: `${origin}${HERO_VIDEO.poster}`,
        width: HERO_VIDEO.width,
        height: HERO_VIDEO.height,
        caption: macwallMarketingCopy.interact.heroPosterAlt,
      },
      video: "#video",
    }),
    videoObjectJsonLd({
      origin,
      pathname: "/",
      name: HERO_VIDEO.name,
      description: HERO_VIDEO.description,
      thumbnailUrl: HERO_VIDEO.poster,
      uploadDate: HERO_VIDEO.uploadDate,
      contentUrl: HERO_VIDEO.contentUrl,
      duration: HERO_VIDEO.durationSeconds,
      width: HERO_VIDEO.width,
      height: HERO_VIDEO.height,
    }),
    faqPageJsonLd(HOME_FAQ_STRUCTURED)
  )
}

export default function Page() {
  return (
    <>
      <JsonLd payload={homeJsonLd()} />
      <Ribbon tone="dark" />
      <ProductNav />
      <Hero />
      <LandingSections />
      <Explore />
    </>
  )
}
