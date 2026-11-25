"use client"

/**
 * Where a checkout link (the app's Buy button, email buttons) lands when
 * checkout asks for a Turnstile check: a redirect can't show one. Runs the
 * check here, then opens Checkout with the link's own offer, promo, email
 * and visitor id, so nothing from the link is lost.
 */

import Link from "next/link"
import { Suspense, useCallback, useEffect, useRef, useState } from "react"
import { useSearchParams } from "next/navigation"

import {
  MarketingContainer,
  SectionLead,
  SectionTitle,
} from "@/components/macwall-marketing/marketing-primitives"
import { MarketingRail } from "@/components/macwall-marketing/marketing-rail"
import {
  DEFAULT_CHECKOUT_ERROR,
  parseCheckoutCreateError,
} from "@/lib/checkout/checkout-session-client"
import { solveTurnstile } from "@/lib/checkout/turnstile-client"
import { proseGhostBtn, prosePrimaryBtn } from "@/lib/marketing-prose-classes"
import { cn } from "@/lib/utils"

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

function ContinueBody() {
  const searchParams = useSearchParams()
  const query = searchParams.toString()
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(true)
  const started = useRef(false)

  const start = useCallback(async () => {
    setBusy(true)
    setError(null)
    // The link's query rides along: the route reads offer, promo, until,
    // email, visitor_id and utm_* from it.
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
        setError(await parseCheckoutCreateError(response))
        setBusy(false)
        return
      }
      const data = (await response.json()) as { url?: string }
      if (!data.url) throw new Error("no_url")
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

  return (
    <MarketingContainer>
      <div className="mx-auto max-w-[640px] py-16 text-center md:py-24">
        <SectionTitle as="h1">
          {error ? "Checkout didn't open" : "Opening checkout…"}
        </SectionTitle>
        <SectionLead className="mx-auto mt-4 max-w-[480px]">
          {error ?? "One quick check, then you're on your way to Stripe."}
        </SectionLead>
        {error ? (
          <div className="mt-10 flex flex-col items-stretch gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              disabled={busy}
              onClick={() => void start()}
              className={cn(prosePrimaryBtn, "prose-primary-btn")}
            >
              Try again
            </button>
            <Link href="/pricing" className={proseGhostBtn}>
              See pricing
            </Link>
          </div>
        ) : null}
      </div>
    </MarketingContainer>
  )
}

export default function MarketingCheckoutContinue() {
  return (
    <MarketingRail>
      <Suspense fallback={null}>
        <ContinueBody />
      </Suspense>
    </MarketingRail>
  )
}
