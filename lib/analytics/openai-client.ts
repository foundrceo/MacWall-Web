"use client"

import { adPixelState } from "@/lib/consent/consent-client"
import { LICENSE_OFFERS } from "@/lib/license/offers.shared"
import { isZeroDecimalCurrency } from "@/lib/pricing/country-currency"

/**
 * Browser events for the ChatGPT Ads pixel (`OpenAiPixel`). Only standard
 * events: `page_viewed`, `checkout_started`, `order_created`. Amounts are
 * integers in minor units, as the SDK requires.
 */
type Oaiq = (...args: unknown[]) => void

declare global {
  interface Window {
    oaiq?: Oaiq
    __mwOaiPageViewHref?: string
  }
}

type OaiqContent = {
  id: string
  name?: string
  content_type?: string
  quantity?: number
  amount?: number
  currency?: string
}

const READY_POLL_MS = 250
const READY_POLL_LIMIT = 20

/** Same rule as `AdPixelsGate`: the pixel only loads with ad consent. */
function openAiAllowed(): boolean {
  return typeof window !== "undefined" && adPixelState() === "allowed"
}

/**
 * The base snippet returns early when `window.oaiq` already exists, so events
 * must not create it first. Wait for the snippet (it runs after hydration),
 * then send; give up after ~5 seconds.
 */
function measure(
  event: string,
  data: Record<string, unknown>,
  options?: { event_id: string }
): void {
  if (!openAiAllowed()) return
  let polls = 0
  const send = () => {
    const oaiq = window.oaiq
    if (typeof oaiq === "function") {
      if (options) oaiq("measure", event, data, options)
      else oaiq("measure", event, data)
      return
    }
    if (polls < READY_POLL_LIMIT) {
      polls += 1
      window.setTimeout(send, READY_POLL_MS)
    }
  }
  send()
}

function toMinorUnits(value: number, currency: string): number {
  return isZeroDecimalCurrency(currency)
    ? Math.round(value)
    : Math.round(value * 100)
}

function macwallProContent(amount: number, currency: string): OaiqContent {
  return {
    id: "macwall-pro",
    name: "MacWall Pro",
    content_type: "product",
    quantity: 1,
    amount,
    currency,
  }
}

export function trackOpenAiPageView(): void {
  // The base snippet has not run yet: it sends page_viewed for this URL itself.
  if (!window.__mwOaiPageViewHref) return
  // The pixel just loaded on this URL and already sent its page_viewed.
  if (window.__mwOaiPageViewHref === window.location.href) return
  window.__mwOaiPageViewHref = window.location.href
  measure("page_viewed", {
    type: "contents",
    contents: [{ id: window.location.pathname, content_type: "page" }],
  })
}

/** A Buy click that leaves for Stripe Checkout. */
export function trackOpenAiCheckoutStarted(): void {
  const currency = "USD"
  const amount = LICENSE_OFFERS.permanent.usdCents
  measure("checkout_started", {
    type: "contents",
    amount,
    currency,
    contents: [macwallProContent(amount, currency)],
  })
}

/**
 * A Stripe-verified sale on /activate. The event id is the Checkout Session
 * id, so a later server copy (Conversions API) with the same id is dropped
 * as a duplicate.
 */
export function trackOpenAiPurchase(input: {
  checkoutSessionId: string
  value: number
  currency: string
}): void {
  const currency = input.currency.toUpperCase()
  const amount = toMinorUnits(input.value, currency)
  if (!Number.isFinite(amount) || amount <= 0) return
  measure(
    "order_created",
    {
      type: "contents",
      amount,
      currency,
      contents: [macwallProContent(amount, currency)],
    },
    { event_id: openAiPurchaseEventId(input.checkoutSessionId) }
  )
}

export function openAiPurchaseEventId(checkoutSessionId: string): string {
  return `${checkoutSessionId}_order_created`
}
