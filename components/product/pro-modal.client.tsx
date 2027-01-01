"use client"

import { DiscordIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowUpRight, Check, Loader2, X } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"

import { TrackedPricingButton } from "@/components/analytics/tracked-marketing-buttons"
import { MacWallAppIcon } from "@/components/brand/app-icon"
import { useMarketingPricing } from "@/components/pricing/pricing-context.client"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"
import { trackSiteEventClient } from "@/lib/analytics/client"
import { MEMBER_CODE_PERCENT_OFF } from "@/lib/discord/bot/member-code"
import { macwall, macwallCatalog, macwallTrial } from "@/lib/macwall-site"
import { TAX_SHORT, TOTAL_SENTENCE } from "@/lib/pricing/checkout-facts"
import { formatMoney } from "@/lib/pricing/money"
import { cn } from "@/lib/utils"

import { actionVariants } from "./action"
import { GetMacWall } from "./get-macwall"
import { useOfferPrice } from "./price.client"

/** What Pro adds, one fact per line; price terms live next to the price. */
const FEATURES = [
  `Catalog of ${macwallCatalog.liveCountLabel} live wallpaper entries, most labeled 4K`,
  "Live Lock Screen and Screen Saver",
  "Synced lyrics, music scenes and Notch Hub",
  `Up to ${macwall.maxLicensedMacs} Macs, every future update`,
  `${macwall.refundWindowDays}-day money-back guarantee`,
  "Key by email. Install on your Mac anytime.",
] as const

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"

/**
 * "Join our Discord for 10% off": the bot DMs each new member a one-use code.
 * Checkout applies the larger of a code and the sitewide sale, never both, so
 * while a bigger sale runs the row says so instead of promising a lower price.
 */
function DiscordOffer() {
  const pricing = useMarketingPricing()
  const saleWins = (pricing.sale?.percentOff ?? 0) >= MEMBER_CODE_PERCENT_OFF
  const memberPrice = formatMoney(
    pricing.permanentPriceMajor * (1 - MEMBER_CODE_PERCENT_OFF / 100),
    pricing.currency,
    pricing.locale
  )
  return (
    <a
      href={macwall.discordInvite}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() =>
        trackSiteEventClient("cta_click", { location: "hero_pro_modal_discord" })
      }
      className={cn(
        "mt-2.5 flex w-full items-center gap-3 rounded-[16px] bg-white/[0.05] px-3.5 py-2.5 transition-colors hover:bg-white/[0.09]",
        focusRing
      )}
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-[#5865F2] text-white">
        <HugeiconsIcon icon={DiscordIcon} size={18} strokeWidth={1.8} aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[14px] leading-[1.3] font-medium tracking-[-0.016em]">
          Join our Discord for {MEMBER_CODE_PERCENT_OFF}% off
        </span>
        <span className="block text-[12px] leading-[1.35] text-night-soft">
          {saleWins
            ? `Best after our ${pricing.sale?.percentOff}% off sale ends.`
            : "Get your code by DM."}
        </span>
      </span>
      {saleWins ? null : (
        <span className="shrink-0 text-[14px] font-medium tabular-nums">
          {memberPrice}
        </span>
      )}
      <ArrowUpRight aria-hidden className="size-4 shrink-0 text-night-soft" />
      <span className="sr-only">(opens Discord in a new tab)</span>
    </a>
  )
}

/**
 * The license popup behind the hero's "Get License": price, what Pro
 * includes and Get Pro, which goes to Stripe. Brought back from the site
 * before 4.2 (owner, 2026-12-31). Load it through `GetLicenseButton`.
 */
export function ProModal({
  open,
  onOpenChange,
  onClosed,
  checkoutLocation,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** After it closes: the button that opened it takes the focus back. */
  onClosed: () => void
  /** Analytics location of the Get Pro button. */
  checkoutLocation: string
}) {
  const pricing = useMarketingPricing()
  const { price, regular, usdHint } = useOfferPrice("permanent")
  /** Checkout takes a moment to open; show that the click landed. */
  const [redirecting, setRedirecting] = useState(false)
  const [downloads, setDownloads] = useState<string>(
    macwall.pro.socialProofDownloads
  )

  // The build's number shows at once; the live one takes over if it moved on.
  useEffect(() => {
    const controller = new AbortController()
    fetch("/api/social-proof", { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((feed: { downloadsLine?: string } | null) => {
        const label = feed?.downloadsLine?.match(/^[\d,]+\+/)?.[0]
        if (label) setDownloads(label)
      })
      .catch(() => {})
    return () => controller.abort()
  }, [])

  useEffect(() => {
    // Back from Stripe restores this page from bfcache, spinner and all.
    const reset = () => setRedirecting(false)
    window.addEventListener("pageshow", reset)
    return () => window.removeEventListener("pageshow", reset)
  }, [])

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setRedirecting(false)
        onOpenChange(next)
      }}
    >
      <DialogContent
        showCloseButton={false}
        onCloseAutoFocus={(event) => {
          event.preventDefault()
          onClosed()
        }}
        // Checkout's robot check opens over this popup: using it must not
        // count as a click outside.
        onInteractOutside={(event) => {
          if (redirecting) event.preventDefault()
        }}
        // Above the floating buy bar and the consent card (z-60).
        overlayClassName="z-[90] bg-black/60 pointer-coarse:bg-black/70"
        // A column: the offer scrolls, the button and terms stay pinned, so
        // Get Pro is always in view on a short screen.
        className="z-[90] flex max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-[400px] flex-col gap-0 overflow-hidden rounded-tile bg-night-tile p-0 text-night-ink shadow-[0_0_0_1px_rgb(255_255_255/0.1),0_24px_80px_-12px_rgb(0_0_0/0.8)] sm:max-w-[400px]"
      >
        <div data-tone="dark" className="contents">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="Close"
            className={cn(
              "absolute top-4 right-4 z-10 flex size-8 items-center justify-center rounded-full bg-white/[0.08] text-night-soft transition-colors after:absolute after:-inset-1.5 hover:bg-white/[0.14] hover:text-night-ink",
              focusRing
            )}
          >
            <X aria-hidden className="size-4" />
          </button>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-5 pb-4 sm:px-6">
            <div className="flex items-center gap-3.5 pr-10">
              <MacWallAppIcon size={48} priority />
              <div className="min-w-0">
                <DialogTitle className="pr-0 text-[21px] leading-[1.2] tracking-[0.011em] text-night-ink">
                  {macwall.name} Pro
                </DialogTitle>
                <p className="mt-0.5 text-[13px] leading-[1.4] text-night-soft">
                  <span className="font-medium text-night-ink">
                    {downloads}
                  </span>{" "}
                  downloads
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-tile-sm bg-white/[0.05] p-4 squircle">
              <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1 tabular-nums sm:gap-x-2.5">
                <span className="text-[32px] leading-[1.1] font-semibold tracking-[-0.01em] sm:text-[38px]">
                  {price}
                </span>
                {regular ? (
                  <s className="text-[15px] text-night-soft sm:text-[17px]">
                    <span className="sr-only">Was </span>
                    {regular}
                  </s>
                ) : null}
                {regular && pricing.sale ? (
                  <span className="rounded-full bg-action px-2 py-0.5 text-[12px] leading-[1.4] font-semibold text-white">
                    {pricing.sale.percentOff}% off
                  </span>
                ) : null}
              </p>
              <DialogDescription className="mt-1 text-night-soft">
                One-time payment · {TAX_SHORT}
              </DialogDescription>
              <ul className="mt-4 space-y-2.5">
                {FEATURES.map((label) => (
                  <li key={label} className="flex items-start gap-2.5">
                    <span className="mt-px flex size-[18px] shrink-0 items-center justify-center rounded-full bg-white text-black">
                      <Check aria-hidden className="size-3" strokeWidth={3.25} />
                    </span>
                    <span className="text-[14px] leading-5 tracking-[-0.016em]">
                      {label}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="shrink-0 px-5 pt-1 pb-5 sm:px-6">
            <TrackedPricingButton
              href={pricing.checkoutUrl}
              location={checkoutLocation}
              ariaLabel={`${pricing.buyProAria}, ${price}, one-time purchase`}
              onClick={() => setRedirecting(true)}
              className={cn(
                actionVariants({ variant: "solid", size: "lg" }),
                "h-12 w-full gap-2",
                redirecting && "pointer-events-none"
              )}
            >
              {redirecting ? (
                <>
                  <Loader2
                    aria-hidden
                    className="size-4 animate-spin motion-reduce:animate-none"
                  />
                  Opening checkout…
                </>
              ) : (
                pricing.getProCta
              )}
            </TrackedPricingButton>
            <DiscordOffer />
            <div className="mt-3 text-center text-[14px] leading-[1.4] tracking-[-0.016em] text-night-soft">
              Not sure yet?{" "}
              <GetMacWall
                location="pro_modal_trial"
                variant="link-night"
                size="text"
                sendLabel="Send the free trial to my Mac"
                className="text-[14px] tracking-[-0.016em]"
              >
                Try it free for {macwallTrial.days} days
              </GetMacWall>
            </div>
            {/* Point-of-sale terms: what is charged and what you agree to. */}
            <p className="mt-3 text-center text-[11px] leading-4 text-balance text-night-soft">
              {usdHint ? `${usdHint}. ` : null}
              {TOTAL_SENTENCE}{" "}
              By purchasing, you agree to our{" "}
              <Link
                href="/legal/terms"
                prefetch={false}
                className={cn("underline underline-offset-2 hover:text-night-ink", focusRing)}
              >
                Terms
              </Link>{" "}
              and{" "}
              <Link
                href="/legal/refund"
                prefetch={false}
                className={cn("underline underline-offset-2 hover:text-night-ink", focusRing)}
              >
                Refund Policy
              </Link>
              .
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
