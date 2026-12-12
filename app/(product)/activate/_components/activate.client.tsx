"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useEffect, useMemo, useState } from "react"

import { PurchaseConversionTracker } from "@/components/analytics/purchase-conversion-tracker"
import { TrackedDownloadButton } from "@/components/analytics/tracked-marketing-buttons"
import { StatusPage } from "@/components/commerce/status-page"
import {
  AppMark,
  Spinner,
  StatusGlyph,
  SuccessMark,
} from "@/components/commerce/status-marks"
import { Action, actionVariants } from "@/components/product/action"
import {
  macwall,
  macwallInstallerLatestPath,
  macwallLicenseActivationDeepLink,
} from "@/lib/macwall-site"

type VerifyState =
  | { status: "idle" }
  | { status: "loading" }
  | {
      status: "paid"
      licenseKey: string | null
      amountMajor: number | null
      currency: string | null
      /** False when this sale was paid over 48 hours ago (verify-session). */
      recentPurchase: boolean
    }
  | { status: "unpaid" }
  /** Checkout finished, the money hasn't settled yet (crypto, bank debit). */
  | { status: "processing" }
  | { status: "error" }

/** How often, and for how long, /activate re-checks a settling payment. */
const PROCESSING_POLL_MS = 10_000
const PROCESSING_POLL_LIMIT = 30

function SupportLine({ lead }: { lead: string }) {
  return (
    <p>
      {lead} Email{" "}
      <a href={`mailto:${macwall.supportEmail}`}>{macwall.supportEmail}</a>
    </p>
  )
}

/** What the server HTML shows until the URL has been read. */
export function ActivateFallback() {
  return (
    <StatusPage
      mark={<Spinner label="Loading" />}
      title="Activate MacWall Pro"
    />
  )
}

/**
 * /activate: where Stripe's success redirect and the license email land.
 * The logic is the legacy MarketingActivateRedirect's, unchanged: verify
 * `?session_id=` with /api/checkout/verify-session (polling a settling
 * payment every 10 s, up to 30 times), count a Purchase only for a verified,
 * recent, non-zero sale, then open MacWall with the key
 * (`macwall://` deep link). Only the look is new.
 */
export function ActivateRedirect() {
  const searchParams = useSearchParams()
  const urlKey = useMemo(() => {
    const raw = searchParams.get("key") ?? searchParams.get("license")
    const trimmed = raw?.trim()
    return trimmed && trimmed.length > 0 ? trimmed : null
  }, [searchParams])
  const sessionId = useMemo(() => {
    const raw = searchParams.get("session_id")
    const trimmed = raw?.trim()
    return trimmed && trimmed.length > 0 ? trimmed : null
  }, [searchParams])

  const [verify, setVerify] = useState<VerifyState>(() =>
    sessionId ? { status: "loading" } : { status: "idle" }
  )

  useEffect(() => {
    if (!sessionId) return

    let cancelled = false
    let polls = 0
    let timer: ReturnType<typeof setTimeout> | null = null
    const run = async () => {
      try {
        const res = await fetch(
          `/api/checkout/verify-session?session_id=${encodeURIComponent(sessionId)}`,
          { credentials: "same-origin" }
        )
        if (cancelled) return
        if (res.status === 402) {
          setVerify({ status: "unpaid" })
          return
        }
        if (!res.ok) {
          setVerify({ status: "error" })
          return
        }
        const data = (await res.json()) as {
          ok?: boolean
          paid?: boolean
          processing?: boolean
          licenseKey?: string | null
          amountMajor?: number | null
          amountTotal?: number | null
          currency?: string | null
          recentPurchase?: boolean
        }
        if (!data.paid && data.processing) {
          setVerify({ status: "processing" })
          // Crypto usually settles in minutes; keep checking for a while.
          if (polls < PROCESSING_POLL_LIMIT) {
            polls += 1
            timer = setTimeout(() => void run(), PROCESSING_POLL_MS)
          }
          return
        }
        if (!data.paid) {
          setVerify({ status: "unpaid" })
          return
        }
        const amountMajor =
          typeof data.amountMajor === "number"
            ? data.amountMajor
            : typeof data.amountTotal === "number"
              ? data.amountTotal / 100
              : null
        setVerify({
          status: "paid",
          licenseKey: data.licenseKey?.trim() || urlKey,
          amountMajor,
          currency: data.currency ?? null,
          recentPurchase: data.recentPurchase !== false,
        })
      } catch {
        if (!cancelled) setVerify({ status: "error" })
      }
    }
    void run()
    return () => {
      cancelled = true
      if (timer) clearTimeout(timer)
    }
  }, [sessionId, urlKey])

  const licenseKey =
    verify.status === "paid" ? verify.licenseKey : !sessionId ? urlKey : null

  const deepLink = licenseKey
    ? macwallLicenseActivationDeepLink(licenseKey)
    : macwallLicenseActivationDeepLink()

  // Only a Stripe-verified paid session counts as a Purchase. The license
  // email links here with ?key= and no session, and every click on it would
  // otherwise add a second Purchase that Meta cannot deduplicate.
  // A 100%-off code (creator or test key) is not a sale for the ads.
  // A sale paid over 48 hours ago is a buyer reopening the page, not a new sale.
  const shouldTrackPurchase =
    verify.status === "paid" &&
    verify.amountMajor !== 0 &&
    verify.recentPurchase

  const conversionAmount =
    verify.status === "paid" && verify.amountMajor != null
      ? verify.amountMajor
      : undefined
  const conversionCurrency =
    verify.status === "paid" ? (verify.currency ?? undefined) : undefined

  useEffect(() => {
    if (!licenseKey) return
    if (sessionId && verify.status !== "paid") return
    window.location.replace(deepLink)
  }, [deepLink, licenseKey, sessionId, verify.status])

  if (verify.status === "loading") {
    return (
      <StatusPage
        live
        mark={<Spinner label="Confirming your purchase" />}
        title="Confirming your purchase…"
      >
        <p>Hang tight, we&apos;re verifying payment with Stripe.</p>
      </StatusPage>
    )
  }

  if (verify.status === "processing") {
    return (
      <StatusPage
        live
        mark={<Spinner label="Payment processing" />}
        title="Payment processing"
        footnote={<SupportLine lead="Questions?" />}
      >
        <p>
          Your payment is still settling. Your license key will arrive by email
          as soon as it does. You don&apos;t need to pay again.
        </p>
      </StatusPage>
    )
  }

  if (verify.status === "unpaid") {
    return (
      <StatusPage
        live
        mark={<StatusGlyph kind="warning" />}
        title="Payment not completed"
        actions={
          <Action href="/pricing" size="lg">
            Back to pricing
          </Action>
        }
      >
        <p>
          We couldn&apos;t confirm a paid checkout for this session. If you
          were charged, email {macwall.supportEmail} with your receipt.
        </p>
      </StatusPage>
    )
  }

  return (
    <>
      {shouldTrackPurchase ? (
        <PurchaseConversionTracker
          amount={conversionAmount}
          currency={conversionCurrency}
          verified={Boolean(sessionId)}
        />
      ) : null}
      <StatusPage
        live
        mark={licenseKey || verify.status === "paid" ? <SuccessMark /> : <AppMark />}
        title={licenseKey ? "Opening MacWall…" : "Activate MacWall Pro"}
        actions={
          <>
            <Link
              href={deepLink}
              referrerPolicy="no-referrer"
              className={actionVariants({ variant: "primary", size: "lg" })}
            >
              Open MacWall
            </Link>
            <TrackedDownloadButton
              href={macwallInstallerLatestPath}
              location="activate_page"
              className={actionVariants({ variant: "secondary", size: "lg" })}
            >
              Download for Mac
            </TrackedDownloadButton>
          </>
        }
        footnote={
          <>
            {licenseKey ? (
              <p className="mb-4 rounded-tile-sm bg-paper-alt px-4 py-3 font-mono text-[13px] leading-relaxed tracking-normal break-all text-ink-strong squircle">
                <span className="sr-only">Your license key: </span>
                {licenseKey}
              </p>
            ) : null}
            <SupportLine lead="Need help?" />
          </>
        }
      >
        <p>
          {licenseKey
            ? "Your license is activating automatically. If MacWall did not open, tap the button below."
            : verify.status === "error"
              ? "We couldn't verify checkout automatically. Open MacWall and paste the key from your purchase email."
              : "Open MacWall to paste your license key from your purchase email."}
        </p>
      </StatusPage>
    </>
  )
}
