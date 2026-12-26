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
  macwallPlaybackModes,
  macwallTrial,
} from "@/lib/macwall-site"
import { MACS_PER_KEY, maxExtraSeats } from "@/lib/pricing/mac-seats"

/**
 * "Compare plans": Apple's spec-compare table for the free trial and Pro
 * (one license, 3 to 99 Macs). A real <table> (caption, column and row
 * headers), so screen readers read each cell with its plan and feature.
 * On phones each row folds: the feature takes its own line above the two
 * plans, so both columns always show and nothing scrolls sideways. Folding
 * changes `display`, which drops table semantics in some browsers, so the
 * roles are written out.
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
    feature: "Depth Effect on the Lock Screen",
    detail: `${macwallLockScreenMacOSVersion} or later, with ${macwallPlaybackModes.systemWallpaper.setting} playback and the Mac’s own large clock set to Never`,
    trial: `For ${macwallTrial.hours} hours`,
    pro: <Yes />,
  },
  {
    feature: "Import your own videos",
    detail: macwallImportFormatsLabel,
    trial: `For ${macwallTrial.hours} hours`,
    pro: <Yes />,
  },
  {
    feature: "Share wallpapers with the community",
    trial: <No />,
    pro: <Yes />,
  },
  {
    feature: "Synced lyrics and music scenes",
    detail: "Apple Music and Spotify",
    trial: `For ${macwallTrial.hours} hours`,
    pro: <Yes />,
  },
  {
    feature: "Notch Hub",
    detail: "Music, files, clipboard, timer and more",
    trial: `For ${macwallTrial.hours} hours`,
    pro: <Yes />,
  },
  {
    feature: "Bend",
    detail: "Apple silicon MacBooks",
    trial: `For ${macwallTrial.hours} hours`,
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
        <div className="rounded-tile bg-paper squircle">
          <table
            role="table"
            className="w-full border-collapse font-system text-[14px] leading-[1.43] tracking-[-0.016em] max-md:block md:text-[17px] md:leading-[1.47] md:tracking-[-0.022em]"
          >
            <caption className="sr-only">
              What the free trial and Pro include
            </caption>
            <thead role="rowgroup" className="max-md:block">
              <tr role="row" className="max-md:grid max-md:grid-cols-2">
                <td role="cell" className="w-[34%] max-md:hidden" />
                {PLAN_COLUMNS.map((plan) => (
                  <th
                    key={plan.key}
                    scope="col"
                    role="columnheader"
                    className="px-4 pt-8 pb-6 text-center align-bottom md:pt-14"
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
            <tbody role="rowgroup" className="max-md:block">
              {ROWS.map((row, index) => (
                <tr
                  key={index}
                  role="row"
                  className="border-t border-line-soft max-md:grid max-md:grid-cols-2 max-md:px-2"
                >
                  <th
                    scope="row"
                    role="rowheader"
                    className="px-4 pt-5 pb-1 text-center align-middle font-semibold text-balance max-md:col-span-2 md:py-5 md:pr-4 md:pl-10 md:text-left"
                  >
                    {row.feature}
                    {row.detail ? (
                      <span className="block text-[14px] leading-[1.43] font-normal tracking-[-0.016em] text-ink-soft">
                        {row.detail}
                      </span>
                    ) : null}
                  </th>
                  <td
                    role="cell"
                    className="px-3 pt-1 pb-5 text-center align-middle text-pretty md:px-4 md:py-5"
                  >
                    {row.trial}
                  </td>
                  <td
                    role="cell"
                    className="px-3 pt-1 pb-5 text-center align-middle text-pretty md:px-4 md:py-5 md:pr-10"
                  >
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
