"use client"

import { readMarketingAttribution } from "@/lib/analytics/marketing-attribution"

/**
 * Where a visit came from and what it is on, added to every site event so the
 * website's part of the funnel (visit, download click, checkout start) can be
 * split by source, device and country. Coarse on purpose: a channel and one of
 * three device kinds, no new id and nothing stored.
 *
 * The site can't see an install, a trial, a purchase in the app or a refund,
 * so nothing here stands for those.
 */

/** From `data-platform` (visitor-platform-script.tsx). */
export type VisitDevice = "mac" | "desktop_other" | "mobile" | "unknown"

export function visitDevice(): VisitDevice {
  const platform = document.documentElement.getAttribute("data-platform")
  if (platform === "mac" || platform === "mobile") return platform
  return platform === "desktop-other" ? "desktop_other" : "unknown"
}

const CHANNELS: readonly [string, RegExp][] = [
  ["google", /(^|\.)google\.[a-z.]+$/],
  ["bing", /(^|\.)bing\.com$/],
  ["duckduckgo", /(^|\.)duckduckgo\.com$/],
  ["instagram", /(^|\.)instagram\.com$/],
  ["facebook", /(^|\.)(facebook|fb)\.com$/],
  ["tiktok", /(^|\.)tiktok\.com$/],
  ["youtube", /(^|\.)(youtube\.com|youtu\.be)$/],
  ["reddit", /(^|\.)reddit\.com$/],
  ["x", /(^|\.)(x|twitter)\.com$|^t\.co$/],
  ["discord", /(^|\.)(discord|discordapp)\.com$/],
  ["chatgpt", /(^|\.)(chatgpt|openai)\.com$/],
  ["perplexity", /(^|\.)perplexity\.ai$/],
]

/** Campaign tag first, then ad click ids, then the referring site's channel. */
export function visitSource(
  attribution: { utm_source?: string; ttclid?: string; gclid?: string },
  referrer: string,
  ownHost: string
): string {
  const tagged = attribution.utm_source
    ?.trim()
    .toLowerCase()
    .replace(/[^a-z0-9_.-]/g, "_")
    .slice(0, 40)
  if (tagged) return tagged
  if (attribution.ttclid) return "tiktok"
  if (attribution.gclid) return "google_ads"
  if (!referrer) return "direct"
  try {
    const host = new URL(referrer).hostname.toLowerCase()
    if (host === ownHost || host.endsWith("macwall.app")) return "internal"
    return CHANNELS.find(([, pattern]) => pattern.test(host))?.[0] ?? "other_site"
  } catch {
    return "direct"
  }
}

export function visitContext(): {
  device: VisitDevice
  visit_source: string
} {
  return {
    device: visitDevice(),
    visit_source: visitSource(
      readMarketingAttribution(),
      document.referrer,
      window.location.hostname
    ),
  }
}
