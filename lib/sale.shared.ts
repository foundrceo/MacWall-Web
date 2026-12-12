import type { PricingRegion } from "@/lib/license/offers.shared"

/** Browser timezone, so checkout can end the sale on that visitor's clock. */
export const SALE_TIME_ZONE_COOKIE = "mw_tz"

/**
 * Sitewide sales, per pricing region. While one runs for a region, every
 * price that region sees shows the discount and Stripe Checkout applies
 * `code` on its own (unless the buyer brings a bigger code). Each window
 * matches its Stripe promotion code's expiry, so a stale page can't
 * undercharge, and a stated deadline is a real one.
 *
 * To run another sale, create the coupon + promotion code in Stripe and
 * add an entry here. Overlapping entries for one region: the first wins.
 */
export type SiteSaleTheme = "black-friday"

export type SiteSale = {
  id: string
  /** Short label for banners and badges. */
  name: string
  /** Stripe promotion code (customer-facing). */
  code: string
  percentOff: number
  /** ISO timestamps (UTC). */
  startsAt: string
  endsAt: string
  /** Human end date for copy, e.g. "Dec 1". */
  endsLabel: string
  /** The steps of the price ladder it runs on, or "all" of them. */
  regions: readonly PricingRegion[] | "all"
  /** Look of the banner and sale accents. */
  theme: SiteSaleTheme
}

export const SITE_SALES: readonly SiteSale[] = [
  {
    id: "black-friday-2026",
    name: "Black Friday",
    code: "BLACKFRIDAY",
    percentOff: 30,
    startsAt: "2026-11-05T00:00:00Z",
    // 12:00am US Pacific, the moment Dec 1 starts. 1:30pm that day in India.
    endsAt: "2026-12-01T08:00:00Z",
    endsLabel: "Dec 1",
    regions: "all",
    theme: "black-friday",
  },
]

/**
 * A real IANA zone, or null. Anything else is ignored so a bad `tz`
 * cannot keep a finished sale alive.
 */
export function normalizeTimeZone(
  value: string | null | undefined
): string | null {
  const zone = value?.trim()
  if (!zone || zone.length > 80 || !/^[A-Za-z0-9_+/-]+$/.test(zone)) return null
  try {
    Intl.DateTimeFormat("en-US", { timeZone: zone }).format(0)
    return zone
  } catch {
    return null
  }
}

/**
 * Which clock decides whether the sale is still on.
 * The browser's zone wins. With no zone, India still ends at midnight
 * there; everywhere else falls back to the sale's own `endsAt`.
 */
export function checkoutSaleTimeZone(
  input: { timeZone?: string | null; country?: string | null }
): string | null {
  return (
    normalizeTimeZone(input.timeZone) ??
    (input.country?.trim().toUpperCase() === "IN" ? "Asia/Kolkata" : null)
  )
}

export function isSaleLive(
  sale: Pick<SiteSale, "startsAt" | "endsAt"> | null | undefined,
  now: number = Date.now(),
  timeZone?: string | null
): boolean {
  if (!sale) return false
  const start = Date.parse(sale.startsAt)
  const zone = timeZone ? normalizeTimeZone(timeZone) : null
  const end = zone ? localDecemberFirstStartMs(zone) : Date.parse(sale.endsAt)
  return now >= start && now < end
}

/** The sale running right now for a pricing region, if any. */
export function activeSiteSale(
  region: PricingRegion,
  now: number = Date.now(),
  timeZone?: string | null
): SiteSale | null {
  return (
    SITE_SALES.find(
      (sale) =>
        (sale.regions === "all" || sale.regions.includes(region)) && isSaleLive(sale, now, timeZone)
    ) ?? null
  )
}

/** True while any region has a sale (reserves the banner slot). */
export function anySiteSaleLive(now: number = Date.now()): boolean {
  return SITE_SALES.some((sale) => isSaleLive(sale, now))
}

/**
 * 12:00am on 1 Dec 2026 in `timeZone`, as a UTC timestamp. That is the
 * moment December 1 starts on that region's clock.
 */
export function localDecemberFirstStartMs(timeZone: string): number {
  const year = 2026
  const month = 12
  const day = 1
  const desired = Date.UTC(year, month - 1, day, 0, 0, 0)
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  })
  let utc = desired
  for (let i = 0; i < 3; i++) {
    const parts = formatter.formatToParts(new Date(utc))
    const get = (type: Intl.DateTimeFormatPartTypes) =>
      Number(parts.find((part) => part.type === type)?.value ?? "0")
    const hour = get("hour") === 24 ? 0 : get("hour")
    const asUtc = Date.UTC(
      get("year"),
      get("month") - 1,
      get("day"),
      hour,
      get("minute"),
      get("second")
    )
    const next = desired - (asUtc - utc)
    if (next === utc) break
    utc = next
  }
  return utc
}

/**
 * Hours left until `endsAt`, counted in whole seconds. Null once that
 * instant has passed. Hours are the total, not the remainder after days.
 * Hours are the total, not the remainder after days.
 */
export function formatSaleRemaining(
  endsAt: string,
  now: number = Date.now()
): string | null {
  const end = Date.parse(endsAt)
  if (!Number.isFinite(end)) return null
  const ms = end - now
  if (ms <= 0) return null
  const total = Math.floor(ms / 1000)
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60
  const pad = (n: number) => String(n).padStart(2, "0")
  if (hours > 0) return `${hours}h ${pad(minutes)}m ${pad(seconds)}s`
  return `${pad(minutes)}m ${pad(seconds)}s`
}

/**
 * USD cents after the sale discount. Rounds the same way Stripe rounds a
 * percent-off coupon (discount to the nearest cent), so the site and
 * Checkout show the same total.
 */
export function applySaleCents(cents: number, percentOff: number): number {
  if (percentOff <= 0) return cents
  return cents - Math.round((cents * percentOff) / 100)
}
