"use client"

import {
  useCallback,
  useId,
  useMemo,
  useRef,
  type KeyboardEvent,
  type PointerEvent,
} from "react"

import { useMarketingPricing } from "@/components/pricing/pricing-context.client"
import {
  licenseOfferPriceCents,
  LICENSE_OFFERS,
} from "@/lib/license/offers.shared"
import { localPriceHint } from "@/lib/pricing/checkout-facts"
import { pricingRegionForCountry } from "@/lib/pricing/ppp-regions"
import {
  MACS_PER_KEY,
  macSeatOfferSlug,
  quoteMacSeats,
  type KeyCount,
} from "@/lib/pricing/mac-seats"
import type { MarketingPricing } from "@/lib/pricing/marketing-pricing"
import { convertUsdCentsWithRate, formatMoney } from "@/lib/pricing/money"
import { applySaleCents } from "@/lib/sale.shared"
import { cn } from "@/lib/utils"

/**
 * Pro pricing by Mac count, the same experience as the app's paywall: one
 * license for any number of Macs from 3 to 99, paid once.
 *
 * `useMacSeatSummary` turns a count into the localized, sale-adjusted
 * charge, the price per Mac, the saving per Mac against 3 Macs and the
 * checkout href (`/api/checkout/create-session?offer=mac_seats_1_<extra>`,
 * carrying `?promo=` and `?until=`). Every number comes from
 * `lib/pricing/mac-seats.ts`, the code checkout charges by.
 *
 * `MacSeatPicker` is the slider: 1 Mac per step, a dot every 2 Macs, the
 * knob showing the count. Pointer, touch and keyboard (arrows, Page Up/Down,
 * Home/End), with slider semantics for screen readers.
 */

/** The app shows "Save N% per Mac" from 5% (PaywallModel.savingsPercent). */
const MIN_SAVE_PERCENT_SHOWN = 5

type Presented = {
  macs: number
  extra: number
  currency: string
  locale: string
  chargeMajor: number
  charge: string
  /** Price before the sitewide sale, in the display currency. */
  regular: string | null
  /** "Estimate of $19.99 USD" when the big number is a local estimate. */
  usdHint: string | null
  listMajor: number
  list: string
  save: string
  hasSave: boolean
  /** Charge for one extra Mac past the first 3 (old seat breakdowns). */
  perSeat: string | null
  seatPercentOff: number
  /** The charge divided by the Macs it covers ("$2.73"). */
  perMac: string
  /** Saved per Mac against 3 Macs, or null under 5%. */
  savePercent: number | null
  href: string
  saleLabel: string | null
}

function withPromo(href: string, checkoutUrl: string): string {
  try {
    const from = new URL(checkoutUrl, "https://macwall.app")
    const next = new URL(href, "https://macwall.app")
    const promo = from.searchParams.get("promo")
    const until = from.searchParams.get("until")
    if (promo) next.searchParams.set("promo", promo)
    if (until) next.searchParams.set("until", until)
    return `${next.pathname}${next.search}`
  } catch {
    return href
  }
}

/** The pack `/api/pricing` lists at this Mac count (3, 5 or 10), if any. */
function listedPrice(
  pricing: MarketingPricing,
  macs: number
): { price: string; major: number; perMac: string } | null {
  if (macs === pricing.permanentMacs) {
    return {
      price: pricing.permanentPrice,
      major: pricing.permanentPriceMajor,
      perMac: pricing.permanentPerMacPrice,
    }
  }
  const offer = pricing.multiMacOffers.find((item) => item.macs === macs)
  return offer
    ? { price: offer.price, major: offer.priceMajor, perMac: offer.perMacPrice }
    : null
}

function usePresentedSeat(
  keys: KeyCount,
  extra: number,
  checkoutUrl: string
): Presented {
  const pricing = useMarketingPricing()
  return useMemo(() => {
    const region = pricing.region ?? pricingRegionForCountry(pricing.country)
    const quote = quoteMacSeats(keys, extra, region)
    const three = quoteMacSeats(1, 0, region)
    const percent = pricing.sale?.percentOff ?? 0
    const chargeCents = applySaleCents(quote.chargeCents, percent)
    const listCents = applySaleCents(quote.listCents, percent)
    const perSeatCents = applySaleCents(quote.perSeatCents, percent)
    const proCents = licenseOfferPriceCents(LICENSE_OFFERS.permanent, region)
    const fullLocal = pricing.sale
      ? pricing.sale.regular.permanentPriceMajor
      : pricing.permanentPriceMajor
    const localized =
      pricing.isLocalized && pricing.currency !== "usd" && fullLocal > 0
    const usdPerUnit = localized ? proCents / 100 / fullLocal : 0
    const money = (cents: number) => {
      if (!localized) {
        const major = cents / 100
        return {
          major,
          formatted: formatMoney(major, "usd", pricing.locale || "en-US"),
        }
      }
      const major = convertUsdCentsWithRate(cents, pricing.currency, usdPerUnit)
      return {
        major,
        formatted: formatMoney(major, pricing.currency, pricing.locale),
      }
    }
    // 3, 5 and 10 Macs are listed prices: take those as they are, so
    // converting twice can't leave this a cent away from them.
    const listed = listedPrice(pricing, quote.macs)
    const charge = listed
      ? { major: listed.major, formatted: listed.price }
      : money(chargeCents)
    const list = money(listCents)
    const saveCents = Math.max(0, listCents - chargeCents)
    const save = money(saveCents)
    // A sale takes the same share off every count, so the saving per Mac
    // is the same before and after it.
    const savePercent =
      quote.macs > MACS_PER_KEY && three.chargeCents > 0
        ? Math.round(
            (1 -
              quote.chargeCents /
                quote.macs /
                (three.chargeCents / three.macs)) *
              100
          )
        : 0
    return {
      macs: quote.macs,
      extra: quote.extra,
      currency: localized ? pricing.currency : "usd",
      locale: pricing.locale || "en-US",
      chargeMajor: charge.major,
      charge: charge.formatted,
      regular:
        percent > 0
          ? ((pricing.sale
              ? listedPrice(pricing.sale.regular, quote.macs)?.price
              : null) ?? money(quote.chargeCents).formatted)
          : null,
      usdHint: localized
        ? localPriceHint(chargeCents)
        : null,
      listMajor: list.major,
      list: list.formatted,
      save: save.formatted,
      hasSave: saveCents > 0,
      perSeat: quote.extra > 0 ? money(perSeatCents).formatted : null,
      seatPercentOff: quote.seatPercentOff,
      perMac:
        listed?.perMac ??
        money(chargeCents / Math.max(1, quote.macs)).formatted,
      savePercent: savePercent >= MIN_SAVE_PERCENT_SHOWN ? savePercent : null,
      href: withPromo(
        `/api/checkout/create-session?offer=${macSeatOfferSlug(quote.keys, quote.extra)}`,
        checkoutUrl
      ),
      saleLabel: pricing.sale
        ? `${pricing.sale.name} · ${pricing.sale.percentOff}% off`
        : null,
    }
  }, [checkoutUrl, extra, keys, pricing])
}

export function useMacSeatSummary(
  keys: KeyCount,
  extra: number,
  checkoutUrl: string
) {
  return usePresentedSeat(keys, extra, checkoutUrl)
}

/** "1 Mac" / "44 Macs". */
export function macsLabel(macs: number): string {
  return macs === 1 ? "1 Mac" : `${macs} Macs`
}

const PAGE_STEP = 10

/**
 * The Mac-count slider, 1 Mac per step from `min` to `max`. The track
 * carries a dot every 2 Macs from `min`; the knob shows the count. It is a
 * custom control (a native range can't put the number in its thumb), so it
 * carries the ARIA slider pattern itself.
 */
export function MacSeatPicker({
  macs,
  min,
  max,
  onChange,
  valueText,
  label = "Number of Macs",
  className,
}: {
  macs: number
  min: number
  max: number
  onChange: (macs: number) => void
  /** Read out with the count, e.g. "44 Macs, ₹3,859.24". */
  valueText?: string
  label?: string
  className?: string
}) {
  const trackRef = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)
  const labelId = useId()
  const span = Math.max(1, max - min)
  const value = Math.min(max, Math.max(min, macs))
  const fraction = (value - min) / span

  const dots = useMemo(() => {
    const list: number[] = []
    for (let stop = min; stop <= max; stop += 2) list.push(stop)
    return list
  }, [min, max])

  const set = useCallback(
    (next: number) => {
      const clamped = Math.min(max, Math.max(min, Math.round(next)))
      if (clamped !== value) onChange(clamped)
    },
    [max, min, onChange, value]
  )

  const fromPointer = (clientX: number) => {
    const track = trackRef.current
    if (!track) return
    const rect = track.getBoundingClientRect()
    if (rect.width <= 0) return
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width))
    set(min + ratio * span)
  }

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    dragging.current = true
    event.currentTarget.setPointerCapture(event.pointerId)
    event.currentTarget.focus({ preventScroll: true })
    fromPointer(event.clientX)
  }

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (dragging.current) fromPointer(event.clientX)
  }

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    dragging.current = false
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const moves: Record<string, number> = {
      ArrowRight: value + 1,
      ArrowUp: value + 1,
      ArrowLeft: value - 1,
      ArrowDown: value - 1,
      PageUp: value + PAGE_STEP,
      PageDown: value - PAGE_STEP,
      Home: min,
      End: max,
    }
    const next = moves[event.key]
    if (next === undefined) return
    event.preventDefault()
    set(next)
  }

  return (
    <div className={cn("font-system", className)}>
      <span id={labelId} className="sr-only">
        {label}
      </span>
      <div
        role="slider"
        tabIndex={0}
        aria-labelledby={labelId}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={valueText ?? macsLabel(value)}
        aria-orientation="horizontal"
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={() => {
          dragging.current = false
        }}
        // Half the knob each side: its centre spans the track and its edge
        // stops at the column's.
        className="group relative cursor-pointer touch-pan-y px-4 py-1 outline-none select-none"
      >
        <div ref={trackRef} className="relative h-8">
          <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 overflow-hidden rounded-full bg-paper-sunk">
            <div
              className="h-full rounded-full bg-action"
              style={{ width: `${fraction * 100}%` }}
            />
          </div>
          {/* A dot every 2 Macs: white on the filled part, grey after it. */}
          <div aria-hidden className="pointer-events-none absolute inset-0">
            {dots.map((stop) => (
              <span
                key={stop}
                className={cn(
                  "absolute top-1/2 size-[3px] -translate-x-1/2 -translate-y-1/2 rounded-full",
                  stop <= value ? "bg-white/75" : "bg-ink-faint/45"
                )}
                style={{ left: `${((stop - min) / span) * 100}%` }}
              />
            ))}
          </div>
          <span
            aria-hidden
            className="pointer-events-none absolute top-1/2 flex size-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-paper text-[12px] leading-none font-bold tracking-[-0.01em] text-ink-strong tabular-nums shadow-[0_0_0_0.5px_rgb(0_0_0/0.14),0_2px_6px_rgb(0_0_0/0.22)] group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-action group-focus-visible:outline-solid"
            style={{ left: `${fraction * 100}%` }}
          >
            {value}
          </span>
        </div>
      </div>
      <div
        aria-hidden
        className="flex justify-between px-4 text-fine text-ink-faint tabular-nums"
      >
        <span className="-translate-x-1/2">{min}</span>
        <span className="translate-x-1/2">{max}</span>
      </div>
    </div>
  )
}
