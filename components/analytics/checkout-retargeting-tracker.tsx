"use client"

import { useEffect } from "react"

import {
  ABANDONED_AFTER_MS,
  fireCheckoutAbandonmentRetargeting,
} from "@/lib/analytics/retargeting"

/**
 * Retarget users who came back from Stripe without paying: on the site for
 * 30 seconds after opening checkout. Leaving the page says nothing, because
 * the redirect to Stripe leaves it too, for buyers as well.
 */
export function CheckoutRetargetingTracker() {
  useEffect(() => {
    let idleTimer: number | undefined

    const scheduleAbandonmentCheck = () => {
      window.clearTimeout(idleTimer)
      idleTimer = window.setTimeout(() => {
        fireCheckoutAbandonmentRetargeting()
      }, ABANDONED_AFTER_MS)
    }

    // Back from Stripe can restore this page as it was, without a new mount.
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) scheduleAbandonmentCheck()
    }
    // A check that ran while another tab was in front counted nothing, so
    // start again when the visitor returns to this one.
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") scheduleAbandonmentCheck()
    }

    scheduleAbandonmentCheck()
    window.addEventListener("pageshow", onPageShow)
    document.addEventListener("visibilitychange", onVisibilityChange)

    return () => {
      window.clearTimeout(idleTimer)
      window.removeEventListener("pageshow", onPageShow)
      document.removeEventListener("visibilitychange", onVisibilityChange)
    }
  }, [])

  return null
}
