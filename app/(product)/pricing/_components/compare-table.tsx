import type { ReactNode } from "react"

import { CheckGlyph } from "@/components/commerce/glyphs"
import { Container, Section } from "@/components/product/layout"
import { TAX_SHORT } from "@/lib/pricing/checkout-facts"
import { Price } from "@/components/product/price.client"
import { SectionTitle } from "@/components/product/section-title"
import { PricingAction } from "@/components/product/tracked-action"
import {
  macwall,
  macwallCatalog,
  macwallImportFormatsLabel,
  macwallLockScreenMacOSVersion,
  macwallTrial,
} from "@/lib/macwall-site"
import { MACS_PER_KEY, maxExtraSeats } from "@/lib/pricing/mac-seats"
import { MARKETING_GET_PRO_CTA } from "@/lib/pricing/marketing-pricing"
import { cn } from "@/lib/utils"

import { PLANS_ANCHOR_ID } from "./anchors"

/**
 * "Compare plans": Apple's spec-compare table for the free trial and Pro
 * (one license, 3 to 99 Macs). A real <table> (caption, column and row
 * headers), so screen readers read each cell with its plan and feature.
 * Three columns on every size, with Pro tinted. The ticks under the trial last
 * as long as it does, which the "How long" row says once.
 *
 * Every cell is a fact from lib/ (offers, mac-seats, macwall-site,
 * friend-credit) or the app; nothing here is a promise the app doesn't
 * keep. The whole app is paid (owner, 2026-12-20): nothing is free after the
 * trial, lyrics and the Notch Hub included.
 */

const minMacs = MACS_PER_KEY
const maxMacs = MACS_PER_KEY + maxExtraSeats(1)

function Yes() {
  return (
    <>
      <CheckGlyph className="mx-auto size-6 text-ink-strong" />
      <span className="sr-only">Included</span>
    </>
  )
}

function No() {
  return (
    <>
      <span aria-hidden className="text-[21px] leading-none text-ink-faint">
        –
      </span>
      <span className="sr-only">Not included</span>
    </>
  )
}

type Row = {
  feature: ReactNode
  detail?: ReactNode
  trial: ReactNode
  pro: ReactNode
}

const ROWS: readonly Row[] = [
  {
    feature: "Price",
    detail: TAX_SHORT,
    trial: "Free, no card",
    pro: (
      <>
        From <Price offer="permanent" strike={false} />
      </>
    ),
  },
  { feature: "How long", trial: `${macwallTrial.days} days`, pro: "Yours to keep" },
  { feature: "Macs", trial: "One per trial", pro: `${minMacs} to ${maxMacs}` },
  {
    feature: `Catalog of ${macwallCatalog.liveCountLabel} live wallpaper entries`,
    detail: "Most labeled 4K",
    trial: <Yes />,
    pro: <Yes />,
  },
  {
    feature: "Live Lock Screen and Screen Saver",
    detail: `${macwallLockScreenMacOSVersion} or later`,
    trial: <Yes />,
    pro: <Yes />,
  },
  {
    feature: "Your own videos",
    detail: macwallImportFormatsLabel,
    trial: <Yes />,
    pro: <Yes />,
  },
  {
    feature: "Synced lyrics and music scenes",
    detail: "Apple Music and Spotify",
    trial: <Yes />,
    pro: <Yes />,
  },
  {
    feature: "Notch Hub",
    detail: "Music, files, clipboard, timer and more",
    trial: <Yes />,
    pro: <Yes />,
  },
  {
    feature: "Bend",
    detail: "Apple silicon MacBooks",
    trial: <Yes />,
    pro: <Yes />,
  },
  {
    feature: "Share with the community",
    trial: <No />,
    pro: <Yes />,
  },
  {
    feature: `${macwall.refundWindowDays}-day refund`,
    trial: <No />,
    pro: <Yes />,
  },
]

const PLAN_COLUMNS = [
  { key: "trial", name: "Free trial" },
  { key: "pro", name: "Pro" },
] as const

export function PricingCompare() {
  return (
    <Section tone="alt" space="tight" aria-labelledby="compare-title" id="compare">
      <SectionTitle
        id="compare-title"
        title="Try it, then keep it."
        intro={`The trial runs the same app for ${macwallTrial.days} days. Pro keeps it, on ${minMacs} to ${maxMacs} Macs.`}
      />
      <Container width="wide" className="mt-8 md:mt-12">
        <div className="overflow-hidden rounded-tile-sm bg-paper font-system squircle sm:rounded-tile">
          <table className="w-full table-fixed border-collapse text-[14px] leading-[1.36] tracking-[-0.016em] md:text-[17px] md:leading-[1.4] md:tracking-[-0.022em]">
            <caption className="sr-only">
              What the free trial and Pro include
            </caption>
            <thead>
              <tr>
                <td className="w-[46%] md:w-1/2" />
                {PLAN_COLUMNS.map((plan) => (
                  <th
                    key={plan.key}
                    scope="col"
                    className={cn(
                      "px-2 pt-6 pb-4 text-center text-[17px] leading-[1.24] font-semibold md:pt-9 md:pb-6 md:text-[24px] md:leading-[1.167] md:tracking-[0.009em]",
                      plan.key === "pro" && "bg-wash text-link"
                    )}
                  >
                    {plan.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row, index) => (
                <tr key={index} className="border-t border-line-soft">
                  <th
                    scope="row"
                    className="py-3.5 pr-2 pl-4 text-left align-middle font-semibold text-pretty md:py-4 md:pl-10"
                  >
                    {row.feature}
                    {row.detail ? (
                      <span className="block text-[12px] leading-[1.33] font-normal tracking-[-0.01em] text-ink-soft md:text-[14px] md:leading-[1.43] md:tracking-[-0.016em]">
                        {row.detail}
                      </span>
                    ) : null}
                  </th>
                  <td className="px-2 py-3.5 text-center align-middle text-balance text-ink-soft md:py-4">
                    {row.trial}
                  </td>
                  <td className="bg-wash px-2 py-3.5 text-center align-middle font-semibold text-balance md:py-4">
                    {row.pro}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* Phones have the bar at the foot of the window. */}
        <p className="mt-10 text-center max-md:hidden">
          <PricingAction
            href={`#${PLANS_ANCHOR_ID}`}
            location="pricing_compare"
            variant="primary"
            size="lg"
          >
            {MARKETING_GET_PRO_CTA}
          </PricingAction>
        </p>
      </Container>
    </Section>
  )
}
