/**
 * What the site says about tax, currency and payment, in one place so no page
 * drifts from the real checkout. Checked on 2026-12-31 against the last 400
 * paid Checkout Sessions and Stripe's docs:
 *
 * - Checkout runs on Stripe Managed Payments: Stripe is the merchant of record
 *   (buyers see its Link brand), works out tax from the billing location and
 *   adds it ON TOP of the price where it applies. India, the UK, the EU,
 *   Australia, Canada and about half of US orders paid tax; Mexico and Brazil
 *   didn't. Never write "no tax" or a tax rate.
 * - Adaptive Pricing shows most buyers their own currency at a rate that
 *   includes Stripe's conversion fee (`ADAPTIVE_PRICING_FEE`).
 *
 * If the tax setup changes in Stripe (say, to prices that include tax), change
 * these lines with it.
 */

/**
 * Stripe documents 2% to 4%, paid by the buyer inside the exchange rate. Paid
 * orders ran at about 4% over Stripe's base rate in INR, EUR, GBP and CAD, so
 * the estimate uses the top: checkout shouldn't open higher than the site.
 */
export const ADAPTIVE_PRICING_FEE = 0.04

/** Beside every price that has a Buy button. */
export const TAX_SHORT = "Plus tax where it applies"

export const TAX_SENTENCE =
  "Sales tax, VAT or GST is added at checkout where it applies, based on your billing location."

export const TOTAL_SENTENCE =
  "You see the full total, tax included, before you pay."

export const CURRENCY_SENTENCE =
  "Prices are set in US dollars. A price in your own currency is an estimate; checkout sets the exact amount at Stripe's rate, which includes its conversion fee."

export const PAYMENT_METHODS_SENTENCE =
  "Pay by card, or with Apple Pay, Google Pay or Link where your device and country support them. Some countries also get local methods, such as UPI in India, Cash App Pay in the US, Pix in Brazil and Bancontact in Belgium."

/** Under a local-currency price, always with `TAX_SHORT` near it. */
export function localPriceHint(usdCents: number): string {
  return `Estimate of $${(usdCents / 100).toFixed(2)} USD`
}
