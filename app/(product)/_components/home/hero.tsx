import {
  BatteryFullIcon,
  Clock01Icon,
  CloudDownloadIcon,
  GridViewIcon,
  Infinity01Icon,
  LaptopIcon,
  MoneyReceiveCircleIcon,
  SquareLock02Icon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import type { ReactNode } from "react"

import { AppleLogo } from "@/components/brand/apple-logo"
import { Film } from "@/components/product/film.client"
import { CopyMacLink } from "@/components/product/mac-link.client"
import { platformHideClass } from "@/components/product/on-platform"
import { GetLicenseButton } from "@/components/product/get-license.client"
import { GetMacWall } from "@/components/product/get-macwall"
import { FloatingBuyPill } from "@/components/product/floating-buy-pill.client"
import { Container, Section } from "@/components/product/layout"
import { MacBookPro } from "@/components/product/macbook-pro"
import { Price } from "@/components/product/price.client"
import { WaveText } from "@/components/product/wave-text.client"
import { productFilms } from "@/lib/marketing-assets-urls"
import { macwallPricingCopy } from "@/lib/macwall-pricing-copy"
import {
  macwall,
  macwallCatalog,
  macwallMinimumMacOSVersion,
  macwallTrial,
} from "@/lib/macwall-site"
import { MACS_PER_KEY } from "@/lib/pricing/mac-seats"
import { getDownloadsLabel } from "@/lib/social-proof/downloads"
import { cn } from "@/lib/utils"

import { Feedback } from "./feedback.client"

const reviews = macwallPricingCopy.reviews.items.filter(
  (review) => review.featured
)
/**
 * One set of night tiles, all built alike (owner, 2026-12-31). The first four
 * say what you get, the last four why it is safe to try. /pricing has every
 * feature the same way.
 */
const facts = [
  // No value: the live downloads count, read when the page renders.
  {
    icon: CloudDownloadIcon,
    accent: "text-link-night",
    value: null,
    label: "downloads",
  },
  {
    icon: GridViewIcon,
    accent: "text-accent-violet",
    value: macwallCatalog.liveCountLabel,
    label: "catalog entries",
  },
  {
    icon: SquareLock02Icon,
    accent: "text-brand",
    value: "Lock Screen",
    label: "live on macOS 26+",
  },
  {
    icon: BatteryFullIcon,
    accent: "text-accent-green",
    value: "Easy on battery",
    label: "pauses in full screen",
  },
  {
    icon: LaptopIcon,
    accent: "text-accent-teal",
    value: `${macwallMinimumMacOSVersion}+`,
    label: "Apple silicon, Intel",
  },
  {
    icon: Clock01Icon,
    accent: "text-accent-orange",
    value: `${macwallTrial.days} days`,
    label: macwallTrial.requiresCard ? "free trial" : "free, no card",
  },
  {
    icon: Infinity01Icon,
    accent: "text-accent-yellow",
    value: "Pay once",
    label: `${MACS_PER_KEY} Macs, no renewals`,
  },
  {
    icon: MoneyReceiveCircleIcon,
    accent: "text-link-night",
    value: `${macwall.refundWindowDays}-day refund`,
    label: "no reason needed",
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
  /** Analytics location for Get Pro inside the license popup. */
  checkoutLocation?: string
}

export async function Hero({
  eyebrow,
  lead = "Live wallpaper.",
  restBefore = "Made for",
  lede,
  tryLocation = "home_hero",
  buyLocation = "home_hero_buy",
  checkoutLocation = "hero_pro_modal",
}: HeroCopy = {}) {
  const downloads = await getDownloadsLabel()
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
          <p className="mx-auto mt-6 max-w-[40rem] text-[19px] leading-[1.42] tracking-[0.012em] text-balance text-night-soft md:mt-8 md:max-w-[50rem] md:text-[21px] md:leading-[1.38] md:tracking-[0.011em]">
            {lede ?? (
              <>
                Pick a wallpaper and your desktop and Lock Screen come alive.{" "}
                <span className="md:block">
                  {macwallCatalog.liveCountLabel} catalog entries, most labeled
                  4K.
                </span>
              </>
            )}
          </p>

          <div
            id="hero-cta"
            className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"
          >
            <GetMacWall
              location={tryLocation}
              variant="solid"
              size="lg"
              sendLabel="Send to my Mac"
              className="h-12 min-w-[11rem] gap-2 px-7 max-sm:w-64"
            >
              {/* The leaf adds height on top, so the fruit centres 1px up. */}
              <AppleLogo className="h-[18px] shrink-0 -translate-y-px" />
              Download
            </GetMacWall>
            {/* The popup first, then Stripe (owner, 2026-12-31). */}
            <GetLicenseButton
              location={buyLocation}
              checkoutLocation={checkoutLocation}
              variant="quiet"
              size="lg"
              className="h-12 min-w-[11rem] px-7 max-sm:w-64"
            />
          </div>
          <p className="mt-3.5 text-[12px] leading-[1.4] tracking-[-0.01em] text-balance text-night-faint">
            {/* Three facts, in the order a visitor asks: what it costs to try,
                what the catch is, will it run (owner, 2026-12-31). The rest
                are in the tiles below. */}
            Free {macwallTrial.days}-day trial
            {!macwallTrial.requiresCard && " · No card required"} ·{" "}
            <span className="whitespace-nowrap">
              {macwallMinimumMacOSVersion} or later
            </span>
          </p>
          <div className={cn("mt-3", platformHideClass("not-mac"))}>
            <CopyMacLink location={tryLocation} />
          </div>
        </header>

        <div id="film" className="mx-auto mt-8 max-w-page scroll-mt-24">
          <MacBookPro
            priority
            className="max-md:left-1/2 max-md:w-[96vw] max-md:-translate-x-1/2"
          >
            <Film
              {...productFilms.hero}
              fill
              fit="contain"
              priority
              controls="none"
              tone="dark"
            />
          </MacBookPro>
        </div>
        <ul
          aria-label="MacWall at a glance"
          className="mx-auto mt-12 grid max-w-page grid-cols-2 gap-2.5 font-system sm:gap-4 md:mt-16 lg:grid-cols-4 lg:gap-5"
        >
          {facts.map(({ icon, accent, value, label }) => (
            <li
              key={label}
              className="rounded-tile-sm bg-night-tile p-4 squircle sm:rounded-tile sm:p-7 lg:p-6"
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
                <span className="block text-night-ink">
                  {value ?? downloads}
                </span>{" "}
                <span className="block text-[13px] tracking-[-0.02em] text-balance text-night-soft min-[350px]:whitespace-nowrap sm:text-[17px] sm:tracking-[-0.022em]">
                  {label}
                </span>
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

/**
 * Trial and localized one-time price, shown once the hero actions scroll away,
 * with the hero's own two buttons in the floating nav's order.
 */
function BuyPill({
  tryLocation,
  buyLocation,
}: {
  tryLocation: string
  buyLocation: string
}) {
  return (
    <div data-tone="dark" className="contents">
      <div className="flex w-max max-w-[calc(100vw-1.5rem)] items-center gap-1.5 rounded-full bg-night-tile/85 py-1.5 pr-1.5 pl-4 font-system shadow-[0_0_0_1px_rgb(255_255_255/0.08),0_12px_40px_-12px_rgb(0_0_0/0.6)] backdrop-blur-2xl backdrop-saturate-[1.8] sm:py-2 sm:pr-2 sm:pl-6">
        <p className="mr-1 text-left text-fine text-night-ink">
          <span className="block leading-[1.29] font-semibold tracking-[-0.016em] min-[390px]:text-[14px] sm:text-[17px] sm:tracking-[-0.022em]">
            From <Price offer="permanent" strike={false} />, once.
          </span>
          <span className="block whitespace-nowrap text-night-ink/80 sm:text-[14px]">
            Plus tax. {macwallTrial.days} days free first.
          </span>
        </p>
        <GetLicenseButton
          location={`${buyLocation}_pill_open`}
          checkoutLocation={`${buyLocation}_pill`}
          variant="quiet"
          size="md"
          className="h-10 px-5 text-[14px] sm:h-11 sm:px-6 sm:text-[15px] on-dark:bg-white/[0.12] on-dark:hover:bg-white/[0.18]"
        >
          Buy
        </GetLicenseButton>
        {/* Phones have Download in the bar at the top; both don't fit here. */}
        <GetMacWall
          location={`${tryLocation}_pill`}
          variant="solid"
          size="md"
          sendLabel="Send to Mac"
          className="h-11 px-5 text-[15px] max-sm:hidden"
        >
          <AppleLogo className="h-4 shrink-0 -translate-y-px" />
          Download
        </GetMacWall>
      </div>
    </div>
  )
}
