import type Stripe from "stripe"

/**
 * Stripe Tax for MacWall Checkout, off by default.
 *
 * Set STRIPE_AUTOMATIC_TAX=true only after OG APPS LLC holds registrations
 * (added in Stripe → Tax → Registrations, or a merchant of record is in place).
 * Stripe Tax only charges tax where a registration exists, so turning this on
 * early is harmless for amounts but makes Checkout ask for a full address.
 */
export function stripeAutomaticTaxEnabled(
  env: Record<string, string | undefined> = process.env
): boolean {
  return env.STRIPE_AUTOMATIC_TAX?.trim().toLowerCase() === "true"
}

/** Extra Checkout Session params when Stripe Tax is on, else nothing. */
export function checkoutTaxParams(
  enabled: boolean = stripeAutomaticTaxEnabled()
): Partial<Stripe.Checkout.SessionCreateParams> {
  if (!enabled) return {}
  return {
    automatic_tax: { enabled: true },
    // Business buyers can enter a VAT/GST ID, so EU/UK B2B sales reverse-charge.
    tax_id_collection: { enabled: true },
  }
}
