import {
  checkoutAddonAmount,
  licenseOfferPriceCents,
  LICENSE_OFFERS,
  type LicenseOfferSlug,
  type PricingRegion,
} from "@/lib/license/offers.shared"

/** Macs included before any extra seats. Matches the Pro license. */
export const MACS_PER_KEY = LICENSE_OFFERS.permanent.maxDevices

export const KEY_CHOICES = [
  { keys: 1, percentOff: 0, label: "Standard" },
  { keys: 2, percentOff: 15, label: "Save 15%" },
  { keys: 3, percentOff: 15, label: "Save 15%" },
  { keys: 4, percentOff: 15, label: "Save 15%" },
  { keys: 5, percentOff: 25, label: "Save 25%" },
] as const

export type KeyCount = (typeof KEY_CHOICES)[number]["keys"]

/**
 * Extra Macs on one license. 3 + 96 = 99, the most the pricing card offers.
 * The license system itself still allows 100.
 */
export const MAX_EXTRA_SEATS = 96
export const MAX_LICENSE_MACS = 100
/** Extra Macs where the per-Mac price finishes easing to 21% off. */
const SEAT_DISCOUNT_FULL_AT = 50

/** At the top of the slider, seats past the 10-Mac pack are this much off. */
const TOP_SEAT_DISCOUNT = 0.21

export type MacSeatQuote = {
  keys: KeyCount
  extra: number
  macs: number
  /** Full price of the keys, before the 15/25% key discount. */
  keyListCents: number
  keyChargeCents: number
  /** Extra seats priced at the first-seat rate, before volume pricing. */
  seatListCents: number
  seatChargeCents: number
  /** What Stripe charges before a sitewide sale code. */
  listCents: number
  chargeCents: number
  keyPercentOff: number
  /** Volume discount on seats, 0 when there are none. */
  seatPercentOff: number
  /** Charged cents for one extra Mac, after the volume price. */
  perSeatCents: number
}

type SeatRates = {
  baseCents: number
  /** Each of the first two extra Macs. Two of them equal the Pro → Pro+ upgrade. */
  firstSeatCents: number
  /** Each Mac after that, through the 10-Mac pack. Five of them equal the add-on. */
  nextSeatCents: number
}

function seatRates(region: PricingRegion): SeatRates {
  const firstPair = checkoutAddonAmount("upgradeProPlus", region)
  const nextFive = checkoutAddonAmount("addon5Macs", region)
  return {
    baseCents: licenseOfferPriceCents(LICENSE_OFFERS.permanent, region),
    firstSeatCents: firstPair / 2,
    nextSeatCents: nextFive / 5,
  }
}

/**
 * One Mac a buyer can share with a friend, on a license of 10 Macs or more.
 * Applied once. The charge does not change. Buying extra Pro licenses does
 * not add this.
 */
export function freeKeyBonusMacs(_keys: number, macs: number): number {
  if (macs < 10) return 0
  return Math.max(0, Math.min(1, MAX_LICENSE_MACS - macs))
}

export function isKeyCount(value: number): value is KeyCount {
  return KEY_CHOICES.some((choice) => choice.keys === value)
}

/** Most extra Macs this key count can add without passing 100 Macs. */
export function maxExtraSeats(keys: KeyCount): number {
  const room = Math.floor(MAX_LICENSE_MACS / keys) - MACS_PER_KEY
  return Math.max(0, Math.min(MAX_EXTRA_SEATS, room))
}

/**
 * Seats on one key.
 * 0 extra = Pro. 2 extra = Pro+. 7 extra = the 10-Mac pack.
 * Past that, the per-Mac price eases down, 21% off at +50, and stays
 * there through 99 Macs.
 */
function seatChargeForOneKey(extra: number, rates: SeatRates): number {
  if (extra <= 0) return 0
  if (extra <= 2) return extra * rates.firstSeatCents
  const throughPack =
    2 * rates.firstSeatCents + Math.min(extra - 2, 5) * rates.nextSeatCents
  if (extra <= 7) return throughPack
  const beyond = extra - 7
  const eased = Math.min(beyond, SEAT_DISCOUNT_FULL_AT - 7)
  const span = SEAT_DISCOUNT_FULL_AT - 7
  const discount = (eased / span) * TOP_SEAT_DISCOUNT
  const easedCharge = Math.round(eased * rates.nextSeatCents * (1 - discount))
  const rest = beyond - eased
  const restCharge = Math.round(
    rest * rates.nextSeatCents * (1 - TOP_SEAT_DISCOUNT)
  )
  return throughPack + easedCharge + restCharge
}

export function quoteMacSeats(
  keys: KeyCount,
  extra: number,
  region: PricingRegion
): MacSeatQuote {
  const choice = KEY_CHOICES.find((item) => item.keys === keys) ?? KEY_CHOICES[0]
  const clamped = Math.min(Math.max(0, Math.trunc(extra)), maxExtraSeats(choice.keys))
  const rates = seatRates(region)
  const macs = choice.keys * (MACS_PER_KEY + clamped)
  const keyListCents = choice.keys * rates.baseCents
  const keyChargeCents =
    keyListCents - Math.round((keyListCents * choice.percentOff) / 100)
  const seatListCents = choice.keys * clamped * rates.firstSeatCents
  const seatChargeCents = choice.keys * seatChargeForOneKey(clamped, rates)
  const seatPercentOff =
    seatListCents > 0
      ? Math.round((1 - seatChargeCents / seatListCents) * 100)
      : 0
  const perSeatCents =
    clamped > 0 ? Math.round(seatChargeCents / (choice.keys * clamped)) : rates.firstSeatCents

  return {
    keys: choice.keys,
    extra: clamped,
    macs,
    keyListCents,
    keyChargeCents,
    seatListCents,
    seatChargeCents,
    listCents: keyListCents + seatListCents,
    chargeCents: keyChargeCents + seatChargeCents,
    keyPercentOff: choice.percentOff,
    seatPercentOff,
    perSeatCents,
  }
}

/**
 * 1 key with 0, 2, or 7 extra Macs is an existing Stripe price
 * (Pro, Pro+, 10 Macs). Anything else is charged as its own amount.
 */
export function catalogOfferForMacSeats(
  quote: Pick<MacSeatQuote, "keys" | "extra">
): LicenseOfferSlug | null {
  if (quote.keys !== 1) return null
  if (quote.extra === 0) return "permanent"
  if (quote.extra === 2) return "permanent_5"
  if (quote.extra === 7) return "permanent_10"
  return null
}

export function macSeatOfferSlug(keys: KeyCount, extra: number): string {
  return `mac_seats_${keys}_${extra}`
}

/** `mac_seats_2_4` from a checkout link. Rejects counts the license cannot cover. */
export function parseMacSeatOffer(
  value: string | null | undefined
): { keys: KeyCount; extra: number } | null {
  const match = /^mac_seats_([1-5])_(\d{1,2})$/.exec(value?.trim() ?? "")
  if (!match) return null
  const keys = Number(match[1])
  const extra = Number(match[2])
  if (!isKeyCount(keys) || extra > maxExtraSeats(keys)) return null
  return { keys, extra }
}
