import {
  DiscountTag01Icon,
  Key01Icon,
  LaptopIcon,
  MoneyReceiveCircleIcon,
  TwentyFourHoursClockIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"
import type { ReactNode } from "react"

import { FootnoteRef } from "@/components/product/footnote-ref"
import { Container, Section } from "@/components/product/layout"
import { Price } from "@/components/product/price.client"
import { PricingAction } from "@/components/product/tracked-action"
import {
  macwall,
  macwallCatalog,
  macwallLockScreenMacOSVersion,
  macwallTrial,
} from "@/lib/macwall-site"
import { MAX_EXTRA_SEATS, MACS_PER_KEY } from "@/lib/pricing/mac-seats"
import { cn } from "@/lib/utils"

import { FamilyRow } from "./family-row.client"
import { IncentiveDetails } from "./incentives.client"

/**
 * "Easy to try. Easy to keep.": Apple's "best place to shop" row, holding
 * MacWall's real buying policies. Each card opens a dialog with the details;
 * every number comes from the license and pricing modules, and every price
 * is the visitor's own (`<Price>`), never a fixed USD figure.
 */

const maxMacsOnOneLicense = MACS_PER_KEY + MAX_EXTRA_SEATS

type Accent = "violet" | "orange" | "teal" | "green" | "blue"

type Incentive = {
  id: string
  /** Names the card for screen readers and heads its dialog. */
  eyebrow: string
  /** The headline; its key phrase is wrapped in <Key>. */
  title: ReactNode
  /** The footer note that qualifies the title, if any. */
  footnote?: number
  icon: typeof Key01Icon
  accent: Accent
  detailTitle: string
  detail: ReactNode
}

/**
 * The card's colour, set once as `--accent` and used by its icon and key
 * phrase (Apple's incentive row: one colour per card, never mixed).
 */
const ACCENT: Record<Accent, string> = {
  violet: "[--accent:var(--color-accent-violet)]",
  orange: "[--accent:var(--color-accent-orange)]",
  teal: "[--accent:var(--color-accent-teal)]",
  green: "[--accent:var(--color-accent-green)]",
  blue: "[--accent:var(--color-accent-blue)]",
}

/** The coloured phrase inside a card's headline; the colour comes from the card. */
function Key({ children }: { children: ReactNode }) {
  return <span className="text-(--accent)">{children}</span>
}

function Strong({ children }: { children: ReactNode }) {
  return <strong className="font-semibold text-ink-strong">{children}</strong>
}

const INCENTIVES: readonly Incentive[] = [
  {
    id: "trial",
    eyebrow: "Free trial",
    title: (
      <>
        Try it <Key>free for {macwallTrial.hours} hours</Key>.
      </>
    ),
    footnote: 2,
    icon: TwentyFourHoursClockIcon,
    accent: "violet",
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
          connection. When the day is over you can keep browsing the catalog.
          Setting wallpapers and importing your own files then require Pro.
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
    title: (
      <>
        <Key>Pay once.</Key> Keep it for good.
      </>
    ),
    footnote: 3,
    icon: Key01Icon,
    accent: "orange",
    detailTitle: "One payment. Every update after it.",
    detail: (
      <>
        <p>
          {macwall.name} Pro starts at{" "}
          <Strong>
            <Price offer="permanent" strike={false} />, paid once
          </Strong> for{" "}
          {MACS_PER_KEY} Macs. There is no monthly or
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
    title: (
      <>
        <Key>{macwall.refundWindowDays} days</Key> to change your mind.
      </>
    ),
    icon: MoneyReceiveCircleIcon,
    accent: "teal",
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
    title: (
      <>
        One license for{" "}
        <Key>
          {MACS_PER_KEY} to {maxMacsOnOneLicense} Macs
        </Key>
        .
      </>
    ),
    icon: LaptopIcon,
    accent: "green",
    detailTitle: "One key for all your Macs.",
    detail: (
      <>
        <p>
          <Strong>Pick how many Macs your license covers</Strong>, from{" "}
          {MACS_PER_KEY} to {maxMacsOnOneLicense}. It starts at{" "}
          <Price offer="permanent" strike={false} /> for {MACS_PER_KEY} Macs, and each extra Mac
          costs less. Every count has the same features.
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
    id: "volume",
    eyebrow: "Volume pricing",
    title: (
      <>
        More Macs, <Key>less per Mac</Key>.
      </>
    ),
    icon: DiscountTag01Icon,
    accent: "blue",
    detailTitle: "Room for a team, or a friend.",
    detail: (
      <>
        <p>
          On the pricing page, one Pro license can be set anywhere from{" "}
          {MACS_PER_KEY} to <Strong>{maxMacsOnOneLicense} Macs</Strong>, and
          each extra Mac costs less. The price updates as you pick.
        </p>
      </>
    ),
  },
]

export function Incentives() {
  return (
    // Apple's incentive row: white cards on the grey band. It follows the
    // grey Family band, so it takes no top padding of its own: one band's
    // padding between the two, as on Apple's pages.
    <Section
      tone="alt"
      aria-labelledby="incentives-title"
      id="why-macwall"
      className="pt-0 md:pt-0 lg:pt-0"
    >
      <Container width="wide" className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <h2
          id="incentives-title"
          className="font-system text-[32px] leading-[1.125] font-semibold tracking-[0.004em] text-balance md:text-[48px] md:leading-[1.08] md:tracking-[-0.003em] lg:text-headline"
        >
          Easy to try. Easy to keep.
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
        <FamilyRow label="Reasons to choose MacWall" controls={false}>
          {INCENTIVES.map((item, index) => (
            <article
              key={item.id}
              data-slide
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${INCENTIVES.length}: ${item.eyebrow}`}
              className={cn(
                "relative flex min-h-[11.5rem] w-[min(84vw,22rem)] shrink-0 snap-start flex-col rounded-tile bg-paper p-7 font-system squircle md:w-[calc((87.5vw-1.25rem)/2)] md:p-8 lg:aspect-[535/343] lg:min-h-0 lg:w-[calc((min(87.5vw,1260px)-2.5rem)/3)]",
                ACCENT[item.accent]
              )}
            >
              {/* Apple's card: a coloured icon, a headline whose key phrase
                  takes the same colour, and a quiet "+" at the foot. */}
              <HugeiconsIcon
                icon={item.icon}
                strokeWidth={1.5}
                aria-hidden
                className="size-9 text-(--accent) md:size-10"
              />
              <h3 className="mt-6 max-w-[18rem] text-[21px] leading-[1.19] font-semibold tracking-[0.011em] text-balance text-ink-strong md:text-[24px] md:leading-[1.17] md:tracking-[0.009em] lg:text-[28px] lg:leading-[1.143] lg:tracking-[0.007em]">
                {item.title}
                {item.footnote ? <FootnoteRef n={item.footnote} /> : null}
              </h3>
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
