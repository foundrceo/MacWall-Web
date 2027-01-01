"use client"

import { useSearchParams } from "next/navigation"
import {
  Suspense,
  useEffect,
  useId,
  useRef,
  useState,
  type RefObject,
} from "react"

import { TrackedPricingButton } from "@/components/analytics/tracked-marketing-buttons"
import { AnimatedPrice } from "@/components/commerce/animated-price.client"
import {
  macsLabel,
  useMacSeatSummary,
} from "@/components/commerce/mac-seat-picker.client"
import { PurchaseTerms } from "@/components/commerce/purchase-terms"
import { RangeInput } from "@/components/commerce/range-input"
import { useMarketingPricing } from "@/components/pricing/pricing-context.client"
import { useSaleCountdown } from "@/components/pricing/use-sale-countdown.client"
import { actionVariants } from "@/components/product/action"
import { GetMacWall } from "@/components/product/get-macwall"
import { VerifiedBadge } from "@/components/product/verified-badge"
import { macwall, macwallCatalog, macwallTrial } from "@/lib/macwall-site"
import { MACS_PER_KEY, maxExtraSeats } from "@/lib/pricing/mac-seats"
import { priceSlot } from "@/lib/pricing/price-slots"
import { cn } from "@/lib/utils"

/**
 * The buy panel of /pricing (owner, 2026-12-20, after Droppy's purchase
 * page): 3, 5 or 10 Macs in one control, a slider for any other number up to
 * 99, the total, what it includes and Buy. Also the checkout error from
 * `?checkout_error=`, `?promo=` / `?until=` carried into every checkout link,
 * and the phone bar.
 *
 * Checkout: 3 Macs is the Pro offer (`pricing.checkoutUrl`); every other
 * count is `mac_seats_1_<extra>` (5 and 10 resolve to their catalog prices
 * at checkout). Analytics locations (never rename them; reports group by
 * them):
 *
 *   pricing_card_permanent       Buy at 3 Macs
 *   pricing_multi_mac_<macs>     Buy at any other count
 *   pricing_sticky_mobile        phone bar once Buy has scrolled away
 *   pricing_trial                Try it free, under Buy
 */

const MIN_MACS = MACS_PER_KEY
const MAX_MACS = MACS_PER_KEY + maxExtraSeats(1)
/** The counts people ask for; the slider has the rest. */
const PACKS = [MIN_MACS, 5, 10] as const

/** With the slides beside it, everything in MacWall by name. */
const INCLUDED = [
  "One payment, every future update",
  `The full catalog: ${macwallCatalog.liveCountLabel} entries, most labeled 4K`,
  "Synced lyrics, music scenes and Notch Hub",
  "Lyrics Editor, Listening Journal and Bend",
  `Full refund for ${macwall.refundWindowDays} days, no reason needed`,
  "Your key by email within seconds",
] as const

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
/* The choices                                                         */
/* ------------------------------------------------------------------ */

/** What checkout charges for a count, and the link that charges it. */
function useLicense(macs: number, checkoutUrl: string) {
  const seat = useMacSeatSummary(1, macs - MACS_PER_KEY, checkoutUrl)
  return {
    ...seat,
    href: macs === MIN_MACS ? checkoutUrl : seat.href,
    regular: seat.regular && seat.regular !== seat.charge ? seat.regular : null,
  }
}

/** 3, 5 or 10 Macs; nothing is lit while the slider is between them. */
function Packs({
  macs,
  onChange,
}: {
  macs: number
  onChange: (macs: number) => void
}) {
  const pricing = useMarketingPricing()
  const name = useId()
  const at = PACKS.findIndex((pack) => pack === macs)
  return (
    <fieldset>
      <legend className="text-[19px] leading-[1.21] font-semibold tracking-[0.012em] sm:text-[21px] sm:leading-[1.19] sm:tracking-[0.011em]">
        Macs. <span className="text-ink-soft">How many do you have?</span>
      </legend>
      <div className="relative mt-4 grid grid-cols-3 rounded-full bg-wash-deep p-1">
        <span
          aria-hidden
          className={cn(
            "absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-full bg-action transition-[transform,opacity] duration-300 ease-out-soft motion-reduce:transition-none",
            at < 0 && "opacity-0"
          )}
          style={{ transform: `translateX(${Math.max(0, at) * 100}%)` }}
        />
        {PACKS.map((pack, index) => {
          const on = index === at
          const offer = pricing.multiMacOffers.find(
            (item) => item.macs === pack
          )
          const each = offer?.perMacPrice ?? pricing.permanentPerMacPrice
          return (
            <label
              key={pack}
              // Only the 3-Mac price is quoted in search results.
              data-nosnippet={offer ? "" : undefined}
              className={cn(
                "relative flex h-14 cursor-pointer flex-col items-center justify-center rounded-full text-[17px] leading-[1.24] font-semibold tracking-[-0.022em] transition-colors duration-200 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-action",
                on ? "text-white" : "text-ink-strong"
              )}
            >
              <input
                type="radio"
                name={name}
                value={pack}
                checked={on}
                onChange={() => onChange(pack)}
                className="sr-only"
              />
              {macsLabel(pack)}
              <span
                className={cn(
                  "text-fine font-normal tabular-nums",
                  on ? "text-white/90" : "text-ink-soft"
                )}
              >
                <span
                  {...priceSlot(
                    offer
                      ? `multi.${offer.slug}.perMacPrice`
                      : "permanentPerMacPrice"
                  )}
                >
                  {each}
                </span>{" "}
                each
              </span>
            </label>
          )
        })}
      </div>
      <p className="mt-2.5 text-[14px] leading-[1.43] tracking-[-0.016em] text-ink-soft">
        One license covers them all, with the same features on every Mac.
      </p>
    </fieldset>
  )
}

/* ------------------------------------------------------------------ */
/* Phone bar                                                           */
/* ------------------------------------------------------------------ */

/** Price and Buy stay in reach on phones once the page's own has gone by. */
function StickyMobileCta({
  macs,
  price,
  regular,
  href,
  ariaLabel,
  after,
}: {
  macs: number
  price: string
  regular: string | null
  href: string
  ariaLabel: string
  after: RefObject<HTMLElement | null>
}) {
  const pricing = useMarketingPricing()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const target = after.current
    if (!target) return
    // Everything below the top of the window counts as "still to come", so a
    // jump straight past the button, either way, is never missed.
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(!entry.isIntersecting),
      { rootMargin: "0px 0px 100000px 0px" }
    )
    observer.observe(target)
    return () => observer.disconnect()
  }, [after])

  const first = macs === MIN_MACS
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
      <div className="flex items-center justify-between gap-3 rounded-[24px] bg-paper/85 py-2 pr-2 pl-4 shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_8px_28px_-8px_rgb(0_0_0/0.25)] backdrop-blur-2xl backdrop-saturate-[1.8] squircle">
        <span className="min-w-0">
          <span className="block text-[15px] leading-[1.3] font-semibold tracking-[-0.016em] text-ink-strong tabular-nums">
            {regular ? (
              <>
                <s className="font-normal text-ink-soft">
                  <span className="sr-only">Was </span>
                  <span {...(first ? priceSlot("sale.permanentPrice") : {})}>
                    {regular}
                  </span>
                </s>{" "}
              </>
            ) : null}
            <span {...(first ? priceSlot("permanentPrice") : {})}>{price}</span>
          </span>
          <span className="block text-fine text-ink-soft tabular-nums">
            {macsLabel(macs)} · paid once · plus tax
          </span>
        </span>
        <TrackedPricingButton
          href={href}
          location="pricing_sticky_mobile"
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
/* The column                                                          */
/* ------------------------------------------------------------------ */

export function PricingPlans() {
  const pricing = useMarketingPricing()
  const countdown = useSaleCountdown(pricing.sale)
  const [urlState, setUrlState] = useState(EMPTY_URL_STATE)
  const checkoutUrl = withCheckoutPromo(
    pricing.checkoutUrl,
    urlState.promo,
    urlState.until
  )

  const [macs, setMacs] = useState<number>(MIN_MACS)
  const sliderId = useId()
  const license = useLicense(macs, checkoutUrl)
  const buy = useRef<HTMLDivElement>(null)

  const first = macs === MIN_MACS
  const location = first
    ? "pricing_card_permanent"
    : `pricing_multi_mac_${license.macs}`
  const ariaLabel = `Buy ${macwall.name} Pro for ${macsLabel(license.macs)} at ${license.charge}, one-time purchase`

  return (
    <div className="font-system">
      <Suspense fallback={null}>
        <PricingUrlParams onChange={setUrlState} />
      </Suspense>

      {urlState.checkoutError ? (
        <p
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-tile-sm bg-paper px-5 py-4 text-[15px] leading-[1.4] tracking-[-0.016em] text-ink-strong ring-1 ring-[#ff3b30]/40 squircle"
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

      <div className="rounded-tile bg-wash p-6 squircle sm:p-8">
        <Packs macs={macs} onChange={setMacs} />

        <div className="mt-6">
          <div className="flex items-center justify-between gap-4">
            <label
              htmlFor={sliderId}
              className="text-[19px] leading-[1.21] font-semibold tracking-[0.012em] sm:text-[21px] sm:leading-[1.19] sm:tracking-[0.011em]"
            >
              More Macs.{" "}
              <span className="text-ink-soft">Up to {MAX_MACS}.</span>
            </label>
            <span
              aria-hidden
              className="shrink-0 rounded-full bg-wash-deep px-3.5 py-1.5 text-[14px] leading-[1.29] font-semibold tracking-[-0.016em] text-link tabular-nums"
            >
              {macsLabel(macs)}
            </span>
          </div>
          <RangeInput
            id={sliderId}
            value={macs}
            min={MIN_MACS}
            max={MAX_MACS}
            onChange={(event) => setMacs(Number(event.target.value))}
            aria-valuetext={`${macsLabel(macs)}, ${license.charge}`}
            className="mt-2.5 [&::-moz-range-thumb]:shadow-[inset_0_0_0_2px_var(--color-action)] [&::-moz-range-track]:bg-[linear-gradient(to_right,var(--color-action)_var(--fill),var(--color-wash-deep)_var(--fill))] [&::-webkit-slider-runnable-track]:bg-[linear-gradient(to_right,var(--color-action)_var(--fill),var(--color-wash-deep)_var(--fill))] [&::-webkit-slider-thumb]:shadow-[inset_0_0_0_2px_var(--color-action)]"
          />
        </div>

        <div className="mt-5 flex items-start justify-between gap-4">
          <div className="pt-1">
            <p className="text-[17px] leading-[1.24] font-semibold tracking-[-0.022em]">
              Price
              {license.regular ? (
                <s className="ml-2 font-normal text-ink-soft tabular-nums">
                  <span className="sr-only">Was </span>
                  <span {...(first ? priceSlot("sale.permanentPrice") : {})}>
                    {license.regular}
                  </span>
                </s>
              ) : null}
            </p>
            {pricing.sale ? (
              <p className="mt-1 text-[14px] leading-[1.29] font-semibold tracking-[-0.016em] text-balance text-brand-ink tabular-nums sm:max-lg:whitespace-nowrap xl:whitespace-nowrap">
                {pricing.sale.percentOff}% off
                {countdown ? `, ends in ${countdown.left}` : ""}
              </p>
            ) : null}
          </div>
          <div className="shrink-0 text-right">
            <p className="font-semibold">
              <AnimatedPrice
                price={license.charge}
                priceMajor={license.chargeMajor}
                currency={license.currency}
                locale={license.locale}
                slot={first ? "permanentPrice" : undefined}
                className="text-[40px] leading-none tracking-[-0.01em] text-link sm:text-[44px]"
              />
            </p>
            <p
              {...(first ? priceSlot("permanentLocalHint") : {})}
              className="mt-1.5 min-h-[1.34em] text-fine text-ink-soft tabular-nums"
            >
              {/* Never empty: the Worker writes the hint into this slot, and
                  React can only keep text where it has text of its own. */}
              {license.usdHint ?? "\u00a0"}
            </p>
          </div>
        </div>

        <ul className="mt-4 space-y-2.5 text-[15px] leading-[1.4] tracking-[-0.016em] sm:space-y-2 sm:text-[17px] sm:leading-[1.3] sm:tracking-[-0.022em]">
          {INCLUDED.map((line, index) => (
            <li key={line} className="flex items-start gap-3">
              <VerifiedBadge delay={index * 0.12} className="size-5.5" />
              {line}
            </li>
          ))}
        </ul>

        <div ref={buy} className="mt-5">
          <TrackedPricingButton
            href={license.href}
            location={location}
            ariaLabel={ariaLabel}
            className={cn(
              actionVariants({ variant: "primary", size: "lg" }),
              "h-14 w-full text-[19px] font-semibold transition-[transform,background-color] duration-[160ms] ease-out-soft active:scale-[0.98] aria-busy:cursor-progress aria-busy:opacity-70 motion-reduce:active:scale-100"
            )}
          >
            Buy {macwall.name} Pro
          </TrackedPricingButton>
        </div>
        <p className="mt-3.5 text-center text-[14px] leading-[1.43] tracking-[-0.016em] text-ink-soft">
          Not sure yet?{" "}
          <GetMacWall
            location="pricing_trial"
            variant="link"
            size="text"
            className="text-[14px] tracking-[-0.016em]"
          >
            Try it free for {macwallTrial.days} days
          </GetMacWall>
          , no card.
        </p>
        <PurchaseTerms className="mt-3" />
      </div>

      <StickyMobileCta
        macs={license.macs}
        price={license.charge}
        regular={license.regular}
        href={license.href}
        ariaLabel={ariaLabel}
        after={buy}
      />
    </div>
  )
}
