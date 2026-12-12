import { CommerceGlyph, type GlyphName } from "@/components/commerce/glyphs"
import { Container, Section } from "@/components/product/layout"
import { SectionTitle } from "@/components/product/section-title"
import { PricingAction } from "@/components/product/tracked-action"
import {
  formatUsd,
  LICENSE_OFFERS,
  type PricingRegion,
} from "@/lib/license/offers.shared"
import { AFFILIATE_UI_VISIBLE } from "@/lib/macwall-affiliate"
import { macwallPricingCopy as p } from "@/lib/macwall-pricing-copy"
import { macwall, macwallTrial } from "@/lib/macwall-site"
import {
  MAX_EXTRA_SEATS,
  MACS_PER_KEY,
  quoteMacSeats,
} from "@/lib/pricing/mac-seats"

/**
 * "Buy with confidence.": the four buying policies as big tiles (trial,
 * refunds, volume, regional pricing by Mac count), then the legacy grid's trust facts as
 * a quiet row, then the affiliate callout (when the program is visible).
 * Every number comes from the license, pricing and site modules.
 */

const tenMacs = LICENSE_OFFERS.permanent_10
const maxMacsOnOneLicense = MACS_PER_KEY + MAX_EXTRA_SEATS

/** Example countries checked against lib/pricing/ppp-regions. */
const PRICE_TIERS: readonly (readonly [string, PricingRegion])[] = [
  ["US, UK, Germany and more", "default"],
  ["Spain, Poland, South Korea and more", "tier_2"],
  ["Brazil, Mexico, Thailand and more", "tier_3"],
  ["India, Indonesia, Vietnam and more", "india"],
]

/** The two counts the regional table shows, priced as checkout charges them. */
const TABLE_MACS = [MACS_PER_KEY, tenMacs.maxDevices] as const

function regionPrice(region: PricingRegion, macs: number): string {
  return formatUsd(quoteMacSeats(1, macs - MACS_PER_KEY, region).chargeCents)
}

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

          {/* Regional pricing: wide, with the four tiers. */}
          <article className="grid gap-8 rounded-tile bg-paper-alt p-7 squircle md:col-span-3 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-14 md:p-10 lg:p-14">
            <div className="flex flex-col">
              <CommerceGlyph name="globe" />
              <p className="mt-10 text-[14px] leading-[1.43] font-semibold tracking-[-0.016em] text-ink-soft">
                Regional pricing
              </p>
              <h3 className="mt-1 text-[24px] leading-[1.167] font-semibold tracking-[0.009em] text-balance md:text-title">
                A fair price, wherever you live.
              </h3>
              <p className="mt-3 text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-soft">
                Prices follow local buying power. In many countries Pro for{" "}
                {MACS_PER_KEY} Macs is as little as{" "}
                {regionPrice("india", MACS_PER_KEY)}. The site shows your
                country’s price, and checkout applies it for you.
              </p>
            </div>
            <div className="self-end">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[17rem] text-[15px] leading-[1.4] tracking-[-0.016em] tabular-nums md:text-[17px] md:leading-[1.47] md:tracking-[-0.022em]">
                  <caption className="sr-only">
                    Regular one-time Pro prices by region and Mac count, in US dollars
                  </caption>
                  <thead>
                    <tr className="border-b border-line text-[14px] text-ink-soft">
                      <th scope="col" className="pb-3 text-left font-normal">
                        Where you live
                      </th>
                      {TABLE_MACS.map((macs, index) => (
                        <th
                          key={macs}
                          scope="col"
                          className={
                            index === 0
                              ? "pb-3 text-right font-normal"
                              : "pb-3 pl-6 text-right font-normal"
                          }
                        >
                          {macs} Macs
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {PRICE_TIERS.map(([label, region]) => (
                      <tr key={region} className="border-b border-line-soft last:border-0">
                        <th scope="row" className="py-3 pr-4 text-left font-normal">
                          {label}
                        </th>
                        {TABLE_MACS.map((macs, index) => (
                          <td
                            key={macs}
                            className={
                              index === 0
                                ? "py-3 text-right font-semibold"
                                : "py-3 pl-6 text-right font-semibold"
                            }
                          >
                            {regionPrice(region, macs)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-4 text-[14px] leading-[1.43] tracking-[-0.016em] text-ink-soft">
                Prices are set in US dollars. Where we can, the site shows them
                in your currency at today’s rate.
              </p>
            </div>
          </article>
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
