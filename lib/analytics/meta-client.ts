"use client"

import { isPrivateAdPixelUrl } from "@/lib/analytics/ad-pixel-privacy"
import { adPixelState } from "@/lib/consent/consent-client"
import {
  macwallMetaPurchaseParams,
  META_CLICK_ID_COOKIE,
  META_CLICK_ID_MAX_AGE_SEC,
  type MetaTrackEvent,
} from "@/lib/analytics/meta-shared"

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void
    /** URL the pixel base code sent its own PageView for (meta-pixel.tsx). */
    __mwMetaPageViewHref?: string
  }
}

const FBCLID_STORAGE_KEY = "macwall_fbclid"
const FBC_STORAGE_KEY = "macwall_fbc"

function isMetaAvailable(): boolean {
  return typeof window !== "undefined" && typeof window.fbq === "function"
}

function metaAllowed(): boolean {
  return adPixelState() === "allowed"
}

function readCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined
  const match = document.cookie.match(
    new RegExp(`(?:^|; )${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}=([^;]*)`)
  )
  return match?.[1] ? decodeURIComponent(match[1]) : undefined
}

function readStoredFbc(): string | undefined {
  try {
    return window.sessionStorage.getItem(FBC_STORAGE_KEY)?.trim() || undefined
  } catch {
    return undefined
  }
}

/** First-party cookie so checkout can copy the click id into Stripe metadata. */
export function syncMetaClickIdCookie(): void {
  if (!metaAllowed()) return
  const fbc = readStoredFbc()
  if (!fbc || readCookie("_fbc") || readCookie(META_CLICK_ID_COOKIE) === fbc) {
    return
  }
  const secure = window.location.protocol === "https:" ? "; Secure" : ""
  document.cookie = `${META_CLICK_ID_COOKIE}=${encodeURIComponent(fbc)}; Path=/; Max-Age=${META_CLICK_ID_MAX_AGE_SEC}; SameSite=Lax${secure}`
}

function createEventId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID()
  }
  return `evt_${Date.now()}_${Math.random().toString(36).slice(2)}`
}

function trackMetaPixel(
  event: MetaTrackEvent,
  params: Record<string, unknown>,
  eventId: string
): void {
  // A pixel that already loaded stays on the page after consent is taken back.
  if (!metaAllowed() || !isMetaAvailable()) return
  // fbq sends the page URL with every event; skip pages whose URL is private.
  if (isPrivateAdPixelUrl(window.location.pathname, window.location.search)) {
    return
  }
  window.fbq!("track", event, params, { eventID: eventId })
}

/** SPA route change: the pixel's own history PageView is off (see MetaPixel). */
export function trackMetaPageView(): void {
  // The pixel just loaded on this URL and already sent its PageView. That holds
  // once: coming back to this page later is a new view.
  const loadedOn = window.__mwMetaPageViewHref
  window.__mwMetaPageViewHref = undefined
  if (loadedOn === window.location.href) return
  trackMetaPixel("PageView", {}, createEventId())
}

function trackWhenReady(
  event: MetaTrackEvent,
  params: Record<string, unknown>,
  eventId: string
): void {
  if (isMetaAvailable()) {
    trackMetaPixel(event, params, eventId)
    return
  }

  window.setTimeout(() => {
    trackMetaPixel(event, params, eventId)
  }, 1200)
}

export function trackMetaViewContent(): void {
  const eventId = createEventId()
  trackWhenReady("ViewContent", macwallMetaPurchaseParams(), eventId)
}

export function trackMetaAddToCart(): void {
  const eventId = createEventId()
  trackWhenReady("AddToCart", macwallMetaPurchaseParams(), eventId)
}

/** `value` in US dollars; null sends no price rather than a wrong one. */
export function trackMetaInitiateCheckout(value: number | null): void {
  const eventId = createEventId()
  if (value !== null) {
    const params = macwallMetaPurchaseParams({ value })
    trackWhenReady("InitiateCheckout", params, eventId)
    return
  }
  const { content_ids, content_type, content_name } =
    macwallMetaPurchaseParams()
  trackWhenReady(
    "InitiateCheckout",
    { content_ids, content_type, content_name },
    eventId
  )
}

/** Id for a Send to my Mac Lead, shared with `/api/send-to-mac`'s server copy. */
export function createMetaLeadEventId(): string {
  const uuid =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : "00000000-0000-4000-8000-000000000000".replace(/0/g, () =>
          Math.floor(Math.random() * 16).toString(16)
        )
  return `send_to_mac_${uuid}`
}

/** Browser copy of the server Lead; Meta keeps one by the shared event id. */
export function trackMetaLead(eventId: string): void {
  trackWhenReady("Lead", { content_name: "Send to my Mac" }, eventId)
}

export function trackMetaPurchase(options?: {
  value?: number
  currency?: string
  /** Shared with the Stripe webhook so Meta keeps one Purchase. */
  eventId?: string
}): void {
  // Without the Stripe-shared id Meta cannot match this to the server
  // Purchase and would count the sale twice, so skip it.
  const eventId = options?.eventId?.trim()
  if (!eventId) return
  trackWhenReady(
    "Purchase",
    macwallMetaPurchaseParams({
      value: options?.value,
      currency: options?.currency,
    }),
    eventId
  )
}

/** Persist Meta click id from ad landing URLs for later matching. */
export function captureMetaClickIdFromUrl(): void {
  if (typeof window === "undefined") return

  const fbclid = new URLSearchParams(window.location.search)
    .get("fbclid")
    ?.trim()
  if (fbclid) {
    try {
      window.sessionStorage.setItem(FBCLID_STORAGE_KEY, fbclid)
      // A second ad click in the same tab replaces the first; the same click
      // keeps the time it was first seen.
      if (!readStoredFbc()?.endsWith(`.${fbclid}`)) {
        window.sessionStorage.setItem(
          FBC_STORAGE_KEY,
          `fb.1.${Date.now()}.${fbclid}`
        )
      }
    } catch {
      // ignore storage failures
    }
  }
  syncMetaClickIdCookie()
}
