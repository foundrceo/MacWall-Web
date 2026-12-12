import type { ReactNode } from "react"

import { CheckGlyph } from "@/components/commerce/glyphs"
import { Container, Section } from "@/components/product/layout"
import { Price } from "@/components/product/price.client"
import { SectionTitle } from "@/components/product/section-title"
import {
  macwall,
  macwallCatalog,
  macwallImportFormatsLabel,
  macwallLockScreenMacOSVersion,
  macwallTrial,
} from "@/lib/macwall-site"
import { MACS_PER_KEY, maxExtraSeats } from "@/lib/pricing/mac-seats"

/**
 * "Compare plans": Apple's spec-compare table for the free trial and Pro
 * (one license, 3 to 99 Macs). A real <table> (caption, column and row
 * headers), so screen readers read each cell with its plan and feature.
 * Below ~720px it scrolls sideways inside its own focusable region with the
 * feature column pinned.
 *
 * Every cell is a fact from lib/ (offers, mac-seats, macwall-site,
 * friend-credit) or the app; nothing here is a promise the app doesn't
 * keep. Synced lyrics and the Notch Hub work for everyone.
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
    trial: "Free",
    pro: (
      <>
        From <Price offer="permanent" />, once
      </>
    ),
  },
  {
    feature: "Macs",
    trial: "One trial per Mac",
    pro: `${minMacs} to ${maxMacs} on one license`,
  },
  {
    feature: `${macwallCatalog.liveCountLabel} live wallpapers`,
    detail: "Most in 4K",
    trial: `For ${macwallTrial.hours} hours`,
    pro: <Yes />,
  },
  {
    feature: "Live Lock Screen and Screen Saver",
    detail: `${macwallLockScreenMacOSVersion} or later`,
    trial: `For ${macwallTrial.hours} hours`,
    pro: <Yes />,
  },
  {
    feature: "Import your own videos",
    detail: macwallImportFormatsLabel,
    trial: <No />,
    pro: <Yes />,
  },
  {
    feature: "Share wallpapers with the community",
    trial: <No />,
    pro: <Yes />,
  },
  {
    feature: "Synced lyrics",
    detail: "For everyone, with or without Pro",
    trial: <Yes />,
    pro: <Yes />,
  },
  {
    feature: "Notch Hub",
    detail: "For everyone, with or without Pro",
    trial: <Yes />,
    pro: <Yes />,
  },
  {
    feature: "Free updates",
    detail: "Pro stays unlocked in every new version",
    trial: <Yes />,
    pro: <Yes />,
  },
  {
    feature: "Payment",
    trial: "No card",
    pro: "One time, no subscription",
  },
  {
    feature: `${macwall.refundWindowDays}-day money-back guarantee`,
    trial: <No />,
    pro: <Yes />,
  },
]

const PLAN_COLUMNS = [
  { key: "trial", name: "Free trial", note: `${macwallTrial.hours} hours` },
  { key: "pro", name: "Pro", note: `${minMacs} to ${maxMacs} Macs` },
] as const

export function PricingCompare() {
  return (
    <Section tone="alt" aria-labelledby="compare-title" id="compare">
      <SectionTitle
        id="compare-title"
        title="Compare plans."
        intro={`The trial and Pro run the same app. One Pro license covers any number of Macs from ${minMacs} to ${maxMacs}, paid once.`}
      />
      <Container width="wide" className="mt-10 md:mt-14">
        <div
          role="region"
          aria-labelledby="compare-title"
          tabIndex={0}
          className="overflow-x-auto overscroll-x-contain rounded-tile bg-paper squircle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
        >
          <table className="w-full min-w-[32rem] border-collapse font-system text-[14px] leading-[1.43] tracking-[-0.016em] md:text-[17px] md:leading-[1.47] md:tracking-[-0.022em]">
            <caption className="sr-only">
              What the free trial and Pro include
            </caption>
            <thead>
              <tr>
                <td className="sticky left-0 z-10 w-[34%] bg-paper" />
                {PLAN_COLUMNS.map((plan) => (
                  <th
                    key={plan.key}
                    scope="col"
                    className="px-4 pt-10 pb-6 text-center align-bottom md:pt-14"
                  >
                    <span className="block text-[21px] leading-[1.19] font-semibold tracking-[0.011em] md:text-[24px] md:leading-[1.167] md:tracking-[0.009em]">
                      {plan.name}
                    </span>
                    <span className="mt-1 block text-[14px] font-normal tracking-[-0.016em] text-ink-soft">
                      {plan.note}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row, index) => (
                <tr key={index} className="border-t border-line-soft">
                  <th
                    scope="row"
                    className="sticky left-0 z-10 bg-paper py-5 pr-4 pl-6 text-left align-middle font-semibold md:pl-10"
                  >
                    {row.feature}
                    {row.detail ? (
                      <span className="block text-[14px] leading-[1.43] font-normal tracking-[-0.016em] text-ink-soft">
                        {row.detail}
                      </span>
                    ) : null}
                  </th>
                  <td className="px-4 py-5 text-center align-middle">{row.trial}</td>
                  <td className="px-4 py-5 text-center align-middle md:pr-10">
                    {row.pro}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div aria-hidden className="h-6 md:h-10" />
        </div>
      </Container>
    </Section>
  )
}
