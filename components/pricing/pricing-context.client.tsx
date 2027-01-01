"use client"

import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useState,
  type ReactNode,
} from "react"

import { PRICING_CACHE_KEY } from "@/lib/pricing/pricing-cache"
import { getVisitorCountry } from "@/lib/geo/country-client"
import { pricingRegionForCountry } from "@/lib/pricing/ppp-regions"
import {
  activeSiteSale,
  checkoutSaleTimeZone,
  saleEndMs,
  saleInPhase,
  salePhaseStartMs,
} from "@/lib/sale.shared"
import {
  buildDefaultMarketingPricing,
  pricingWithSale,
  type MarketingPricing,
} from "@/lib/pricing/marketing-pricing"

const MarketingPricingContext = createContext<MarketingPricing>(
  buildDefaultMarketingPricing()
)

/** Layout effect on the client, passive effect on the server (SSR-safe). */
const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect

/** How long to wait for `/api/pricing` before keeping default USD. */
const PRICING_FETCH_TIMEOUT_MS = 3000

/** Local cache freshness: fetch again only after expiry or country change. */
const PRICING_CACHE_TTL_MS = 24 * 60 * 60 * 1000
/** Same-session refetch guard: provider remounts reuse memory first. */
const PRICING_MEMORY_TTL_MS = 5 * 60 * 1000

type CachedPricing = {
  at: number
  pricing: MarketingPricing
}

let memoryCache: CachedPricing | null = null
let inflightFetch: Promise<MarketingPricing | null> | null = null

/**
 * The sale id this country should see right now. A cached price from before
 * a sale started, ended or changed (a new `SITE_SALES` entry) no longer
 * matches it, so it is dropped and fetched again instead of living out its
 * 24h TTL at the wrong price.
 */
function expectedSaleId(country: string): string | null {
  const sale = activeSiteSale(
    pricingRegionForCountry(country),
    Date.now(),
    checkoutSaleTimeZone({ country })
  )
  return sale?.id ?? null
}

function isFresh(entry: CachedPricing | null, ttlMs: number): boolean {
  const country = getVisitorCountry()
  return (
    entry !== null &&
    typeof entry.at === "number" &&
    Date.now() - entry.at >= 0 &&
    Date.now() - entry.at < ttlMs &&
    !!country &&
    entry.pricing?.country === country &&
    !!entry.pricing &&
    typeof entry.pricing.permanentPrice === "string" &&
    (entry.pricing.sale?.id ?? null) === expectedSaleId(country)
  )
}

function readCachedPricing(): MarketingPricing | null {
  // Prerender-safe: storage only exists in the browser.
  if (typeof window === "undefined") return null
  // Same session first: no storage I/O, no serialization cost.
  if (isFresh(memoryCache, PRICING_MEMORY_TTL_MS)) {
    return (memoryCache as CachedPricing).pricing
  }
  try {
    const raw = window.localStorage.getItem(PRICING_CACHE_KEY)
    if (!raw) return null
    const entry = JSON.parse(raw) as CachedPricing
    if (!isFresh(entry, PRICING_CACHE_TTL_MS)) return null
    memoryCache = entry
    return entry.pricing
  } catch {
    return null
  }
}

function writeCachedPricing(pricing: MarketingPricing) {
  const entry: CachedPricing = { at: Date.now(), pricing }
  memoryCache = entry
  try {
    window.localStorage.setItem(PRICING_CACHE_KEY, JSON.stringify(entry))
  } catch {
    // Private mode etc.: pricing still works, just not cached.
  }
}

/** The request PricingStateScript started before React loaded, if any. */
function takeEarlyFetch(): Promise<MarketingPricing | null> | null {
  if (typeof window === "undefined") return null
  const slot = window as { __mwPricingFetch?: Promise<MarketingPricing | null> }
  const early = slot.__mwPricingFetch
  if (!early) return null
  delete slot.__mwPricingFetch
  return early
}

async function fetchPricing(): Promise<MarketingPricing | null> {
  // Dedupe concurrent mounts (StrictMode, fast remounts) into one request.
  if (!inflightFetch) {
    const early = takeEarlyFetch()
    inflightFetch = (async () => {
      try {
        // The head script's request, started before React loaded.
        const head = early ? await early : null
        if (head?.permanentPrice) return head
        // Pass the cookie country when present; otherwise the API resolves geo
        // itself (headers / IP / localhost egress).
        const country = getVisitorCountry()
        const qs = country ? `?c=${encodeURIComponent(country)}` : ""
        const res = await fetch(`/api/pricing${qs}`, {
          credentials: "same-origin",
          headers: { Accept: "application/json" },
          cache: "no-store",
          signal: AbortSignal.timeout(PRICING_FETCH_TIMEOUT_MS),
        })
        if (!res.ok) return null
        const data = (await res.json()) as MarketingPricing
        return data?.permanentPrice ? data : null
      } catch {
        // Timeout / offline: caller keeps SSR/default pricing.
        return null
      } finally {
        inflightFetch = null
      }
    })()
  }
  return inflightFetch
}

export function MarketingPricingProvider({
  pricing: initialPricing,
  fallback,
  children,
}: Readonly<{
  pricing?: MarketingPricing
  /** The default pricing this HTML was rendered with. A saved page can be
   * older than a sale's start or rename, so the browser must not work it out
   * from its own clock for the first render. */
  fallback?: MarketingPricing
  children: ReactNode
}>) {
  // First paint shows default USD to match SSR. A cached regional price swaps
  // in before paint, then a background fetch corrects it if stale.
  const [pricing, setPricing] = useState<MarketingPricing>(
    () => initialPricing ?? fallback ?? buildDefaultMarketingPricing()
  )


  // Apply the cached price before paint so return visitors don't see a flash.
  useIsomorphicLayoutEffect(() => {
    if (initialPricing) return
    const cached = readCachedPricing()
    if (cached) setPricing(cached)
  }, [initialPricing])

  // No fresh cache: fetch (or pick up the head script's request).
  useEffect(() => {
    if (initialPricing) return
    let cancelled = false
    if (readCachedPricing()) return
    const load = async () => {
      const data = await fetchPricing()
      if (cancelled) return
      if (data) {
        setPricing(data)
        writeCachedPricing(data)
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [initialPricing])


  // `/api/pricing` ends a sale without knowing this clock, and checkout goes by
  // this clock. Where the sale is still on here (Hawaii, or a Mac in India set
  // to US time), keep showing the price checkout still gives.
  const [kept, setKept] = useState<MarketingPricing | null>(null)
  useIsomorphicLayoutEffect(() => {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone
    const live =
      pricing.sale || !pricing.country
        ? null
        : activeSiteSale(pricing.region, Date.now(), zone)
    setKept(live ? pricingWithSale(pricing, live) : null)
  }, [pricing])
  const shown = kept ?? pricing

  // Prices are cached (CDN, localStorage, prerendered HTML), so the sale can
  // outlive its window there. It ends at the sale's last midnight on this
  // device's clock (`saleEndMs`), the same moment the ribbon goes away. The first render trusts
  // the server data so hydration matches; this swaps to full price before paint.
  // A sale with phases also takes its next name at midnight on this clock.
  const [saleEnded, setSaleEnded] = useState(false)
  const [phased, setPhased] = useState<MarketingPricing | null>(null)
  const sale = shown.sale
  useIsomorphicLayoutEffect(() => {
    if (!sale) return
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone
    try {
      document.cookie = `mw_tz=${encodeURIComponent(zone)}; path=/; max-age=86400; samesite=lax`
    } catch {
      // Storage blocked: checkout still has the India country fallback.
    }
    let timer = 0
    const update = () => {
      window.clearTimeout(timer)
      const now = Date.now()
      const end = saleEndMs(sale, zone)
      if (now >= end) {
        setSaleEnded(true)
        return
      }
      const current = saleInPhase(sale, now, zone)
      setPhased(current === sale ? null : { ...shown, sale: current })
      const next = Math.min(
        end,
        ...(sale.phases ?? [])
          .map((phase) => salePhaseStartMs(phase, zone))
          .filter((at) => at > now)
      )
      // setTimeout can't wait longer than about 24 days.
      if (next - now < 2 ** 31) timer = window.setTimeout(update, next - now)
    }
    update()
    // A Mac asleep at midnight fires its timers late: look again on waking.
    document.addEventListener("visibilitychange", update)
    return () => {
      document.removeEventListener("visibilitychange", update)
      window.clearTimeout(timer)
    }
  }, [sale, shown])
  const value =
    sale && saleEnded
      ? sale.regular
      : sale && phased?.sale?.id === sale.id
        ? phased
        : shown

  return (
    <MarketingPricingContext.Provider value={value}>
      {children}
    </MarketingPricingContext.Provider>
  )
}

export function useMarketingPricing(): MarketingPricing {
  return useContext(MarketingPricingContext)
}
