import { AffonsoPixel } from "@/components/analytics/affonso-pixel"
import {
  OpenAiPixel,
  resolveOpenAiPixelId,
} from "@/components/analytics/openai-pixel"
import { AhrefsWebAnalytics } from "@/components/analytics/ahrefs-web-analytics"
import {
  MarketingOnlyScripts,
  PublicUrlOnly,
} from "@/components/analytics/marketing-only-scripts"
import { OptionalBoundary } from "@/components/analytics/optional-boundary.client"
import { PageViewTracker } from "@/components/analytics/page-view-tracker"
import { CheckoutRetargetingTracker } from "@/components/analytics/checkout-retargeting-tracker"
import {
  resolveMetaPixelId,
  MetaPixel,
} from "@/components/analytics/meta-pixel"
import {
  resolveTikTokPixelId,
  TikTokPixel,
} from "@/components/analytics/tiktok-pixel"
import {
  resolveXAdsPixelId,
  XAdsPixel,
} from "@/components/analytics/x-ads-pixel"
import {
  AdPixelsGate,
  CookieConsentBanner,
} from "@/components/consent/ad-consent"
import { VisitorPlatformScript } from "@/components/platform/visitor-platform-script"
import { PricingStateScript } from "@/components/pricing/pricing-state-script"
import { JsonLd } from "@/components/seo/json-ld"
import { macwallSchemaGraph } from "@/lib/macwall-json-ld"
import { macwall, macwallFavicons, macwallCatalog } from "@/lib/macwall-site"
import { SALE_TIME_ZONE_SCRIPT } from "@/lib/sale-time-zone-script"
import {
  canonicalSiteOrigin,
  feedAlternateTypes,
  metadataBaseUrl,
  openGraphImageAbsoluteUrl,
  openGraphImageSize,
} from "@/lib/site-url"
import type { Metadata, Viewport } from "next"
import { interVariable } from "@/app/fonts"
import { PostHogAnalytics } from "@/components/analytics/posthog-analytics"
import { GoogleAnalytics } from "@/components/analytics/google-analytics"
import { CrispStatsAnalytics } from "@/components/analytics/crispstats-analytics"
import "./globals.css"
import { cn } from "@/lib/utils"

const SITE_DESCRIPTION_FALLBACK = `${macwall.tagline} Native Mac app with a catalog of ${macwallCatalog.liveCountLabel} live wallpaper entries (most labeled 4K), your own videos, every display, and Lock Screen on macOS 26. Free to try, then one payment. macOS 15+.`

const SITE_TITLE_DEFAULT = macwall.fullTagline

/** Google Search Console / Bing verification tokens (set in env to claim the entity). */
const googleSiteVerification =
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() || undefined
const bingSiteVerification =
  process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION?.trim() || undefined

const gaMeasurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim()
const gaId =
  gaMeasurementId && /^G-[A-Z0-9]+$/i.test(gaMeasurementId)
    ? gaMeasurementId
    : undefined

/** Ahrefs Web Analytics key from env only (no baked-in production fallback). */
function resolveAhrefsWebAnalyticsKey(): string | undefined {
  const trimmed = process.env.NEXT_PUBLIC_AHREFS_WEB_ANALYTICS_KEY?.trim()
  return trimmed && trimmed.length > 0 ? trimmed : undefined
}

const ahrefsWebAnalyticsKey =
  process.env.NODE_ENV === "production"
    ? resolveAhrefsWebAnalyticsKey()
    : undefined
const metaPixelId = resolveMetaPixelId()
const tiktokPixelId = resolveTikTokPixelId()
const xAdsPixelId = resolveXAdsPixelId()
const openAiPixelId = resolveOpenAiPixelId()

export const metadata: Metadata = {
  title: {
    default: SITE_TITLE_DEFAULT,
    template: `%s | ${macwall.name}`,
  },
  description: SITE_DESCRIPTION_FALLBACK,
  applicationName: macwall.name,
  metadataBase: metadataBaseUrl(),
  alternates: {
    types: feedAlternateTypes(),
  },
  // /favicon.ico comes from app/favicon.ico (48x48, linked by the framework);
  // these add the PNG sizes and the Apple touch icon.
  icons: {
    icon: [
      {
        url: macwallFavicons.icon16,
        sizes: "16x16",
        type: "image/png",
      },
      {
        url: macwallFavicons.icon32,
        sizes: "32x32",
        type: "image/png",
      },
      {
        url: macwallFavicons.android192,
        sizes: "192x192",
        type: "image/png",
      },
      {
        url: macwallFavicons.android512,
        sizes: "512x512",
        type: "image/png",
      },
    ],
    apple: [
      {
        url: macwallFavicons.appleTouch,
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: macwall.name,
    title: SITE_TITLE_DEFAULT,
    description: SITE_DESCRIPTION_FALLBACK,
    url: "/",
    images: [
      {
        url: openGraphImageAbsoluteUrl(),
        width: openGraphImageSize.width,
        height: openGraphImageSize.height,
        alt: SITE_TITLE_DEFAULT,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE_DEFAULT,
    description: SITE_DESCRIPTION_FALLBACK,
    images: [openGraphImageAbsoluteUrl()],
  },
  ...(googleSiteVerification || bingSiteVerification
    ? {
        verification: {
          ...(googleSiteVerification ? { google: googleSiteVerification } : {}),
          ...(bingSiteVerification
            ? { other: { "msvalidate.01": bingSiteVerification } }
            : {}),
        },
      }
    : {}),
  // Preview limits on the generic robots meta too: Bing (and Copilot answers)
  // read that one, not the googlebot meta.
  robots: {
    index: true,
    follow: true,
    "max-image-preview": "large",
    "max-video-preview": -1,
    "max-snippet": -1,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-video-preview": -1,
      "max-snippet": -1,
    },
  },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // The site is light in every color scheme; this matches the global nav.
  themeColor: "#ffffff",
  colorScheme: "light",
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const jsonLd = macwallSchemaGraph(canonicalSiteOrigin())

  return (
    <html
      lang="en"
      // Inter backs up the Mac system face (font-system) off Apple devices.
      className={cn(
        "h-full antialiased [color-scheme:light]",
        interVariable.variable
      )}
      // The platform script below tags <html> before hydration.
      suppressHydrationWarning
    >
      <head>
        <link
          rel="describedby"
          href="/llms.txt"
          type="text/markdown"
          title={`${macwall.name} AI-readable site index`}
        />
      </head>
      {/* Avoid hydration warnings when extensions inject attributes on <body> */}
      <body
        className="w-full bg-paper font-system text-ink-strong antialiased"
        suppressHydrationWarning
      >
        <VisitorPlatformScript />
        <PricingStateScript />
        <script
          dangerouslySetInnerHTML={{ __html: SALE_TIME_ZONE_SCRIPT }}
        />
        <a
          href="#main-content"
          className="sr-only font-system focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:bg-paper focus:px-4 focus:py-2 focus:text-[14px] focus:font-semibold focus:tracking-[-0.016em] focus:text-ink-strong focus:shadow-[0_4px_16px_rgb(0_0_0/0.16)] focus:outline-2 focus:outline-offset-2 focus:outline-action"
        >
          Skip to content
        </a>
        <JsonLd payload={jsonLd} />
        {children}
        <MarketingOnlyScripts>
          {/* Ad and analytics pixels wait for consent in the EEA/UK/CH
              and stay off for Global Privacy Control browsers. */}
          <OptionalBoundary>
            <AdPixelsGate>
              {/* Pixels send the full URL, so they skip pages that carry a
                  license key, email or token in it. */}
              <PublicUrlOnly>
                <AffonsoPixel />
                {metaPixelId ? <MetaPixel pixelId={metaPixelId} /> : null}
                {tiktokPixelId ? <TikTokPixel pixelId={tiktokPixelId} /> : null}
                {xAdsPixelId ? <XAdsPixel pixelId={xAdsPixelId} /> : null}
                {openAiPixelId ? <OpenAiPixel pixelId={openAiPixelId} /> : null}
                {gaId ? <GoogleAnalytics gaId={gaId} /> : null}
              </PublicUrlOnly>
            </AdPixelsGate>
          </OptionalBoundary>
          <OptionalBoundary>
            <CookieConsentBanner />
          </OptionalBoundary>
          <OptionalBoundary>
            <PageViewTracker />
            <CheckoutRetargetingTracker />
          </OptionalBoundary>
          {ahrefsWebAnalyticsKey ? (
            <OptionalBoundary>
              <AhrefsWebAnalytics dataKey={ahrefsWebAnalyticsKey} />
            </OptionalBoundary>
          ) : null}
        </MarketingOnlyScripts>
        {/* Also records Core Web Vitals. */}
        <OptionalBoundary>
          <PostHogAnalytics />
        </OptionalBoundary>
        {/* Cookieless, so outside the consent gate; skips private paths itself. */}
        <OptionalBoundary>
          <CrispStatsAnalytics />
        </OptionalBoundary>
      </body>
    </html>
  )
}
