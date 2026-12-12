import { curatedChangelogReleases } from "@/lib/changelog/curated-releases"
import { CHANGELOG_FIRST_PUBLIC_VERSION } from "@/lib/changelog/page-copy"
import type { PricingRegion } from "@/lib/license/offers.shared"
import {
  macwall,
  macwallAppIconPath,
  macwallCatalog,
  macwallLockScreenMacOSVersion,
  macwallMinimumMacOSVersion,
  macwallMinimumMacOSRequirementOrLater,
} from "@/lib/macwall-site"
import {
  MACS_PER_KEY,
  maxExtraSeats,
  quoteMacSeats,
} from "@/lib/pricing/mac-seats"
import {
  saleLastDay,
  schemaPriceAmount,
} from "@/lib/pricing/sale-aware-price"
import { activeSiteSale, applySaleCents } from "@/lib/sale.shared"
import { siteEntityIds } from "@/lib/seo/json-ld-helpers"
import { openGraphImagePath } from "@/lib/site-url"

/**
 * The site's name is "MacWall", the same as og:site_name and every title
 * suffix. The alternate names separate the app from the unrelated "MACWALL"
 * retaining-wall product; a tagline is not a name, so none is listed.
 */
const MACWALL_ALTERNATE_NAMES = ["MacWall App", "macwall.app"] as const

/** MacWall's YouTube channel (@MacWallApp), which links back to macwall.app. */
const MACWALL_YOUTUBE_CHANNEL_URL =
  "https://www.youtube.com/channel/UC0AggWIjNCI-iCQC1NNHdeA"

/**
 * Stable brand profiles only. The Discord invite is left out: invites expire
 * and are not a profile of the brand.
 */
const MACWALL_SAME_AS = [
  macwall.instagramURL,
  macwall.tiktokURL,
  MACWALL_YOUTUBE_CHANNEL_URL,
] as const

/** Date of the first public release, v1.3, from the curated changelog. */
const FIRST_PUBLIC_RELEASE_ISO = curatedChangelogReleases
  .find((release) => release.version === CHANGELOG_FIRST_PUBLIC_VERSION)
  ?.date.slice(0, 10)

const INDIA = { "@type": "Country", name: "IN" } as const

/** Smallest and largest Mac counts one license is sold with: 3 and 99. */
const MIN_LICENSE_MACS = MACS_PER_KEY
const MAX_SOLD_EXTRA_MACS = maxExtraSeats(1)
const MAX_LICENSE_MACS_SOLD = MIN_LICENSE_MACS + MAX_SOLD_EXTRA_MACS

/**
 * What the app does, checked against the 4.2 app: the trial (24 hours, once
 * per Mac, no card), Live Lock Screen (macOS 26), synced lyrics and the
 * Notch Hub, which work without Pro, and imports (movie types only).
 */
const MACWALL_FEATURE_LIST = [
  `${macwallCatalog.liveCountLabel} live video wallpapers for the Mac desktop, most in 4K`,
  `Curated cloud catalog with search, filters and ${macwall.categories.length} categories`,
  `Live Lock Screen on ${macwallLockScreenMacOSVersion} or later`,
  "Synced lyrics in Music, included for everyone",
  "The Notch Hub, included for everyone",
  "Import your own MP4 and MOV videos with Pro",
  "Free 24-hour trial of Pro, once per Mac, with no card",
  "Multi-display playback: the same wallpaper on every display, or a different one on each",
  "Menu bar control to pause, resume and switch wallpapers",
  "Pauses behind full-screen apps by default; optional pause on battery and when the Mac is busy",
  `One-time Pro license for any number of Macs from ${MIN_LICENSE_MACS} to ${MAX_LICENSE_MACS_SOLD}, with free updates`,
] as const

/**
 * One AggregateOffer per pricing region for the Pro license, which is sold
 * for any number of Macs from 3 to 99 (lib/pricing/mac-seats.ts): lowPrice is
 * the 3-Mac price, highPrice the 99-Mac price, at what checkout charges at
 * `now` (a running sitewide sale applies to every Mac count). India has its
 * own USD prices; everyone else pays the default ones.
 */
function licenseAggregateOffer(
  region: PricingRegion,
  origin: string,
  sellerId: string,
  now: number
) {
  const sale = activeSiteSale(region, now)
  const charge = (extra: number) => {
    const cents = quoteMacSeats(1, extra, region).chargeCents
    return sale ? applySaleCents(cents, sale.percentOff) : cents
  }
  return {
    "@type": "AggregateOffer",
    name: `${macwall.name} Pro license, ${MIN_LICENSE_MACS} to ${MAX_LICENSE_MACS_SOLD} Macs${region === "india" ? " (India)" : ""}`,
    description: `One-time payment for a permanent MacWall Pro license on any number of Macs from ${MIN_LICENSE_MACS} to ${MAX_LICENSE_MACS_SOLD}. Each extra Mac costs less.`,
    lowPrice: schemaPriceAmount(charge(0)),
    highPrice: schemaPriceAmount(charge(MAX_SOLD_EXTRA_MACS)),
    offerCount: MAX_SOLD_EXTRA_MACS + 1,
    priceCurrency: "USD",
    ...(sale ? { priceValidUntil: saleLastDay(sale.endsAt) } : {}),
    ...(region === "india"
      ? { eligibleRegion: INDIA }
      : { ineligibleRegion: INDIA }),
    availability: "https://schema.org/OnlineOnly",
    url: `${origin}/pricing`,
    seller: { "@id": sellerId },
  }
}

/**
 * Single shared JSON-LD graph, rendered by the root layout on every page. No
 * fabricated ratings, review counts or download stats. Prices follow the sale
 * calendar at render time; /api/cron/sale-boundary revalidates the root
 * layout when a sale starts or ends, so the Offers flip with the banner.
 */
export function macwallSchemaGraph(
  canonicalOrigin: string,
  now: number = Date.now()
) {
  const origin = canonicalOrigin.replace(/\/$/, "")
  const logoUrl = `${origin}${macwallAppIconPath}`
  const ids = siteEntityIds(origin)

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ids.organization,
        name: macwall.name,
        alternateName: [...MACWALL_ALTERNATE_NAMES],
        url: origin,
        logo: {
          "@type": "ImageObject",
          "@id": ids.logo,
          url: logoUrl,
          contentUrl: logoUrl,
          width: 1024,
          height: 1024,
          caption: macwall.name,
        },
        image: { "@id": ids.logo },
        email: macwall.supportEmail,
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer support",
          email: macwall.supportEmail,
          availableLanguage: ["English"],
        },
        description: `Maker of MacWall, the native macOS app for live video wallpapers, a Live Lock Screen on ${macwallLockScreenMacOSVersion}, synced lyrics and the Notch Hub.`,
        sameAs: [...MACWALL_SAME_AS],
      },
      {
        "@type": "WebSite",
        "@id": ids.website,
        url: origin,
        name: macwall.name,
        alternateName: [...MACWALL_ALTERNATE_NAMES],
        description: `Native macOS app with ${macwallCatalog.liveCountLabel} live wallpapers, a Live Lock Screen on ${macwallLockScreenMacOSVersion}, synced lyrics, the Notch Hub and your own videos. One Pro license, paid once, covers ${MIN_LICENSE_MACS} to ${MAX_LICENSE_MACS_SOLD} Macs.`,
        publisher: { "@id": ids.organization },
        inLanguage: "en-US",
      },
      {
        "@type": "SoftwareApplication",
        "@id": ids.softwareApplication,
        name: macwall.name,
        alternateName: ["MacWall App", "MacWall Live Wallpaper"],
        identifier: macwall.bundleIdentifier,
        applicationCategory: "DesktopEnhancementApplication",
        applicationSubCategory: "Desktop Wallpaper / Live Wallpaper",
        operatingSystem: "macOS",
        softwareRequirements: macwallMinimumMacOSRequirementOrLater,
        description: `${macwall.name} is a native macOS app for Apple silicon and Intel Macs running ${macwallMinimumMacOSVersion} or later: ${macwallCatalog.liveCountLabel} live wallpapers, a Live Lock Screen on ${macwallLockScreenMacOSVersion}+, synced lyrics, the Notch Hub and your own videos, with free updates.`,
        url: origin,
        image: logoUrl,
        screenshot: `${origin}${openGraphImagePath}`,
        // The page, not /download/latest: that route counts every fetch as a
        // download, and crawlers follow schema URLs.
        downloadUrl: `${origin}/download`,
        installUrl: `${origin}/download`,
        softwareVersion: macwall.currentVersion,
        ...(FIRST_PUBLIC_RELEASE_ISO
          ? { datePublished: FIRST_PUBLIC_RELEASE_ISO }
          : {}),
        dateModified: macwall.currentVersionReleasedIso,
        releaseNotes: `${origin}/changelog`,
        softwareHelp: {
          "@type": "WebPage",
          url: `${origin}/docs`,
        },
        featureList: [...MACWALL_FEATURE_LIST],
        author: { "@id": ids.organization },
        publisher: { "@id": ids.organization },
        isPartOf: { "@id": ids.website },
        offers: [
          {
            "@type": "Offer",
            name: `${macwall.name} 24-hour free trial`,
            description:
              "Pro free for 24 hours, once per Mac, with no card: the full catalog and the Live Lock Screen. Starting it needs an internet connection. Importing your own videos needs Pro.",
            price: "0",
            priceCurrency: "USD",
            availability: "https://schema.org/OnlineOnly",
            url: `${origin}/download`,
            seller: { "@id": ids.organization },
          },
          licenseAggregateOffer("default", origin, ids.organization, now),
          licenseAggregateOffer("india", origin, ids.organization, now),
        ],
      },
    ],
  } as const
}
