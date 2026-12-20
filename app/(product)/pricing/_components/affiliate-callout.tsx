import { CommerceGlyph } from "@/components/commerce/glyphs"
import { PricingAction } from "@/components/product/tracked-action"
import { AFFILIATE_UI_VISIBLE } from "@/lib/macwall-affiliate"
import { macwallPricingCopy } from "@/lib/macwall-pricing-copy"

const hook = macwallPricingCopy.affiliateHook

/** The affiliate program, in one row (when the program is visible). */
export function AffiliateCallout() {
  if (!AFFILIATE_UI_VISIBLE) return null
  return (
    <div className="flex flex-col items-start gap-6 rounded-tile bg-paper-alt p-7 font-system squircle md:flex-row md:items-center md:justify-between md:p-10">
      <div className="flex gap-5">
        <CommerceGlyph name="gift" className="hidden shrink-0 sm:block" />
        <div>
          <h2 className="text-[24px] leading-[1.167] font-semibold tracking-[0.009em] text-balance md:text-title">
            {hook.title}
          </h2>
          <p className="mt-2 max-w-[38rem] text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-soft">
            {hook.body}
          </p>
        </div>
      </div>
      <PricingAction
        href={hook.href}
        location="pricing_affiliate_callout"
        variant="secondary"
        size="lg"
        className="shrink-0"
      >
        {hook.cta}
      </PricingAction>
    </div>
  )
}
