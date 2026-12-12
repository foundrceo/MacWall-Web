/**
 * Where the visitor's own pricing is cached in the browser, shared by the
 * head script (components/pricing/pricing-state-script.tsx) and
 * MarketingPricingProvider (components/pricing/pricing-context.client.tsx).
 */
/** v6: the 2026-12-13 price ladder; older entries carry retired tier names. */
export const PRICING_CACHE_KEY = "macwall-marketing-pricing-v6"

/** Longest a price stays hidden if /api/pricing never answers. */
export const PRICING_REVEAL_FALLBACK_MS = 3500
