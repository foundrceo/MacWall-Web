import {
  Clock01Icon,
  CloudDownloadIcon,
  CreditCardIcon,
  GridViewIcon,
  Infinity01Icon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import type { ReactNode } from "react"

import { AppleLogo } from "@/components/brand/apple-logo"
import { Film } from "@/components/product/film.client"
import { GetMacWall } from "@/components/product/get-macwall"
import { FloatingBuyPill } from "@/components/product/floating-buy-pill.client"
import { Container, Section } from "@/components/product/layout"
import { MacBookPro } from "@/components/product/macbook-pro"
import { Price } from "@/components/product/price.client"
import { PricingAction } from "@/components/product/tracked-action"
import { WaveText } from "@/components/product/wave-text.client"
import { licenseOfferCheckoutPath } from "@/lib/license/offers.shared"
import { productFilms } from "@/lib/marketing-assets-urls"
import { macwallPricingCopy } from "@/lib/macwall-pricing-copy"
import { macwallCatalog, macwallSocialProof, macwallTrial } from "@/lib/macwall-site"
import { MACS_PER_KEY } from "@/lib/pricing/mac-seats"
import { cn } from "@/lib/utils"

import { Feedback } from "./feedback.client"

const reviews = macwallPricingCopy.reviews.items.filter((review) => review.featured)
/** The pricing page's feature cards, as night tiles (owner, 2026-12-25). */
const facts = [
  {
    icon: CloudDownloadIcon,
    accent: "text-link-night",
    value: macwallSocialProof.downloadsLabel,
    label: "downloads",
  },
  {
    icon: GridViewIcon,
    accent: "text-accent-violet",
    value: macwallCatalog.liveCountLabel,
    label: "live wallpapers",
  },
  {
    icon: Clock01Icon,
    accent: "text-accent-orange",
    value: `${macwallTrial.hours} hours`,
    label: macwallTrial.requiresCard ? "free trial" : "free, no card",
  },
  {
    icon: Infinity01Icon,
    accent: "text-accent-yellow",
    value: "Pay once",
    label: "no subscription",
  },
]

/**
 * The words the hero carries. Defaults are the home's; /tiktok passes its
 * ad-matched copy (owner, 2026-12-13: "use same ... change the text").
 */
export type HeroCopy = {
  /** Small line above the headline (none on the home). */
  eyebrow?: ReactNode
  /** The headline's first line, run through the blue wave. */
  lead?: ReactNode
  /** The headline's second line, white; "Mac" after the Apple logo. */
  restBefore?: ReactNode
  /** The paragraph under the headline. */
  lede?: ReactNode
  /** Analytics locations for the two buttons. */
  tryLocation?: string
  buyLocation?: string
}

export function Hero({
  eyebrow,
  lead = "Live wallpaper.",
  restBefore = "Made for",
  lede,
  tryLocation = "home_hero",
  buyLocation = "home_hero_buy",
}: HeroCopy = {}) {
  return (
    <Section
      tone="dark"
      space="none"
      aria-labelledby="home-hero-title"
      className="overflow-x-clip pt-14 pb-12 md:py-16"
    >
      <Container width="wide">
        <header className="mx-auto max-w-[56rem] text-center font-system">
          {eyebrow ? (
            <p className="mb-3 text-[17px] leading-[1.18] font-semibold tracking-[-0.022em] text-night-soft md:mb-4 md:text-[21px] md:leading-[1.1] md:tracking-[0.011em]">
              {eyebrow}
            </p>
          ) : null}
          <h1
            id="home-hero-title"
            className="text-[40px] leading-[1.1] font-semibold tracking-[0em] text-balance sm:text-[48px] sm:leading-[1.08] sm:tracking-[-0.003em] md:text-[64px] md:leading-[1.0625] md:tracking-[-0.009em] lg:text-[80px] lg:leading-[1.05] lg:tracking-[-0.015em]"
          >
            {/* A blue wave with a white glint runs through it once, then it
                rests in MacWall's cyan to blue (owner, 2026-12-13). */}
            <WaveText
              className="block"
              rest="linear-gradient(to right, var(--color-brand), var(--color-link-night))"
            >
              {lead}
            </WaveText>{" "}
            <span className="block">
              {restBefore}{" "}
              <span className="whitespace-nowrap">
                <AppleLogo className="mr-[0.14em]" />
                Mac.
              </span>
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-[40rem] text-[19px] md:max-w-[50rem] leading-[1.42] tracking-[0.012em] text-balance text-night-soft md:mt-8 md:text-[21px] md:leading-[1.38] md:tracking-[0.011em]">
            {lede ?? (
              <>
                {macwallCatalog.liveCountLabel} live wallpapers, most in 4K, on
                your desktop and Lock Screen.{" "}
                <span className="md:block">
                  Pay once for Pro. No subscription.
                </span>
              </>
            )}
          </p>

          <div
            id="hero-cta"
            className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4"
          >
            <GetMacWall
              location={tryLocation}
              size="lg"
              sendLabel="Send to my Mac"
              className="group/cta min-w-[11rem] max-sm:w-64 md:h-12 md:px-8"
            >
              <HeroLabel icon={<AppleLogo className="h-5 w-auto" />}>
                Try it free
              </HeroLabel>
            </GetMacWall>
            <PricingAction
              href={licenseOfferCheckoutPath("permanent")}
              location={buyLocation}
              size="lg"
              className="group/cta min-w-[11rem] bg-night-ink text-action hover:bg-paper active:bg-night-ink max-sm:w-64 md:h-12 md:px-8"
            >
              <HeroLabel icon={<HugeiconsIcon icon={CreditCardIcon} size={24} strokeWidth={1.8} />}>
                Buy · <Price offer="permanent" strike={false} />, once
              </HeroLabel>
            </PricingAction>
          </div>
          <p className="mt-5 text-[14px] leading-[1.43] tracking-[-0.016em] text-balance text-night-faint">
            Free {macwallTrial.hours}-hour trial
            {!macwallTrial.requiresCard && " · No card required"}
            <span className="block sm:inline">
              <span className="hidden sm:inline"> · </span>
              One license for {MACS_PER_KEY} Macs
            </span>
          </p>
        </header>

        <div id="film" className="mx-auto mt-8 max-w-page scroll-mt-24">
          <MacBookPro priority className="max-md:left-1/2 max-md:w-[96vw] max-md:-translate-x-1/2">
            <Film {...productFilms.hero} fill fit="contain" priority controls="none" tone="dark" />
          </MacBookPro>
        </div>
        <ul className="mx-auto mt-12 grid max-w-page grid-cols-2 gap-2.5 font-system sm:gap-4 md:mt-16 lg:grid-cols-4 lg:gap-5">
          {facts.map(({ icon, accent, value, label }) => (
            <li
              key={label}
              className="rounded-tile-sm bg-night-tile p-5 squircle sm:rounded-tile sm:p-7"
            >
              <HugeiconsIcon
                icon={icon}
                strokeWidth={2}
                aria-hidden
                className={cn(
                  "size-8 sm:size-10 [&_path]:fill-current [&_path]:[fill-opacity:0.14]",
                  accent
                )}
              />
              <p className="mt-4 text-[17px] leading-[1.4] font-semibold tracking-[-0.022em] sm:mt-5">
                <span className="block text-night-ink">{value}</span>{" "}
                <span className="block text-night-soft">{label}</span>
              </p>
            </li>
          ))}
        </ul>
        <div className="pt-20 font-system md:pt-28">
          <Feedback reviews={reviews} />
        </div>
        <FloatingBuyPill anchorId="hero-cta" avoidId="home-highlights-controls">
          <BuyPill
            tryLocation={`${tryLocation}_float`}
            buyLocation={`${buyLocation}_float`}
          />
        </FloatingBuyPill>
      </Container>
    </Section>
  )
}

/** Keep the accessible label and pill width while swapping the visible content. */
function HeroLabel({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <span className="relative">
      <span className="transition-opacity duration-200 ease-apple group-hover/cta:opacity-0 group-focus-visible/cta:opacity-0 group-active/cta:opacity-0 motion-reduce:transition-none">
        {children}
      </span>
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 grid place-items-center opacity-0 transition-opacity duration-200 ease-apple group-hover/cta:opacity-100 group-focus-visible/cta:opacity-100 group-active/cta:opacity-100 motion-reduce:transition-none"
      >
        {icon}
      </span>
    </span>
  )
}

/** Trial and localized one-time price, shown once the hero actions scroll away. */
function BuyPill({
  tryLocation,
  buyLocation,
}: {
  tryLocation: string
  buyLocation: string
}) {
  return (
    <div className="flex w-max max-w-[calc(100vw-1.5rem)] items-center gap-1.5 rounded-full bg-night-tile/85 py-1.5 pr-1.5 pl-4 font-system shadow-[0_0_0_1px_rgb(255_255_255/0.08),0_12px_40px_-12px_rgb(0_0_0/0.6)] backdrop-blur-2xl backdrop-saturate-[1.8] sm:py-2 sm:pr-2 sm:pl-6">
      <p className="mr-1 text-left text-fine text-night-ink">
        <span className="block leading-[1.29] font-semibold tracking-[-0.016em] min-[390px]:text-[14px] sm:text-[17px] sm:tracking-[-0.022em]">
          From <Price offer="permanent" strike={false} />, once.
        </span>
        <span className="block whitespace-nowrap text-night-ink/80 sm:text-[14px]">
          Try it free for {macwallTrial.hours} hrs.
        </span>
      </p>
      <PricingAction
        href={licenseOfferCheckoutPath("permanent")}
        location={`${buyLocation}_pill`}
        size="md"
        className="h-9 px-3 text-[14px] min-[390px]:px-4 sm:h-11 sm:px-6 sm:text-[17px]"
      >
        Buy
      </PricingAction>
      <GetMacWall
        location={`${tryLocation}_pill`}
        size="md"
        sendLabel="Send to Mac"
        className="h-9 bg-night-ink px-3 text-[14px] text-action hover:bg-paper active:bg-night-ink min-[390px]:px-4 sm:h-11 sm:px-6 sm:text-[17px]"
      >
        Download
      </GetMacWall>
    </div>
  )
}
