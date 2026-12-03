import type Stripe from "stripe"

/**
 * How MacWall Checkout handles sales tax / VAT / GST.
 *
 * - "off" (default): no tax, Adaptive Pricing on. Same as before.
 * - "managed_payments" (STRIPE_MANAGED_PAYMENTS=true): Stripe is the merchant
 *   of record and calculates, collects, files and remits tax in 80+ countries.
 *   Needs Managed Payments accepted in Dashboard → Settings → Managed Payments,
 *   and an eligible product tax code on every MacWall product.
 * - "stripe_tax" (STRIPE_AUTOMATIC_TAX=true): OG APPS LLC stays the seller;
 *   Stripe Tax charges tax only where a registration exists.
 *
 * Managed Payments wins if both flags are set: it does tax itself and rejects
 * `automatic_tax` / `tax_id_collection`.
 */
export type CheckoutTaxMode = "off" | "stripe_tax" | "managed_payments"

type Env = Record<string, string | undefined>

function flagOn(value: string | undefined): boolean {
  return value?.trim().toLowerCase() === "true"
}

export function checkoutTaxMode(env: Env = process.env): CheckoutTaxMode {
  if (flagOn(env.STRIPE_MANAGED_PAYMENTS)) return "managed_payments"
  if (flagOn(env.STRIPE_AUTOMATIC_TAX)) return "stripe_tax"
  return "off"
}

/**
 * Checkout Session params for the tax mode. Includes Adaptive Pricing because
 * Managed Payments turns it on itself and rejects the parameter.
 */
export function checkoutTaxParams(
  mode: CheckoutTaxMode = checkoutTaxMode()
): Partial<Stripe.Checkout.SessionCreateParams> {
  switch (mode) {
    case "managed_payments":
      return { managed_payments: { enabled: true } }
    case "stripe_tax":
      return {
        adaptive_pricing: { enabled: true },
        automatic_tax: { enabled: true },
        // Business buyers can enter a VAT/GST ID, so EU/UK B2B sales reverse-charge.
        tax_id_collection: { enabled: true },
      }
    case "off":
      return { adaptive_pricing: { enabled: true } }
  }
}

/**
 * Tax code for products created inline at checkout (custom Mac-seat quotes).
 * Catalog products carry their own code in Stripe. Defaults to the code the
 * MacWall catalog products use today; override with STRIPE_MACWALL_TAX_CODE
 * once the adviser picks the final one (it must be "Eligible for Managed
 * Payments" in the Dashboard when that mode is on).
 */
export function inlineProductTaxCode(
  mode: CheckoutTaxMode = checkoutTaxMode(),
  env: Env = process.env
): string | undefined {
  if (mode === "off") return undefined
  return env.STRIPE_MACWALL_TAX_CODE?.trim() || "txcd_10103001"
}
