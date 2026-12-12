import { CommerceGlyph, type GlyphName } from "@/components/commerce/glyphs"
import { Container, Section } from "@/components/product/layout"
import { SectionTitle } from "@/components/product/section-title"
import { PricingAction } from "@/components/product/tracked-action"
import { AFFILIATE_UI_VISIBLE } from "@/lib/macwall-affiliate"
import { macwallPricingCopy as p } from "@/lib/macwall-pricing-copy"
import { macwall, macwallTrial } from "@/lib/macwall-site"
import { MAX_EXTRA_SEATS, MACS_PER_KEY } from "@/lib/pricing/mac-seats"

/**
 * "Buy with confidence.": the three buying policies as big tiles (trial,
 * refunds, volume), then the legacy grid's trust facts as
 * a quiet row, then the affiliate callout (when the program is visible).
 * Every number comes from the license, pricing and site modules.
 */

const maxMacsOnOneLicense = MACS_PER_KEY + MAX_EXTRA_SEATS

const TILES: readonly {
  glyph: GlyphName
  eyebrow: string
  title: string
  body: string
}[] = [
  {
    glyph: "trial",
    eyebrow: "Try it first",
    title: `Free for ${macwallTrial.hours} hours.`,
    body: `${macwallTrial.short}, once per Mac. No card and nothing to cancel; starting it needs an internet connection.`,
  },
  {
    glyph: "refund",
    eyebrow: `${macwall.refundWindowDays}-day guarantee`,
    title: "Money back, no reason needed.",
    body: `Email ${macwall.supportEmail} within ${macwall.refundWindowDays} days of your purchase for a full refund. A refunded key stops working.`,
  },
  {
    glyph: "macs",
    eyebrow: "Volume pricing",
    title: "More Macs, less per Mac.",
    body: `One license covers any number of Macs from ${MACS_PER_KEY} to ${maxMacsOnOneLicense}, and each extra Mac costs less.`,
  },
]

const FACTS: readonly { glyph: GlyphName; title: string; body: string }[] = [
  { glyph: "shield", title: "Secure checkout", body: "An encrypted payment page." },
  { glyph: "mail", title: "Instant license", body: "Your key, in your inbox within seconds." },
  { glyph: "infinity", title: "Pay once", body: "Every future update included." },
  {
    glyph: "macs",
    title: "Move to a new Mac",
    body: "Unlink the old one in Settings, then enter your key on the new one.",
  },
]

export function PricingIncentives() {
  return (
    <Section tone="light" aria-labelledby="pricing-incentives-title">
      <SectionTitle id="pricing-incentives-title" title="Buy with confidence." />

      <Container width="wide" className="mt-10 font-system md:mt-14">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:gap-5">
          {TILES.map((tile) => (
            <article
              key={tile.eyebrow}
              className="flex flex-col rounded-tile bg-paper-alt p-7 squircle md:p-10"
            >
              <CommerceGlyph name={tile.glyph} />
              <p className="mt-10 text-[14px] leading-[1.43] font-semibold tracking-[-0.016em] text-ink-soft">
                {tile.eyebrow}
              </p>
              <h3 className="mt-1 text-[24px] leading-[1.167] font-semibold tracking-[0.009em] text-balance md:text-title">
                {tile.title}
              </h3>
              <p className="mt-3 text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-soft">
                {tile.body}
              </p>
            </article>
          ))}

        </div>

        <ul className="mt-12 grid grid-cols-1 gap-x-8 gap-y-8 border-t border-line pt-10 sm:grid-cols-2 md:mt-16 lg:grid-cols-4">
          {FACTS.map((fact) => (
            <li key={fact.title} className="flex items-start gap-4">
              <CommerceGlyph name={fact.glyph} className="size-8 shrink-0 md:size-8" />
              <p className="text-[17px] leading-[1.47] tracking-[-0.022em]">
                <span className="block font-semibold">{fact.title}</span>
                <span className="block text-ink-soft">{fact.body}</span>
              </p>
            </li>
          ))}
        </ul>

        {AFFILIATE_UI_VISIBLE ? (
          <div className="mt-12 flex flex-col items-start gap-6 rounded-tile bg-paper-alt p-7 squircle md:mt-16 md:flex-row md:items-center md:justify-between md:p-10">
            <div className="flex gap-5">
              <CommerceGlyph name="gift" className="hidden shrink-0 sm:block" />
              <div>
                <h2 className="text-[24px] leading-[1.167] font-semibold tracking-[0.009em] text-balance md:text-title">
                  {p.affiliateHook.title}
                </h2>
                <p className="mt-2 max-w-[38rem] text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-soft">
                  {p.affiliateHook.body}
                </p>
              </div>
            </div>
            <PricingAction
              href={p.affiliateHook.href}
              location="pricing_affiliate_callout"
              variant="secondary"
              size="lg"
              className="shrink-0"
            >
              {p.affiliateHook.cta}
            </PricingAction>
          </div>
        ) : null}
      </Container>
    </Section>
  )
}
