/**
 * Where the visitor's own pricing is cached in the browser, shared by the
 * head script (components/pricing/pricing-state-script.tsx) and
 * MarketingPricingProvider (components/pricing/pricing-context.client.tsx).
 */
/**
 * v6: the 2026-12-13 price ladder; older entries carry retired tier names.
 * v8: the New Year Sale runs to Jan 3; older entries end it on Dec 31.
 */
export const PRICING_CACHE_KEY = "macwall-marketing-pricing-v8"
