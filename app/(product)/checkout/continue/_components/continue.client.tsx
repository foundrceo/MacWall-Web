"use client"

/**
 * Where a checkout link (the app's Buy button, email buttons) lands when
 * checkout asks for a Turnstile check: a redirect can't show one. Runs the
 * check here, then opens Checkout with the link's own offer, promo, email
 * and visitor id, so nothing from the link is lost.
 */

import { useSearchParams } from "next/navigation"
import { useCallback, useEffect, useRef, useState } from "react"

import { trackSiteOutcome } from "@/lib/analytics/client"
import { readCrispstatsVid } from "@/lib/analytics/crispstats"
import { StatusPage } from "@/components/commerce/status-page"
import { Spinner, StatusGlyph } from "@/components/commerce/status-marks"
import { Action, actionVariants } from "@/components/product/action"
import {
  DEFAULT_CHECKOUT_ERROR,
  parseCheckoutCreateError,
} from "@/lib/checkout/checkout-session-client"
import { solveTurnstile } from "@/lib/checkout/turnstile-client"

async function challengeSiteKey(response: Response): Promise<string | null> {
  try {
    const data = (await response.clone().json()) as {
      challenge?: string
      site_key?: string
    }
    return data.challenge === "turnstile" && data.site_key?.trim()
      ? data.site_key.trim()
      : null
  } catch {
    return null
  }
}

/** The opening state: also what the server HTML shows. */
export function ContinueOpening() {
  return (
    <StatusPage
      live
      mark={<Spinner label="Opening checkout" />}
      title="Opening checkout…"
    >
      <p>One quick check, then you&apos;re on your way to Stripe.</p>
    </StatusPage>
  )
}

export function CheckoutContinue() {
  const searchParams = useSearchParams()
  const query = searchParams.toString()
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(true)
  const started = useRef(false)

  const start = useCallback(async () => {
    setBusy(true)
    setError(null)
    // The link's query rides along: the route reads offer, promo, until,
    // email, visitor_id and utm_* from it. The sale belongs to the visit that
    // brought the download, so this page names no visitor of its own, only the
    // persistent id the route's lookup needs.
    const vid = readCrispstatsVid()
    const post = (token: string | null) =>
      fetch(`/api/checkout/create-session${query ? `?${query}` : ""}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify({
          intent: "click",
          ...(vid ? { crispstats_vid: vid } : {}),
          ...(token ? { turnstile_token: token } : {}),
        }),
      })
    try {
      let response = await post(null)
      if (response.status === 428) {
        const siteKey = await challengeSiteKey(response)
        const token = siteKey ? await solveTurnstile(siteKey) : null
        if (!token) {
          setError("Checkout needs this quick check. Try again when ready.")
          setBusy(false)
          return
        }
        response = await post(token)
      }
      if (!response.ok) {
        trackSiteOutcome("checkout_failed", { location: "checkout_continue" })
        setError(await parseCheckoutCreateError(response))
        setBusy(false)
        return
      }
      const data = (await response.json()) as { url?: string }
      if (!data.url) throw new Error("no_url")
      trackSiteOutcome("checkout_opened", { location: "checkout_continue" })
      window.location.replace(data.url)
    } catch {
      setError(DEFAULT_CHECKOUT_ERROR)
      setBusy(false)
    }
  }, [query])

  useEffect(() => {
    if (started.current) return
    started.current = true
    void start()
  }, [start])

  if (!error) return <ContinueOpening />

  return (
    <StatusPage
      live
      mark={<StatusGlyph kind="warning" />}
      title="Checkout didn't open"
      actions={
        <>
          <button
            type="button"
            disabled={busy}
            onClick={() => void start()}
            className={actionVariants({ variant: "primary", size: "lg" })}
          >
            Try again
          </button>
          <Action href="/pricing" variant="link" chevron>
            See pricing
          </Action>
        </>
      }
    >
      <p>{error}</p>
    </StatusPage>
  )
}
