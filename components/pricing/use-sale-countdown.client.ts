"use client"

import { useEffect, useState } from "react"

import {
  formatSaleRemaining,
  salePhaseEndMs,
  type SiteSale,
} from "@/lib/sale.shared"

export type SaleCountdown = {
  /** "5d 12h 40m 10s". */
  left: string
  /** Under 24 hours to go. */
  lastDay: boolean
  /** The last day on this clock, e.g. "December 25". */
  endsOn: string
}

const DAY_MS = 24 * 60 * 60 * 1000

/**
 * The live countdown to the end of the sale being shown (Christmas Sale: the
 * end of Dec 25; New Year Sale: the end of Dec 31), on this visitor's clock,
 * ticking every second. Null until the page has hydrated: the server can't
 * know their clock.
 */
export function useSaleCountdown(sale: SiteSale | null): SaleCountdown | null {
  const [countdown, setCountdown] = useState<SaleCountdown | null>(null)
  useEffect(() => {
    if (!sale) return
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone
    const tick = () => {
      const now = Date.now()
      // Asked again every second: at zero the next sale's end takes over.
      const end = salePhaseEndMs(sale, now, zone)
      const left = formatSaleRemaining(end, now)
      setCountdown(
        left
          ? {
              left,
              lastDay: end - now < DAY_MS,
              endsOn: new Date(end - 1).toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
              }),
            }
          : null
      )
    }
    tick()
    const timer = window.setInterval(tick, 1000)
    return () => window.clearInterval(timer)
  }, [sale])
  return countdown
}
