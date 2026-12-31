"use client"

import { usePathname } from "next/navigation"
import Script from "next/script"
import { useEffect, useSyncExternalStore } from "react"

import {
  CRISPSTATS_DOMAINS,
  CRISPSTATS_EXCLUDE,
  CRISPSTATS_PROXY_BASE,
  CRISPSTATS_SCRIPT_PATH,
  CRISPSTATS_SITE_KEY,
  forgetCrispstatsVid,
} from "@/lib/analytics/crispstats"
import { adPixelState } from "@/lib/consent/consent-client"

/**
 * d.js counts in-site navigation by wrapping `history.pushState`, but the
 * vinext router calls the `pushState` it saved at startup (the same problem
 * as Ahrefs, see ahrefs-web-analytics.tsx), so the wrapper may never run.
 * The script also re-checks the URL on `hashchange`, and only sends a
 * pageview when the URL really changed, so a nudge on every route change
 * counts it exactly once whichever path wins.
 */
function nudgeCrispstats() {
  try {
    if (!window.crispstats?.v) return // Not loaded yet: it reads the URL on load.
    window.dispatchEvent(new HashChangeEvent("hashchange"))
  } catch {
    // Analytics must never break the page.
  }
}

function RouteChangeNudge() {
  const pathname = usePathname()

  useEffect(() => {
    nudgeCrispstats()
    // Some routers update the URL after the effect runs; check once more.
    const timer = window.setTimeout(nudgeCrispstats, 150)
    return () => window.clearTimeout(timer)
  }, [pathname])

  return null
}

let persistDecision: boolean | null = null

/**
 * May the script keep a visitor id on this device? Decided once per page load,
 * because d.js reads `data-persist` only as it starts: a yes given later counts
 * from the next page load, and turning cookies off reloads the page
 * (components/consent/ad-consent.tsx).
 */
function mayPersist(): boolean {
  if (persistDecision === null) {
    persistDecision = adPixelState() === "allowed"
    // Left from before consent was taken back elsewhere, or GPC was turned on.
    if (!persistDecision) forgetCrispstatsVid()
  }
  return persistDecision
}

const never = () => () => {}

/**
 * CrispStats on every page: pageviews, SPA navigation, time on page,
 * outbound links, file downloads, web vitals, JS errors and 404s.
 * Without consent it is cookieless and stores nothing on the device, so the
 * tag itself needs no gate. With consent it also carries `data-persist`: a
 * random id in local storage, so someone who buys days later is the same
 * visitor. It ignores localhost and any host but macwall.app.
 *
 * `data-hash` is deliberately off: this site doesn't route by fragment, and
 * fragments carry Supabase auth tokens and in-page anchors.
 */
export function CrispStatsAnalytics() {
  // Null while the server renders: consent is known only in the browser.
  const persist = useSyncExternalStore(never, mayPersist, () => null)
  if (persist === null) return null
  return (
    <>
      {/* No id="crispstats": browsers expose ids as globals, so
          window.crispstats would be this element. */}
      <Script
        src={CRISPSTATS_SCRIPT_PATH}
        strategy="afterInteractive"
        data-site={CRISPSTATS_SITE_KEY}
        data-api={CRISPSTATS_PROXY_BASE}
        data-domains={CRISPSTATS_DOMAINS}
        data-exclude={CRISPSTATS_EXCLUDE}
        data-outbound=""
        data-downloads=""
        data-vitals=""
        data-errors=""
        data-404=""
        {...(persist ? { "data-persist": "" } : {})}
      />
      <RouteChangeNudge />
    </>
  )
}
