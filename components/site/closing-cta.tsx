import { AsciiWake } from "@/components/product/ascii-wake.client"
import { CtaBand } from "@/components/product/cta-band"
import { macwallMarketingCopy } from "@/lib/macwall-marketing-copy"
import { MARKETING_GET_PRO_CTA } from "@/lib/pricing/marketing-pricing"

import { ClosingCtaGate } from "./closing-cta-gate.client"

/**
 * Pages that end without the site-wide closing CTA: the legacy list (they
 * are the next step: thank-you, activate, open, tiktok) plus pages whose
 * rebuild already ends on their own closing band, so the two never stack.
 */
const HIDDEN_ON = [
  "/",
  "/about",
  "/thank-you",
  "/activate",
  "/open",
  "/tiktok",
  "/affiliate",
  "/bend",
  "/compare",
  "/contact",
  "/download",
  "/legal",
  "/pricing",
  "/screen-saver-mac",
] as const

const HIDDEN_UNDER = ["/alternatives/", "/wallpaper/"] as const

/**
 * The closing call to action at the end of every product page, as the
 * legacy marketing layout appended it (MacWallMarketingBottomCta): same
 * title and lead, Download for Mac (Send to my Mac elsewhere) and Get Pro, analytics location `bottom_cta`.
 */
export function ClosingCta() {
  return (
    <ClosingCtaGate hiddenOn={HIDDEN_ON} hiddenUnder={HIDDEN_UNDER}>
      <CtaBand
        tone="dark"
        id="closing-cta-title"
        title={macwallMarketingCopy.underFooter.title}
        intro={macwallMarketingCopy.underFooter.lead}
        location="bottom_cta"
        primaryLabel="Download for Mac"
        pricing={{ label: MARKETING_GET_PRO_CTA }}
        className="pb-56 md:pb-64 lg:pb-72"
        backdrop={
          /* Bencho's ASCII wake as halftone mountains along the band's
             foot (owner, 2026-12-09: "something mountain type … only in
             bottom … not full cover"); the extra bottom padding is the
             ground they stand on, under the words */
          <AsciiWake
            fill
            shape="mountains"
            peak={250}
            margin={36}
            size={12}
            reach={70}
            trail={1.6}
            rest={0.5}
            hot={0.95}
            className="top-auto h-[240px] md:h-[320px] lg:h-[360px]"
          />
        }
      />
    </ClosingCtaGate>
  )
}
