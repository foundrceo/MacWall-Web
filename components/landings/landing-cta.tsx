import type { ReactNode } from "react"

import { CtaBand } from "@/components/product/cta-band"
import { macwall } from "@/lib/macwall-site"

/**
 * The closing call to action on the landing pages: CtaBand with the legacy
 * pages' labels ("Download for Mac" on Macs, "Send to my Mac" elsewhere,
 * "View pricing") and their analytics location. `secondary` adds links
 * under the requirements line (the legacy action row's extra links).
 */
export function LandingCta({
  location,
  tone,
  pricing = true,
  secondary,
}: {
  location: string
  tone: "light" | "alt" | "dark"
  /** false hides the "View pricing" link. */
  pricing?: boolean
  secondary?: ReactNode
}) {
  return (
    <CtaBand
      title={`Try ${macwall.name} on your Mac.`}
      location={location}
      tone={tone}
      primaryLabel="Download for Mac"
      pricing={pricing ? { label: "View pricing" } : false}
    >
      {secondary ? (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
          {secondary}
        </div>
      ) : null}
    </CtaBand>
  )
}
