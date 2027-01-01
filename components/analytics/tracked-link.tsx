"use client"

import Link from "next/link"
import {
  useEffect,
  type MouseEvent,
  type ReactNode,
  type TouchEvent,
} from "react"

import {
  trackSiteEventClient,
  trackSiteOutcome,
  withAnalyticsSessionHref,
} from "@/lib/analytics/client"
import type {
  SiteAnalyticsEventName,
  SiteAnalyticsMetadata,
} from "@/lib/analytics/events"
import { useMarketingPricing } from "@/components/pricing/pricing-context.client"
import { checkoutValueUsd } from "@/lib/analytics/checkout-value"
import { withMarketingAttribution } from "@/lib/analytics/marketing-attribution"
import { announceDownloadStarted } from "@/lib/install-guide-event"
import { trackMetaInitiateCheckout } from "@/lib/analytics/meta-client"
import { markCheckoutStartedInSession } from "@/lib/analytics/retargeting"
import { trackOpenAiCheckoutStarted } from "@/lib/analytics/openai-client"
import { trackTikTokInitiateCheckoutWithIdentify } from "@/lib/analytics/tiktok-client"
import {
  parseCheckoutHrefParams,
  preconnectStripeCheckout,
  prefetchCheckoutSession,
  waitForPrefetchedCheckoutUrl,
} from "@/lib/checkout/prefetch-checkout"
import { pricingPathWithCheckoutError } from "@/lib/checkout/checkout-session-client"

type TrackedLinkProps = {
  href: string
  children: ReactNode
  className?: string
  eventName: SiteAnalyticsEventName
  metadata?: SiteAnalyticsMetadata
  external?: boolean
  ariaLabel?: string
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void
}

function isCheckoutApiHref(href: string): boolean {
  return href.includes("/api/checkout/")
}

/** Press feedback while the Stripe URL resolves (`aria-busy` set on click). */
const CHECKOUT_BUSY_CLASS =
  "aria-busy:cursor-progress motion-safe:aria-busy:animate-checkout-busy"

export function TrackedLink({
  href,
  children,
  className,
  eventName,
  metadata,
  external,
  ariaLabel,
  onClick,
}: TrackedLinkProps) {
  const pricing = useMarketingPricing()
  const isDownloadClick = eventName === "download_click"
  const isCheckoutClick = isCheckoutApiHref(href)
  const checkoutParams = isCheckoutClick ? parseCheckoutHrefParams(href) : null
  const checkoutOffer = checkoutParams?.offer ?? null
  const isExternalHref =
    external ||
    href.startsWith("http") ||
    href.startsWith("mailto:") ||
    isCheckoutClick

  const resolvedHref =
    eventName === "pricing_click" ? withMarketingAttribution(href) : href
  const linkClassName = isCheckoutClick
    ? [className, CHECKOUT_BUSY_CLASS].filter(Boolean).join(" ")
    : className

  const trackNavigation = () => {
    trackSiteEventClient(eventName, metadata)

    if (
      eventName === "pricing_click" &&
      (isCheckoutClick || href.startsWith("http"))
    ) {
      markCheckoutStartedInSession()
      trackSiteEventClient("checkout_started", metadata)
      trackMetaInitiateCheckout(checkoutValueUsd(checkoutParams, pricing))
      trackOpenAiCheckoutStarted()
      void trackTikTokInitiateCheckoutWithIdentify()
    }
  }

  const prepareDownloadHref = (
    event: MouseEvent<HTMLAnchorElement> | TouchEvent<HTMLAnchorElement>
  ) => {
    if (!isDownloadClick) return
    event.currentTarget.href = withAnalyticsSessionHref(href)
  }

  // Back from Stripe restores this page from bfcache mid-"busy"; reset it.
  useEffect(() => {
    if (!isCheckoutClick) return
    const onPageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return
      document
        .querySelectorAll('a[aria-busy="true"][href*="/api/checkout/"]')
        .forEach((anchor) => anchor.removeAttribute("aria-busy"))
    }
    window.addEventListener("pageshow", onPageShow)
    return () => window.removeEventListener("pageshow", onPageShow)
  }, [isCheckoutClick])

  // The second press of a double-click: the first one is already on its way.
  const isRepeatPress = (event: MouseEvent<HTMLAnchorElement>) =>
    event.detail > 1 &&
    event.currentTarget.getAttribute("aria-busy") === "true"

  // Sessions are created only once a visitor presses the button, never on
  // hover, focus or scroll, so unpaid sessions track real buying intent.
  const warmCheckout = () => {
    if (!checkoutParams) return
    preconnectStripeCheckout()
    void prefetchCheckoutSession(checkoutParams.offer, {
      email: checkoutParams.email,
      visitorId: checkoutParams.visitorId,
      promo: checkoutParams.promo,
      until: checkoutParams.until,
    })
  }

  const onNavigate = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event)
    if (event.defaultPrevented) return

    if (isCheckoutClick && checkoutOffer && checkoutParams) {
      if (isRepeatPress(event)) {
        event.preventDefault()
        return
      }
      trackNavigation()
      // POST → Stripe Checkout URL. Never GET create-session (429 → /pricing?checkout_error).
      event.preventDefault()
      const outcome = {
        offer: checkoutOffer,
        ...(metadata?.location ? { location: metadata.location } : {}),
      }
      const anchor = event.currentTarget
      anchor.setAttribute("aria-busy", "true")
      void waitForPrefetchedCheckoutUrl(checkoutOffer, {
        email: checkoutParams.email,
        visitorId: checkoutParams.visitorId,
        promo: checkoutParams.promo,
        until: checkoutParams.until,
      })
        .then((result) => {
          if (result.ok && result.url.startsWith("https://")) {
            trackSiteOutcome("checkout_opened", outcome)
            window.location.assign(result.url)
            return
          }
          anchor.removeAttribute("aria-busy")
          trackSiteOutcome("checkout_failed", outcome)
          const error = result.ok
            ? "Stripe did not return a checkout URL."
            : result.error
          window.location.assign(pricingPathWithCheckoutError(error))
        })
        .catch(() => {
          anchor.removeAttribute("aria-busy")
          trackSiteOutcome("checkout_failed", outcome)
          window.location.assign(pricingPathWithCheckoutError(""))
        })
      return
    }

    trackNavigation()

    if (!isDownloadClick) return

    const nextHref = withAnalyticsSessionHref(href)
    event.currentTarget.href = nextHref

    const plainClick =
      event.button === 0 &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.shiftKey &&
      !event.altKey
    // The DMG downloads without leaving the page; show how to install it.
    if (plainClick && !isExternalHref) announceDownloadStarted()

    if (isExternalHref || nextHref === href || !plainClick) return

    event.preventDefault()
    window.location.assign(nextHref)
  }

  const trackProps = {
    // Mousedown gives the session a short head start over the click. A right
    // button or a control-click opens the context menu instead of buying.
    onMouseDown: (event: MouseEvent<HTMLAnchorElement>) => {
      prepareDownloadHref(event)
      if (event.button === 0 && !event.ctrlKey && !isRepeatPress(event)) {
        warmCheckout()
      }
    },
    // A touch can be the start of a scroll, so it only prepares downloads.
    onTouchStart: (event: TouchEvent<HTMLAnchorElement>) => {
      prepareDownloadHref(event)
    },
    onClick: onNavigate,
    // auxclick also fires for the right button; only the middle one follows a link.
    onAuxClick: (event: MouseEvent<HTMLAnchorElement>) => {
      if (event.button === 1) onNavigate(event)
    },
  }

  if (isExternalHref || isDownloadClick) {
    return (
      <a
        href={resolvedHref}
        className={linkClassName}
        {...trackProps}
        target={resolvedHref.startsWith("http") ? "_blank" : undefined}
        rel={
          resolvedHref.startsWith("http")
            ? "noopener noreferrer"
            : isCheckoutClick
              ? "nofollow"
              : undefined
        }
        aria-label={ariaLabel}
      >
        {children}
      </a>
    )
  }

  return (
    <Link
      href={resolvedHref}
      className={linkClassName}
      {...trackProps}
      aria-label={ariaLabel}
    >
      {children}
    </Link>
  )
}
