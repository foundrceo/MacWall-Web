import type { Metadata } from "next"
import { Suspense } from "react"

import {
  CheckoutContinue,
  ContinueOpening,
} from "./_components/continue.client"

export const metadata: Metadata = {
  title: "Continue to checkout",
  robots: { index: false, follow: false },
  // Email links put the buyer's email in the URL; don't leak it via Referer.
  referrer: "no-referrer",
}

export default function CheckoutContinuePage() {
  return (
    <Suspense fallback={<ContinueOpening />}>
      <CheckoutContinue />
    </Suspense>
  )
}
