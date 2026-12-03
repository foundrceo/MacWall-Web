"use client"

import Link from "next/link"
import { Suspense, useEffect, useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"

import { PurchaseConversionTracker } from "@/components/analytics/purchase-conversion-tracker"
import {
  MarketingContainer,
  SectionLead,
  SectionTitle,
} from "@/components/macwall-marketing/marketing-primitives"
import { MarketingRail } from "@/components/macwall-marketing/marketing-rail"
import { ThankYouSuccessMark } from "@/components/macwall-marketing/thank-you-success-mark"
import { TrackedDownloadButton } from "@/components/analytics/tracked-marketing-buttons"
import {
  macwall,
  macwallInstallerLatestPath,
  macwallLicenseActivationDeepLink,
} from "@/lib/macwall-site"
import { prosePrimaryBtn } from "@/lib/marketing-prose-classes"
import { cn } from "@/lib/utils"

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

function ActivateRedirectBody() {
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
      <MarketingContainer>
        <div className="mx-auto max-w-[640px] py-16 text-center md:py-24">
          <SectionTitle as="h1">Confirming your purchase…</SectionTitle>
          <SectionLead className="mx-auto mt-4 max-w-[480px]">
            Hang tight, we&apos;re verifying payment with Stripe.
          </SectionLead>
        </div>
      </MarketingContainer>
    )
  }

  if (verify.status === "processing") {
    return (
      <MarketingContainer>
        <div className="mx-auto max-w-[640px] py-16 text-center md:py-24">
          <SectionTitle as="h1">Payment processing</SectionTitle>
          <SectionLead className="mx-auto mt-4 max-w-[480px]">
            Your payment is still settling. Your license key will arrive by
            email as soon as it does. You don&apos;t need to pay again.
          </SectionLead>
          <p className="mx-auto mt-8 max-w-[440px] text-[14px] text-muted-foreground">
            Questions? Email{" "}
            <a
              href={`mailto:${macwall.supportEmail}`}
              className="text-foreground underline-offset-2 hover:underline"
            >
              {macwall.supportEmail}
            </a>
          </p>
        </div>
      </MarketingContainer>
    )
  }

  if (verify.status === "unpaid") {
    return (
      <MarketingContainer>
        <div className="mx-auto max-w-[640px] py-16 text-center md:py-24">
          <SectionTitle as="h1">Payment not completed</SectionTitle>
          <SectionLead className="mx-auto mt-4 max-w-[480px]">
            We couldn&apos;t confirm a paid checkout for this session. If you
            were charged, email {macwall.supportEmail} with your receipt.
          </SectionLead>
          <div className="mt-10 flex justify-center">
            <Link
              href="/pricing"
              className={cn(prosePrimaryBtn, "prose-primary-btn")}
            >
              Back to pricing
            </Link>
          </div>
        </div>
      </MarketingContainer>
    )
  }

  return (
    <MarketingContainer>
      {shouldTrackPurchase ? (
        <PurchaseConversionTracker
          amount={conversionAmount}
          currency={conversionCurrency}
          verified={Boolean(sessionId)}
        />
      ) : null}
      <div className="mx-auto max-w-[640px] py-16 text-center md:py-24">
        <ThankYouSuccessMark />
        <SectionTitle as="h1" className="mt-4">
          {licenseKey ? "Opening MacWall…" : "Activate MacWall Pro"}
        </SectionTitle>
        <SectionLead className="mx-auto mt-4 max-w-[480px]">
          {licenseKey
            ? "Your license is activating automatically. If MacWall did not open, tap the button below."
            : verify.status === "error"
              ? "We couldn't verify checkout automatically. Open MacWall and paste the key from your purchase email."
              : "Open MacWall to paste your license key from your purchase email."}
        </SectionLead>

        <div className="mt-10 flex flex-col items-stretch gap-3 sm:flex-row sm:justify-center">
          <Link
            href={deepLink}
            className={cn(prosePrimaryBtn, "prose-primary-btn")}
            referrerPolicy="no-referrer"
          >
            Open MacWall
          </Link>
          <TrackedDownloadButton
            href={macwallInstallerLatestPath}
            location="activate_page"
            size="lg"
            className="border border-border bg-transparent text-foreground hover:bg-surface"
          >
            Download for Mac
          </TrackedDownloadButton>
        </div>

        {licenseKey ? (
          <p className="mx-auto mt-6 max-w-[440px] font-mono text-[13px] leading-relaxed break-all text-muted-foreground">
            {licenseKey}
          </p>
        ) : null}

        <p className="mx-auto mt-8 max-w-[440px] text-[14px] text-muted-foreground">
          Need help? Email{" "}
          <a
            href={`mailto:${macwall.supportEmail}`}
            className="text-foreground underline-offset-2 hover:underline"
          >
            {macwall.supportEmail}
          </a>
        </p>
      </div>
    </MarketingContainer>
  )
}

export default function MarketingActivateRedirect() {
  return (
    <MarketingRail>
      <Suspense fallback={null}>
        <ActivateRedirectBody />
      </Suspense>
    </MarketingRail>
  )
}
