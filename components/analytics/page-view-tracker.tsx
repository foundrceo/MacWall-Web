"use client"

import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"

import { trackSiteEventClient } from "@/lib/analytics/client"
import {
  captureMetaClickIdFromUrl,
  syncMetaClickIdCookie,
  trackMetaPageView,
  trackMetaViewContent,
} from "@/lib/analytics/meta-client"
import {
  captureTikTokClickIdFromUrl,
  syncTikTokClickIdCookie,
  trackTikTokViewContent,
} from "@/lib/analytics/tiktok-client"
import { syncCrispstatsVisitConsent } from "@/lib/analytics/crispstats-visit"
import { subscribeConsent } from "@/lib/consent/consent-client"
import {
  captureMarketingAttributionFromUrl,
  readMarketingAttribution,
} from "@/lib/analytics/marketing-attribution"
import { trackOpenAiPageView } from "@/lib/analytics/openai-client"

const VIEW_CONTENT_PATHS = new Set(["/", "/pricing", "/tiktok"])

export function PageViewTracker() {
  const pathname = usePathname()
  // The pixel fires its own PageView for the page it loads on, so only later
  // in-app navigations need one from here.
  const isFirstPage = useRef(true)

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return
    if (!isFirstPage.current) {
      trackMetaPageView()
      trackOpenAiPageView()
    }
    isFirstPage.current = false
    captureMetaClickIdFromUrl()
    captureTikTokClickIdFromUrl()
    captureMarketingAttributionFromUrl()
    // A TikTok or Meta ad click that landed while consent was still undecided
    // stores its click id in session storage but can't write the cookie yet.
    // Re-sync when the visitor accepts, so checkout still sees the
    // click id in Stripe metadata and the webhook can attribute the sale.
    const unsubscribeConsent = subscribeConsent(() => {
      syncTikTokClickIdCookie()
      syncMetaClickIdCookie()
      syncCrispstatsVisitConsent()
    })
    // The stored page path drops the query string, so campaign tags from the
    // landing URL ride along here. Without them paid and organic Instagram
    // visits look the same in the site's own numbers.
    const attribution = readMarketingAttribution()
    trackSiteEventClient("page_view", {
      page: pathname,
      ...(attribution.utm_source ? { utm_source: attribution.utm_source } : {}),
      ...(attribution.utm_medium ? { utm_medium: attribution.utm_medium } : {}),
      ...(attribution.utm_campaign
        ? { utm_campaign: attribution.utm_campaign }
        : {}),
      ...(attribution.utm_content
        ? { utm_content: attribution.utm_content }
        : {}),
    })

    if (VIEW_CONTENT_PATHS.has(pathname)) {
      trackMetaViewContent()
      trackTikTokViewContent()
    }

    return unsubscribeConsent
  }, [pathname])

  return null
}
