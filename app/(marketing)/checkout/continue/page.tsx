import type { Metadata } from "next"

import MarketingCheckoutContinue from "@/components/macwall-marketing/marketing-checkout-continue"

export const metadata: Metadata = {
  title: "Continue to checkout",
  robots: { index: false, follow: false },
  // Email links put the buyer's email in the URL; don't leak it via Referer.
  referrer: "no-referrer",
}

export default function CheckoutContinuePage() {
  return <MarketingCheckoutContinue />
}
