"use client"

import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"

import { trackSiteEventClient } from "@/lib/analytics/client"
import {
  captureMetaClickIdFromUrl,
  trackMetaPageView,
  trackMetaViewContent,
} from "@/lib/analytics/meta-client"
import {
  captureTikTokClickIdFromUrl,
  trackTikTokViewContent,
} from "@/lib/analytics/tiktok-client"
import { captureMarketingAttributionFromUrl } from "@/lib/analytics/marketing-attribution"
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
    trackSiteEventClient("page_view", { page: pathname })

    if (VIEW_CONTENT_PATHS.has(pathname)) {
      trackMetaViewContent()
      trackTikTokViewContent()
    }
  }, [pathname])

  return null
}
