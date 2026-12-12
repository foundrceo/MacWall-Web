import type { Metadata } from "next"
import { Suspense } from "react"

import { macwall, macwallActivatePath } from "@/lib/macwall-site"
import { canonicalSitePath } from "@/lib/site-url"

import {
  ActivateFallback,
  ActivateRedirect,
} from "./_components/activate.client"

export const metadata: Metadata = {
  title: "Activate MacWall Pro",
  description: `Open ${macwall.name} and activate Pro instantly after checkout.`,
  alternates: { canonical: canonicalSitePath(macwallActivatePath) },
  robots: { index: false, follow: false },
  // License keys can be in the URL; don't leak them via Referer.
  referrer: "no-referrer",
}

export default function ActivatePage() {
  return (
    <Suspense fallback={<ActivateFallback />}>
      <ActivateRedirect />
    </Suspense>
  )
}
