import type { ReactNode } from "react"

import { AppleLogo } from "@/components/brand/apple-logo"
import { Film } from "@/components/product/film.client"
import { FilmGroup } from "@/components/product/film-group.client"
import { FootnoteRef } from "@/components/product/footnote-ref"
import { GetMacWall } from "@/components/product/get-macwall"
import { FloatingBuyPill } from "@/components/product/floating-buy-pill.client"
import { Container, Section } from "@/components/product/layout"
import { MacFrame } from "@/components/product/mac-frame"
import { Price } from "@/components/product/price.client"
import { PricingAction } from "@/components/product/tracked-action"
import { WaveText } from "@/components/product/wave-text.client"
import { licenseOfferCheckoutPath } from "@/lib/license/offers.shared"
import {
  MARKETING_HERO_VIDEO_POSTER_PATH,
  MARKETING_HERO_VIDEO_POSTER_SMALL_PATH,
} from "@/lib/marketing-assets-urls"
import { macwallCatalog, macwallTrial } from "@/lib/macwall-site"
import { MACS_PER_KEY } from "@/lib/pricing/mac-seats"

/**
 * The hero film: MacWall itself, recorded on a Mac (1662×1080, the drawn
 * Mac's screen ratio; the owner chose the lime-green BMW it opens on,
 * 2026-12-13). The BMW plays on the desktop, MacWall opens, one click sets
 * “Aerial Ocean Waves”, then a song starts and its record and lyrics fill
 * the desktop; it loops back to the BMW. Served from /public; phones get
 * their own cut. Reduced motion rests on the poster. Keep `HERO_VIDEO` in
 * app/(product)/page.tsx in step.
 */
const HERO_FILM = {
  src: "/media/home/hero-app-film.mp4",
  poster: MARKETING_HERO_VIDEO_POSTER_PATH,
  srcPhone: "/media/home/hero-app-film-phone.mp4",
  posterPhone: MARKETING_HERO_VIDEO_POSTER_SMALL_PATH,
  endFrame: MARKETING_HERO_VIDEO_POSTER_PATH,
  label:
    "MacWall on a Mac: a live wallpaper of a lime-green BMW on a motorway at night plays on the desktop; MacWall opens and sets an ocean wallpaper with one click; then a song plays, and its record and lyrics fill the desktop",
} as const

/**
 * The dark hero, after the owner's reference (2026-12-13): a black band with
 * the page's only h1 on two lines (the first in MacWall's cyan), a one-line
 * lede, two pills (Try it free, Buy at the visitor's own price), a fine-print
 * row, then a dark Mac playing the hero film over a soft glow, cut by the
 * band's foot on a laptop screen so the page reads on. `#film` is the Mac's
 * anchor. The film's one play/pause button sits in the screen's corner.
 *
 * On phones the Mac runs past the text column on both sides, so the
 * wallpaper reads at phone size; the section clips the overflow.
 */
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
      className="overflow-x-clip pt-14 pb-12 md:pt-20 md:pb-16 lg:pt-24 lg:pb-16"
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
                your desktop and Lock Screen
                <FootnoteRef n={1} />.{" "}
                <span className="md:block">
                  One price, paid once, for every Mac you own.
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
              className="min-w-[11rem] max-sm:w-64 md:h-12 md:px-8"
            >
              Try it free
            </GetMacWall>
            <PricingAction
              href={licenseOfferCheckoutPath("permanent")}
              location={buyLocation}
              size="lg"
              className="min-w-[11rem] bg-night-ink text-action hover:bg-paper active:bg-night-ink max-sm:w-64 md:h-12 md:px-8"
            >
              {/* One text run: the pill's flex gap would split it at the price. */}
              <span>
                Buy · <Price offer="permanent" strike={false} />, once
              </span>
            </PricingAction>
          </div>
          <p className="mt-5 text-[14px] leading-[1.43] tracking-[-0.016em] text-balance text-night-faint">
            Free {macwallTrial.hours}-hour trial · {MACS_PER_KEY} Macs on one
            license · No subscription
          </p>
        </header>

        <FilmGroup>
          <div
            id="film"
            className="relative mx-auto mt-12 max-w-[64rem] scroll-mt-24 md:mt-16 lg:mt-20"
          >
            {/* A soft light behind the Mac, so the dark frame lifts off black. */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-[-12%] -top-[18%] bottom-[-8%] bg-radial from-night-ink/12 to-transparent to-70%"
            />
            <MacFrame
              finish="dark"
              className="relative -ml-[9.25vw] w-[106vw] md:ml-0 md:w-full"
            >
              <Film
                fill
                priority
                src={HERO_FILM.src}
                srcPhone={HERO_FILM.srcPhone}
                poster={HERO_FILM.poster}
                posterPhone={HERO_FILM.posterPhone}
                endFrame={HERO_FILM.endFrame}
                label={HERO_FILM.label}
              />
            </MacFrame>
          </div>

          {/* No pill in the hero itself (owner, 2026-12-13): the price pill
              only springs up from the bottom once the hero's buttons have
              scrolled away, and follows the visitor down the page. */}
          <FloatingBuyPill anchorId="hero-cta">
            <BuyPill
              tryLocation={`${tryLocation}_float`}
              buyLocation={`${buyLocation}_float`}
            />
          </FloatingBuyPill>
        </FilmGroup>
      </Container>
    </Section>
  )
}

/**
 * The compact price pill (owner, 2026-12-13, after an Apple-style reference):
 * "From {price}, once." and two buttons, hugging its content, a size smaller
 * on phones. The same pill floats at the bottom once the hero's has scrolled
 * away (FloatingBuyPill), with its own analytics locations.
 */
function BuyPill({
  tryLocation,
  buyLocation,
}: {
  tryLocation: string
  buyLocation: string
}) {
  return (
    <div className="flex w-max max-w-[calc(100vw-1.5rem)] items-center gap-1.5 rounded-full bg-night-tile/85 py-1.5 pr-1.5 pl-4 font-system shadow-[0_0_0_1px_rgb(255_255_255/0.08),0_12px_40px_-12px_rgb(0_0_0/0.6)] backdrop-blur-2xl backdrop-saturate-[1.8] sm:py-2 sm:pr-2 sm:pl-6">
      <p className="mr-1 text-[14px] leading-[1.29] font-semibold tracking-[-0.016em] whitespace-nowrap text-night-ink sm:text-[17px] sm:tracking-[-0.022em]">
        {/* The smallest phones keep the price alone, so the pill always fits. */}
        <span className="max-[389px]:hidden">From </span>
        <Price offer="permanent" strike={false} />
        <span className="max-[389px]:hidden">, once.</span>
      </p>
      <PricingAction
        href={licenseOfferCheckoutPath("permanent")}
        location={`${buyLocation}_pill`}
        size="md"
        className="h-9 px-4 text-[14px] sm:h-11 sm:px-6 sm:text-[17px]"
      >
        Buy
      </PricingAction>
      <GetMacWall
        location={`${tryLocation}_pill`}
        size="md"
        sendLabel="Send to Mac"
        className="h-9 bg-night-ink px-4 text-[14px] text-action hover:bg-paper active:bg-night-ink sm:h-11 sm:px-6 sm:text-[17px]"
      >
        Download
      </GetMacWall>
    </div>
  )
}
