"use client"

import { useSearchParams } from "next/navigation"
import { Suspense, useEffect, useId, useState } from "react"

import { TrackedPricingButton } from "@/components/analytics/tracked-marketing-buttons"
import { AnimatedPrice } from "@/components/commerce/animated-price.client"
import { priceSlot } from "@/lib/pricing/price-slots"
import { CheckGlyph } from "@/components/commerce/glyphs"
import {
  MacSeatPicker,
  macsLabel,
  useMacSeatSummary,
} from "@/components/commerce/mac-seat-picker.client"
import { PurchaseTerms } from "@/components/commerce/purchase-terms"
import { useMarketingPricing } from "@/components/pricing/pricing-context.client"
import { actionVariants } from "@/components/product/action"
import { Container } from "@/components/product/layout"
import {
  macwall,
  macwallCatalog,
  macwallImportFormatsLabel,
  macwallPlaybackModes,
} from "@/lib/macwall-site"
import {
  MACS_PER_KEY,
  maxExtraSeats,
} from "@/lib/pricing/mac-seats"
import { cn } from "@/lib/utils"

import { PLANS_ANCHOR_ID } from "./anchors"

/**
 * The buy island, the same experience as the app's paywall: one Pro
 * license and a slider for how many Macs it covers (3 to 99, paid once),
 * with the price for exactly that count, the price per Mac and the saving
 * per Mac against 3 Macs. Also the checkout error from `?checkout_error=`,
 * `?promo=` / `?until=` carried into every checkout link, and the sticky
 * phone bar.
 *
 * Checkout: 3 Macs is the Pro offer (`pricing.checkoutUrl`); every other
 * count is `mac_seats_1_<extra>` (5 and 10 resolve to their catalog prices
 * at checkout). Analytics locations (never rename them; reports group by
 * them):
 *
 *   pricing_card_permanent       Buy at 3 Macs
 *   pricing_multi_mac_<macs>     Buy at any other count
 *   pricing_sticky_mobile        phone bar under the plans
 */

const MIN_MACS = MACS_PER_KEY
const MAX_MACS = MACS_PER_KEY + maxExtraSeats(1)
/** Opens on 3 Macs, as the app's paywall does. */
const DEFAULT_MACS = MIN_MACS

/* ------------------------------------------------------------------ */
/* URL state (checkout_error, promo, until)                            */
/* ------------------------------------------------------------------ */

type PricingUrlState = {
  checkoutError: string | null
  promo: string | null
  until: string | null
}

const EMPTY_URL_STATE: PricingUrlState = {
  checkoutError: null,
  promo: null,
  until: null,
}

function withCheckoutPromo(
  url: string,
  promo: string | null,
  until: string | null
): string {
  if (!promo && !until) return url
  try {
    const parsed = new URL(url, "https://macwall.app")
    if (promo) parsed.searchParams.set("promo", promo)
    if (until) parsed.searchParams.set("until", until)
    return `${parsed.pathname}${parsed.search}`
  } catch {
    return url
  }
}

/**
 * Reads `?checkout_error=`, `?promo=` and `?until=`. Isolated in its own
 * Suspense boundary so `/pricing` prerenders with the full page in the HTML:
 * in a static route `useSearchParams()` renders client-only up to the nearest
 * boundary, and that must be this empty component, not the pricing content.
 */
function PricingUrlParams({
  onChange,
}: {
  onChange: (state: PricingUrlState) => void
}) {
  const searchParams = useSearchParams()
  const checkoutError = searchParams.get("checkout_error")?.trim() || null
  const promo = searchParams.get("promo")?.trim().toUpperCase() || null
  const until = searchParams.get("until")?.trim() || null

  useEffect(() => {
    onChange({ checkoutError, promo, until })
  }, [onChange, checkoutError, promo, until])

  return null
}

/* ------------------------------------------------------------------ */
/* What one license includes                                           */
/* ------------------------------------------------------------------ */

const system = macwallPlaybackModes.systemWallpaper

/** What Pro unlocks in the app (EntitlementPolicy). */
const PRO_UNLOCKS: readonly string[] = [
  `${macwallCatalog.liveCountLabel} live wallpapers, most in 4K`,
  `Live Lock Screen and Screen Saver on ${system.minimumMacOS} or later`,
  `Your own ${macwallImportFormatsLabel} videos as live wallpapers`,
  "Share your wallpapers with the community",
  "Every future update, free",
]

/**
 * In the app for everyone, with or without Pro.
 */
const ALSO_INCLUDED: readonly string[] = [
  "Synced lyrics for your music",
  "The Notch Hub",
]

/* ------------------------------------------------------------------ */
/* Parts                                                               */
/* ------------------------------------------------------------------ */

const buyButton = cn(
  actionVariants({ variant: "primary", size: "lg" }),
  "w-full aria-busy:cursor-progress aria-busy:opacity-70"
)

function FeatureList({
  label,
  features,
  className,
}: {
  label: string
  features: readonly string[]
  className?: string
}) {
  const labelId = useId()
  return (
    <div className={className}>
      <p
        id={labelId}
        className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px] leading-[1.43] font-semibold tracking-[-0.016em] text-ink-soft"
      >
        {label}
      </p>
      <ul aria-labelledby={labelId} className="mt-3 space-y-2.5">
        {features.map((feature) => (
          <li
            key={feature}
            className="flex items-start gap-3 text-[15px] leading-[1.4] tracking-[-0.016em] text-ink-soft md:text-[17px] md:leading-[1.47] md:tracking-[-0.022em]"
          >
            <CheckGlyph className="mt-[0.15em] shrink-0 text-ink-strong" />
            <span className="min-w-0">{feature}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Sticky phone bar                                                    */
/* ------------------------------------------------------------------ */

/** Appears on phones once the plan card has scrolled out of view. */
/** A price slot while the card shows its starting 3 Macs (the server's view). */
function slotAt3(macs: number, path: string) {
  return macs === MIN_MACS ? priceSlot(path) : {}
}

function StickyMobileCta({
  macs,
  price,
  regular,
  href,
  location,
  ariaLabel,
}: {
  macs: number
  price: string
  regular: string | null
  href: string
  location: string
  ariaLabel: string
}) {
  const pricing = useMarketingPricing()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const plans = document.getElementById(PLANS_ANCHOR_ID)
    if (!plans) return
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(!entry.isIntersecting && entry.boundingClientRect.top < 0)
    })
    observer.observe(plans)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      className={cn(
        "fixed inset-x-3 bottom-3 z-40 font-system md:hidden",
        "transition-[opacity,translate] duration-300 ease-apple motion-reduce:transition-none",
        visible
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-4 opacity-0"
      )}
      aria-hidden={!visible}
      inert={!visible}
    >
      <div className="flex items-center justify-between gap-3 rounded-[24px] bg-paper/85 squircle py-2 pr-2 pl-4 shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_8px_28px_-8px_rgb(0_0_0/0.25)] backdrop-blur-2xl backdrop-saturate-[1.8] squircle">
        <span className="min-w-0">
          <span className="block text-[15px] leading-[1.3] font-semibold tracking-[-0.016em] text-ink-strong tabular-nums">
            {regular && regular !== price ? (
              <>
                <s className="font-normal text-ink-faint">
                  <span className="sr-only">Was </span>
                  <span {...slotAt3(macs, "sale.permanentPrice")}>{regular}</span>
                </s>{" "}
              </>
            ) : null}
            <span {...slotAt3(macs, "permanentPrice")}>{price}</span>
          </span>
          <span className="block text-fine text-ink-soft tabular-nums">
            Pro · {macsLabel(macs)} · paid once
          </span>
        </span>
        <TrackedPricingButton
          href={href}
          location={location}
          ariaLabel={ariaLabel}
          className={cn(
            actionVariants({ variant: "primary", size: "md" }),
            "shrink-0 aria-busy:opacity-70"
          )}
        >
          {pricing.getProCta}
        </TrackedPricingButton>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* The island                                                          */
/* ------------------------------------------------------------------ */

export function PricingPlans() {
  const pricing = useMarketingPricing()
  const [urlState, setUrlState] = useState(EMPTY_URL_STATE)
  const checkoutUrl = withCheckoutPromo(
    pricing.checkoutUrl,
    urlState.promo,
    urlState.until
  )

  const [macs, setMacs] = useState(DEFAULT_MACS)
  const count = Math.min(MAX_MACS, Math.max(MIN_MACS, macs))
  const seat = useMacSeatSummary(1, count - MACS_PER_KEY, checkoutUrl)

  const isThree = count === MIN_MACS
  const href = isThree ? checkoutUrl : seat.href
  const location = isThree
    ? "pricing_card_permanent"
    : `pricing_multi_mac_${seat.macs}`
  const ariaLabel = `Get ${macwall.name} Pro for ${macsLabel(seat.macs)} at ${seat.charge}, one-time purchase`
  const regular = seat.regular && seat.regular !== seat.charge ? seat.regular : null

  return (
    <>
      <Suspense fallback={null}>
        <PricingUrlParams onChange={setUrlState} />
      </Suspense>

      <Container width="page" className="font-system">
        {urlState.checkoutError ? (
          <p
            role="alert"
            className="mx-auto mb-8 flex max-w-copy items-start gap-3 rounded-tile-sm bg-paper px-5 py-4 text-[15px] leading-[1.4] tracking-[-0.016em] text-ink-strong ring-1 ring-[#ff3b30]/40 squircle"
          >
            <span
              aria-hidden
              className="mt-px flex size-5 shrink-0 items-center justify-center rounded-full bg-[#ff3b30] text-[13px] font-semibold text-white"
            >
              !
            </span>
            {urlState.checkoutError}
          </p>
        ) : null}

        <article
          aria-labelledby="tier-pro"
          className="mx-auto grid max-w-[64rem] grid-cols-1 gap-10 rounded-tile bg-paper p-7 squircle sm:p-10 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-14 lg:p-14"
        >
          <div className="min-w-0">
            <header>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2
                  id="tier-pro"
                  className="text-[28px] leading-[1.143] font-semibold tracking-[0.007em]"
                >
                  {macwall.name} Pro
                </h2>
                <span className="rounded-full bg-paper-alt px-2.5 py-1 text-fine font-semibold text-ink-strong">
                  {MIN_MACS} to {MAX_MACS} Macs
                </span>
              </div>
              <p className="mt-2 text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-soft">
                One license for every Mac you use. Pick how many it covers;
                each extra Mac costs less.
              </p>
            </header>

            {/* The app's slider row: count and price per Mac on the left,
                the price and the saving per Mac on the right. */}
            <div className="mt-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
              <p className="min-w-0">
                <span className="block text-[24px] leading-[1.167] font-semibold tracking-[0.009em] tabular-nums sm:text-[28px] sm:leading-[1.143] sm:tracking-[0.007em]">
                  {macsLabel(seat.macs)}
                </span>
                <span className="mt-1 block text-[14px] leading-[1.43] tracking-[-0.016em] text-ink-soft tabular-nums">
                  <span {...slotAt3(seat.macs, "permanentPerMacPrice")}>
                    {seat.perMac}
                  </span>{" "}
                  per Mac
                </span>
              </p>
              <div className="ml-auto min-w-0 text-right">
                <p className="flex flex-wrap items-baseline justify-end gap-x-3 text-[28px] leading-[1.1] font-semibold tracking-[0em] sm:text-[40px] md:text-stat">
                  {regular ? (
                    <>
                      <s className="text-[19px] leading-none font-normal tracking-[0.011em] text-ink-faint sm:text-[21px]">
                        <span className="sr-only">Was </span>
                        <span {...slotAt3(seat.macs, "sale.permanentPrice")}>
                          {regular}
                        </span>
                      </s>
                      <span className="sr-only">now </span>
                    </>
                  ) : null}
                  <AnimatedPrice
                    price={seat.charge}
                    priceMajor={seat.chargeMajor}
                    currency={seat.currency}
                    locale={seat.locale}
                    slot={seat.macs === MIN_MACS ? "permanentPrice" : undefined}
                  />
                </p>
                {/* Always holds a line, so the slider doesn't jump at 4 → 5%. */}
                <p className="mt-1 min-h-[1.43em] text-[14px] leading-[1.43] font-semibold tracking-[-0.016em] text-action tabular-nums">
                  {seat.savePercent ? `Save ${seat.savePercent}% per Mac` : null}
                </p>
              </div>
            </div>

            <MacSeatPicker
              macs={count}
              min={MIN_MACS}
              max={MAX_MACS}
              onChange={setMacs}
              valueText={`${macsLabel(seat.macs)}, ${seat.charge}, ${seat.perMac} per Mac`}
              className="mt-4 -mx-4"
            />

            <div className="mt-6">
              <TrackedPricingButton
                href={href}
                location={location}
                ariaLabel={ariaLabel}
                className={buyButton}
              >
                {pricing.getProCta}
              </TrackedPricingButton>
              {/* Every license is paid once; say so at the button. */}
              <p className="mt-3 text-center text-[14px] leading-[1.43] font-semibold tracking-[-0.016em]">
                One-time payment · No subscription
              </p>
              <p
                {...slotAt3(seat.macs, "permanentLocalHint")}
                className="mt-1 min-h-[1.34em] text-center text-fine text-ink-soft tabular-nums"
              >
                {seat.usdHint}
              </p>
            </div>

          </div>

          <div className="min-w-0 border-t border-line pt-8 md:border-t-0 md:border-l md:pt-0 md:pl-14">
            <FeatureList label="Pro unlocks" features={PRO_UNLOCKS} />
            <FeatureList
              label={`Also in ${macwall.name}, for everyone`}
              features={ALSO_INCLUDED}
              className="mt-8"
            />
          </div>
        </article>

        <p className="mx-auto mt-8 max-w-copy text-center text-[14px] leading-[1.43] tracking-[-0.016em] text-ink-soft">
          Every count gets the same app and features. Unlink a Mac in Settings
          to free its place for another.
        </p>
        <PurchaseTerms className="mx-auto mt-3 max-w-copy" />
      </Container>

      <StickyMobileCta
        macs={seat.macs}
        price={seat.charge}
        regular={regular}
        href={href}
        location="pricing_sticky_mobile"
        ariaLabel={ariaLabel}
      />
    </>
  )
}
