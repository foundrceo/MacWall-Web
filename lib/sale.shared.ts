import type { PricingRegion } from "@/lib/license/offers.shared"

/** Browser timezone, so checkout can end the sale on that visitor's clock. */
export const SALE_TIME_ZONE_COOKIE = "mw_tz"

/**
 * Sitewide sales, per pricing region. While one runs for a region, every
 * price that region sees shows the discount and Stripe Checkout applies
 * `code` on its own (unless the buyer brings a bigger code). The Stripe
 * promotion code expires with the sale, so a stale page can't undercharge
 * for long, and a stated deadline is a real one.
 *
 * To run another sale: create the coupon + promotion code in Stripe (the
 * code expires at 12:00 UTC on `endsOn`, when that day has started in the last
 * time zone), add an entry here, and add the code to `CONVERSION_PROMO_CODES`
 * if email links carry it. Overlapping entries for one region: the first wins.
 */
export type SiteSaleTheme = "black-friday" | "christmas" | "new-year"

/** A new name and look from a day on, in the same sale: same code, same end. */
export type SiteSalePhase = {
  /** The calendar day (YYYY-MM-DD) it starts, at midnight on the visitor's clock. */
  from: string
  name: string
  theme: SiteSaleTheme
}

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
  /**
   * The calendar day (YYYY-MM-DD) whose first midnight ends the sale on a
   * visitor's own clock. `endsAt` is that midnight in US Pacific, used when
   * the visitor's zone isn't known.
   */
  endsOn: string
  /** Human end date for copy, e.g. "Dec 1". */
  endsLabel: string
  /** The steps of the price ladder it runs on, or "all" of them. */
  regions: readonly PricingRegion[] | "all"
  /** Look of the banner and sale accents. */
  theme: SiteSaleTheme
  /** Later names and looks, oldest first. `name` and `theme` are the first. */
  phases?: readonly SiteSalePhase[]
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
    endsOn: "2026-12-01",
    endsLabel: "Dec 1",
    regions: "all",
    theme: "black-friday",
  },
  {
    // Christmas Sale through Dec 25, New Year Sale from Dec 26 to Dec 31.
    id: "holiday-sale-2026",
    name: "Christmas Sale",
    code: "HOLIDAY30",
    percentOff: 30,
    startsAt: "2026-12-20T00:00:00Z",
    // 12:00am US Pacific, the moment Dec 31 is over.
    endsAt: "2027-01-01T08:00:00Z",
    endsOn: "2027-01-01",
    endsLabel: "Dec 31",
    regions: "all",
    theme: "christmas",
    phases: [{ from: "2026-12-26", name: "New Year Sale", theme: "new-year" }],
  },
]

type SaleWindow = Pick<SiteSale, "startsAt" | "endsAt"> &
  Partial<Pick<SiteSale, "endsOn">>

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
  sale: SaleWindow | null | undefined,
  now: number = Date.now(),
  timeZone?: string | null
): boolean {
  if (!sale) return false
  return now >= Date.parse(sale.startsAt) && now < saleEndMs(sale, timeZone)
}

/**
 * When a sale ends for a visitor, as a UTC timestamp: the first midnight of
 * `endsOn` on their clock, or `endsAt` when their zone isn't known.
 */
export function saleEndMs(
  sale: Pick<SaleWindow, "endsAt" | "endsOn">,
  timeZone?: string | null
): number {
  const zone = normalizeTimeZone(timeZone)
  return zone && sale.endsOn
    ? localDayStartMs(sale.endsOn, zone)
    : Date.parse(sale.endsAt)
}

/** Whether a promotion code belongs to a sitewide sale, past or present. */
export function isSiteSaleCode(code: string | null | undefined): boolean {
  return SITE_SALES.some((sale) => sale.code === code)
}

/** When a phase starts for a visitor (US Pacific when their zone isn't known). */
export function salePhaseStartMs(
  phase: Pick<SiteSalePhase, "from">,
  timeZone?: string | null
): number {
  return localDayStartMs(
    phase.from,
    normalizeTimeZone(timeZone) ?? "America/Los_Angeles"
  )
}

/**
 * When the name showing at `now` ends for a visitor: the next phase's start,
 * or the end of the sale. The banner's countdown runs to this.
 */
export function salePhaseEndMs(
  sale: SiteSale,
  now: number = Date.now(),
  timeZone?: string | null
): number {
  const next = (sale.phases ?? [])
    .map((phase) => salePhaseStartMs(phase, timeZone))
    .filter((start) => start > now)
  return Math.min(saleEndMs(sale, timeZone), ...next)
}

/** The sale under the name and look it has at `now` on the visitor's clock. */
export function saleInPhase<T extends SiteSale>(
  sale: T,
  now: number = Date.now(),
  timeZone?: string | null
): T {
  const phase = sale.phases?.findLast(
    (item) => now >= salePhaseStartMs(item, timeZone)
  )
  return phase ? { ...sale, name: phase.name, theme: phase.theme } : sale
}

/** The sale running right now for a pricing region, if any. */
export function activeSiteSale(
  region: PricingRegion,
  now: number = Date.now(),
  timeZone?: string | null
): SiteSale | null {
  const sale = SITE_SALES.find(
    (item) =>
      (item.regions === "all" || item.regions.includes(region)) &&
      isSaleLive(item, now, timeZone)
  )
  return sale ? saleInPhase(sale, now, timeZone) : null
}

/** True while any region has a sale (reserves the banner slot). */
export function anySiteSaleLive(now: number = Date.now()): boolean {
  return SITE_SALES.some((sale) => isSaleLive(sale, now))
}

/**
 * 12:00am on `day` (YYYY-MM-DD) in `timeZone`, as a UTC timestamp: the
 * moment that day starts on that region's clock.
 */
export function localDayStartMs(day: string, timeZone: string): number {
  const desired = Date.parse(`${day}T00:00:00Z`)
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
 * Time left until `endsAt` (ISO or ms), in whole seconds: "11d 02h 23m 46s",
 * then "02h 23m 46s" on the last day. Null once that instant has passed.
 */
export function formatSaleRemaining(
  endsAt: string | number,
  now: number = Date.now()
): string | null {
  const end = typeof endsAt === "number" ? endsAt : Date.parse(endsAt)
  if (!Number.isFinite(end)) return null
  const ms = end - now
  if (ms <= 0) return null
  const total = Math.floor(ms / 1000)
  const days = Math.floor(total / 86400)
  const hours = Math.floor((total % 86400) / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60
  const pad = (n: number) => String(n).padStart(2, "0")
  if (days > 0) {
    return `${days}d ${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`
  }
  if (hours > 0) return `${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`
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
