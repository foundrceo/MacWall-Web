"use client"

import { useEffect, useRef } from "react"

import { trackSiteEventClient } from "@/lib/analytics/client"
import { trackMetaPurchase } from "@/lib/analytics/meta-client"
import { metaPurchaseEventId } from "@/lib/analytics/meta-shared"
import { trackOpenAiPurchase } from "@/lib/analytics/openai-client"
import { claimPurchaseTracking } from "@/lib/analytics/purchase-dedupe"
import { markPurchaseCompleteInSession } from "@/lib/analytics/retargeting"
import { trackTikTokPurchase } from "@/lib/analytics/tiktok-client"
import { adPixelState } from "@/lib/consent/consent-client"
import { LICENSE_OFFERS } from "@/lib/license/offers.shared"
import { macwall } from "@/lib/macwall-site"

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
  }
}

const fallbackPurchaseValue = LICENSE_OFFERS.permanent.usdCents / 100

function fireGoogleAdsConversion(
  value: number,
  currency: string,
  transactionId: string
) {
  const conversionId = process.env.NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_ID?.trim()
  const conversionLabel =
    process.env.NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_LABEL?.trim()

  if (!conversionId || !conversionLabel || typeof window.gtag !== "function") {
    return
  }

  window.gtag("event", "conversion", {
    send_to: `${conversionId}/${conversionLabel}`,
    value: Number.isFinite(value) ? value : undefined,
    currency,
    // Google drops a repeat conversion with the same id from any browser.
    transaction_id: transactionId,
  })
}

function fireGa4Purchase(
  value: number,
  currency: string,
  transactionId: string
) {
  if (typeof window.gtag !== "function") return

  window.gtag("event", "purchase", {
    // GA4 keeps one purchase per transaction_id.
    transaction_id: transactionId,
    currency,
    value: Number.isFinite(value) ? value : 12.99,
    items: [
      {
        item_id: "macwall-pro",
        item_name: `${macwall.name} Pro`,
        price: Number.isFinite(value) ? value : 12.99,
        quantity: 1,
      },
    ],
  })
}

/**
 * Fires GA4 / Google Ads / Meta / TikTok / ChatGPT Ads purchase events once per verified
 * checkout: only within 48 hours of payment and only the first time this
 * browser opens it (lib/analytics/purchase-dedupe.ts); GA4 and Google Ads
 * also drop repeats by transaction_id. Mounted on `/activate`.
 */
export function PurchaseConversionTracker({
  amount,
  currency,
  verified = false,
}: Readonly<{
  amount?: number
  currency?: string
  /** When true, session was server-verified paid. */
  verified?: boolean
}> = {}) {
  const fired = useRef(false)

  useEffect(() => {
    if (fired.current) return
    fired.current = true

    const params = new URLSearchParams(window.location.search)
    const sessionId = params.get("session_id")?.trim() || undefined
    const licenseKey =
      params.get("key")?.trim() || params.get("license")?.trim() || undefined
    const hasKey = Boolean(licenseKey)

    // Fire only for a Stripe-verified session. A visit with just a license
    // key (email link, bookmark, refresh) is not a new sale.
    if (!sessionId || !verified) return
    // A reopened /activate (history, tab restore) is not a new sale: count
    // each checkout once per browser. (/activate mounts this only for a sale
    // paid in the last 48 hours.) While the cookie banner is unanswered the
    // ad pixels are not loaded, so leave it unclaimed: a reload after
    // "Accept" still sends the sale to them.
    if (adPixelState() !== "ask" && !claimPurchaseTracking(sessionId)) return

    const value =
      typeof amount === "number" && Number.isFinite(amount)
        ? amount
        : Number.isFinite(fallbackPurchaseValue)
          ? fallbackPurchaseValue
          : 12.99
    const curr = (currency || "USD").toUpperCase()

    trackSiteEventClient("purchase_complete", {
      product: "macwall_pro",
      path: window.location.pathname,
      ...(sessionId ? { session_id: sessionId } : {}),
      ...(hasKey ? { has_license_key: true } : {}),
      ...(verified ? { verified: true } : {}),
      value,
      currency: curr,
    })
    markPurchaseCompleteInSession()

    // TikTok: the Stripe webhook sends the same Purchase with the same
    // event_id, so TikTok keeps one. Only verified Stripe sessions qualify.
    if (sessionId && verified) {
      trackTikTokPurchase({
        checkoutSessionId: sessionId,
        value,
        currency: curr,
      })
      // ChatGPT Ads: order_created, keyed by the Checkout Session id.
      trackOpenAiPurchase({
        checkoutSessionId: sessionId,
        value,
        currency: curr,
      })
    }

    // Meta Purchase fires here (browser pixel). A verified Stripe session
    // uses the same event id as the webhook, so Meta keeps one sale. It waits
    // for its own pixel, not for Google's tag below.
    trackMetaPurchase({
      value,
      currency: curr,
      eventId: metaPurchaseEventId(sessionId),
    })

    const run = () => {
      fireGoogleAdsConversion(value, curr, sessionId)
      fireGa4Purchase(value, curr, sessionId)
    }

    if (typeof window.gtag === "function") {
      run()
      return
    }

    const timer = window.setTimeout(run, 1200)
    return () => window.clearTimeout(timer)
  }, [amount, currency, verified])

  return null
}
