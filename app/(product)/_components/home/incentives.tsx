import Link from "next/link"
import type { ReactNode } from "react"

import { FootnoteRef } from "@/components/product/footnote-ref"
import { Container, Section } from "@/components/product/layout"
import { PricingAction } from "@/components/product/tracked-action"
import {
  formatUsd,
  LICENSE_OFFERS,
  type PricingRegion,
} from "@/lib/license/offers.shared"
import {
  macwall,
  macwallCatalog,
  macwallLockScreenMacOSVersion,
  macwallTrial,
} from "@/lib/macwall-site"
import {
  MAX_EXTRA_SEATS,
  MACS_PER_KEY,
  quoteMacSeats,
} from "@/lib/pricing/mac-seats"

import { FamilyRow } from "./family-row.client"
import { IncentiveDetails } from "./incentives.client"

/**
 * "Easy to try. Easy to keep.": Apple's "best place to shop" row, holding
 * MacWall's real buying policies. Each card opens a dialog with the details;
 * every number comes from the license and pricing modules.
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

/** What checkout charges for `macs` Macs in `region`, in US dollars. */
function macsPrice(macs: number, region: PricingRegion = "default"): string {
  return formatUsd(quoteMacSeats(1, macs - MACS_PER_KEY, region).chargeCents)
}

type Incentive = {
  id: string
  eyebrow: string
  title: string
  /** The footer note that qualifies the title, if any. */
  footnote?: number
  body: string
  glyph: ReactNode
  detailTitle: string
  detail: ReactNode
}

function Strong({ children }: { children: ReactNode }) {
  return <strong className="font-semibold text-ink-strong">{children}</strong>
}

/**
 * A card's line drawing: one 64-unit grid, one stroke and one optical size
 * for all six, so none looks lighter or smaller than its neighbours.
 */
function Glyph({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className="size-12 text-ink-strong md:size-14"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable={false}
    >
      {children}
    </svg>
  )
}

const INCENTIVES: readonly Incentive[] = [
  {
    id: "trial",
    eyebrow: "Free trial",
    title: `Try it free for ${macwallTrial.hours} hours.`,
    footnote: 2,
    body: "The whole catalog on your desktop and Lock Screen. No card needed.",
    glyph: (
      <Glyph>
        <circle cx="32" cy="35" r="21" />
        <path d="M32 22v13l8 6M27 8h10M32 8v6M49 16l3-3" />
      </Glyph>
    ),
    detailTitle: "A full day with every live wallpaper.",
    detail: (
      <>
        <p>
          Every Mac gets one free {macwallTrial.hours}-hour trial. It covers{" "}
          <Strong>{macwallTrial.includesLabel}</Strong>, so you can set any of
          the {macwallCatalog.liveCountLabel} live wallpapers and live with it
          for a day.
        </p>
        <p>
          <Strong>Start it with your email address.</Strong> There is no card to
          enter and nothing to cancel. Starting it needs an internet
          connection. When the day is over you can keep browsing the catalog;
          setting live wallpapers needs Pro.
        </p>
        <p>
          The trial doesn’t include {macwallTrial.excludes.join(" or ")}. The
          live Lock Screen needs {macwallLockScreenMacOSVersion} or later.
        </p>
      </>
    ),
  },
  {
    id: "pay-once",
    eyebrow: "One-time purchase",
    title: "Pay once. Keep it.",
    footnote: 3,
    body: "No subscription and nothing renews. Future updates are included.",
    glyph: (
      <Glyph>
        <g transform="rotate(-45 32 32)">
          <circle cx="16" cy="32" r="11" />
          <circle cx="13" cy="32" r="3" />
          <path d="M27 32h31M51 32v9M43 32v7" />
        </g>
      </Glyph>
    ),
    detailTitle: "One payment. Every update after it.",
    detail: (
      <>
        <p>
          {macwall.name} Pro starts at{" "}
          <Strong>{macsPrice(MACS_PER_KEY)}, paid once</Strong> for{" "}
          {MACS_PER_KEY} Macs (less in many countries). There is no monthly or
          yearly plan, so there is nothing to renew and nothing to forget to
          cancel.
        </p>
        <p>
          Your license key arrives by email, usually within seconds of checkout.{" "}
          <Strong>Every future update is included</Strong> for as long as you
          use {macwall.name}.
        </p>
      </>
    ),
  },
  {
    id: "refunds",
    eyebrow: "Refunds",
    title: `${macwall.refundWindowDays} days to change your mind.`,
    body: `If ${macwall.name} isn’t for you, get your money back within ${macwall.refundWindowDays} days. No reason needed.`,
    glyph: (
      <Glyph>
        <path d="M14 30a19 19 0 1 1 5 14" />
        <path d="M8 24l6 7 7-6" />
        <path d="M37 24h-6a4 4 0 0 0 0 8h4a4 4 0 0 1 0 8h-7M33 20v4M33 40v4" />
      </Glyph>
    ),
    detailTitle: "A full refund, no questions.",
    detail: (
      <>
        <p>
          Every license comes with a{" "}
          <Strong>{macwall.refundWindowDays}-day money-back guarantee</Strong>.
          You don’t need to give a reason.
        </p>
        <p>
          Email <Strong>{macwall.supportEmail}</Strong> within{" "}
          {macwall.refundWindowDays} days of your purchase and you’ll get a full
          refund.
        </p>
      </>
    ),
  },
  {
    id: "macs",
    eyebrow: "Every Mac you use",
    title: `One license, ${MACS_PER_KEY} to ${maxMacsOnOneLicense} Macs.`,
    body: "One license key for your MacBook, your desk Mac and the one at the studio.",
    glyph: (
      <Glyph>
        <rect x="6" y="14" width="34" height="23" rx="3" />
        <path d="M2 43h42" />
        <rect x="38" y="24" width="22" height="16" rx="2.5" />
        <path d="M49 40v8M43 48h12" />
      </Glyph>
    ),
    detailTitle: "One key for all your Macs.",
    detail: (
      <>
        <p>
          <Strong>Pick how many Macs your license covers</Strong>, from{" "}
          {MACS_PER_KEY} to {maxMacsOnOneLicense}. {MACS_PER_KEY} Macs are{" "}
          {macsPrice(MACS_PER_KEY)}, {tenMacs.maxDevices} Macs are{" "}
          {macsPrice(tenMacs.maxDevices)}, and each extra Mac costs less. Every
          count has the same features. These are the global prices; many
          countries pay less.
        </p>
        <p>
          Got a new Mac? On the old one, open Settings → {macwall.name} Pro and
          click Unlink: that frees its place and removes the key from that
          Mac. Then enter the same key on the new one.
        </p>
        <p>
          Lost your key? Use Email Me My Key in Settings, or the{" "}
          <Link
            href="/contact#resend-key"
            prefetch={false}
            className="text-link hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
          >
            lost-key form
          </Link>{" "}
          on this site.
        </p>
      </>
    ),
  },
  {
    id: "regional",
    eyebrow: "Regional pricing",
    title: "A fair price, wherever you live.",
    body: `Prices follow local buying power. In many countries Pro is as little as ${macsPrice(MACS_PER_KEY, "india")}.`,
    glyph: (
      <Glyph>
        <circle cx="32" cy="32" r="23" />
        <path d="M9 32h46M32 9c-7 7-10 15-10 23s3 16 10 23M32 9c7 7 10 15 10 23s-3 16-10 23" />
      </Glyph>
    ),
    detailTitle: "Priced for where you are.",
    detail: (
      <>
        <p>
          {macwall.name} has four price tiers based on purchasing power. The
          site shows your country’s price, and{" "}
          <Strong>checkout applies it for you</Strong>. There are no codes to
          find.
        </p>
        <table className="w-full border-t border-line text-[15px] tabular-nums">
          <caption className="sr-only">
            One-time Pro prices by region and Mac count, in US dollars
          </caption>
          <thead>
            <tr className="text-ink-soft">
              <th scope="col" className="pt-5 pb-2 text-left font-normal">
                Where you live
              </th>
              <th scope="col" className="pt-5 pb-2 text-right font-normal">
                {MACS_PER_KEY} Macs
              </th>
              <th scope="col" className="pt-5 pb-2 pl-6 text-right font-normal">
                {tenMacs.maxDevices} Macs
              </th>
            </tr>
          </thead>
          <tbody>
            {PRICE_TIERS.map(([label, region]) => (
              <tr key={region}>
                <th
                  scope="row"
                  className="py-1.5 text-left font-normal text-ink-strong"
                >
                  {label}
                </th>
                <td className="py-1.5 text-right font-semibold text-ink-strong">
                  {macsPrice(MACS_PER_KEY, region)}
                </td>
                <td className="py-1.5 pl-6 text-right font-semibold text-ink-strong">
                  {macsPrice(tenMacs.maxDevices, region)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="text-[14px]">
          Prices are set in US dollars. Where we can, the site shows them in
          your currency at today’s rate.
        </p>
      </>
    ),
  },
  {
    id: "volume",
    eyebrow: "Volume pricing",
    title: "More Macs, less per Mac.",
    body: `One license stretches to ${maxMacsOnOneLicense} Macs, and each extra Mac costs less as you add more.`,
    glyph: (
      <Glyph>
        <rect x="9" y="26" width="46" height="30" rx="3" />
        <path d="M6 18h52v8H6zM32 18v38" />
        <path d="M32 18c-4-9-14-11-14-4 0 4 8 4 14 4 6 0 14 0 14-4 0-7-10-5-14 4Z" />
      </Glyph>
    ),
    detailTitle: "Room for a team, or a friend.",
    detail: (
      <>
        <p>
          On the pricing page, one Pro license can be set anywhere from{" "}
          {MACS_PER_KEY} to <Strong>{maxMacsOnOneLicense} Macs</Strong>. Each
          extra Mac costs less: {maxMacsOnOneLicense} Macs are{" "}
          {macsPrice(maxMacsOnOneLicense)}.
        </p>
      </>
    ),
  },
]

export function Incentives() {
  return (
    // White between the grey Family and Compare bands, so the three don't
    // run together; the cards take the grey instead.
    <Section tone="light" aria-labelledby="incentives-title" id="why-macwall">
      <Container width="wide" className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <h2
          id="incentives-title"
          className="font-system text-[32px] leading-[1.125] font-semibold tracking-[0.004em] text-balance md:text-[48px] md:leading-[1.08] md:tracking-[-0.003em] lg:text-headline"
        >
          Easy to try.
          <br />
          Easy to keep.
        </h2>
        <PricingAction
          location="home_incentives"
          variant="link"
          chevron
          className="self-start md:mb-2 md:self-auto"
        >
          See pricing
        </PricingAction>
      </Container>

      <div className="mt-10 md:mt-12">
        <FamilyRow label="Reasons to choose MacWall">
          {INCENTIVES.map((item, index) => (
            <article
              key={item.id}
              data-slide
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${INCENTIVES.length}: ${item.eyebrow}`}
              className="relative flex w-[min(84vw,22.5rem)] shrink-0 snap-start flex-col self-start rounded-tile bg-paper-alt p-7 font-system squircle md:w-[25rem] md:self-stretch md:p-8"
            >
              {/* The art leads, as on Apple's incentive cards; the "+" closes
                  the card at its foot. Phones size each card to its text; from md
                  up the row shares one height. */}
              {item.glyph}
              <p className="mt-6 text-[12px] leading-[1.33] font-semibold tracking-[-0.01em] text-ink-soft md:mt-7 md:text-[14px]">
                {item.eyebrow}
              </p>
              <h3 className="mt-2 text-[24px] leading-[1.17] font-semibold tracking-[0.009em] text-balance text-ink-strong md:text-title">
                {item.title}
                {item.footnote ? <FootnoteRef n={item.footnote} /> : null}
              </h3>
              <p className="mt-3 text-[15px] leading-[1.42] tracking-[-0.016em] text-pretty text-ink-soft md:text-[17px] md:leading-[1.47]">
                {item.body}
              </p>
              <div className="mt-auto flex justify-end pt-6">
                <IncentiveDetails
                  eyebrow={item.eyebrow}
                  title={item.detailTitle}
                  triggerLabel={`More about ${item.eyebrow.toLowerCase()}`}
                >
                  {item.detail}
                </IncentiveDetails>
              </div>
            </article>
          ))}
        </FamilyRow>
      </div>
    </Section>
  )
}
