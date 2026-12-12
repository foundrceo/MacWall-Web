import { AppleLogo } from "@/components/brand/apple-logo"
import { Film } from "@/components/product/film.client"
import { FilmGroup, FilmGroupButton } from "@/components/product/film-group.client"
import { FootnoteRef } from "@/components/product/footnote-ref"
import { GetMacWall } from "@/components/product/get-macwall"
import { Container, Section } from "@/components/product/layout"
import { MacFrame } from "@/components/product/mac-frame"
import { Price } from "@/components/product/price.client"
import { PricingAction } from "@/components/product/tracked-action"
import { WaveText } from "@/components/product/wave-text.client"
import { licenseOfferCheckoutPath } from "@/lib/license/offers.shared"
import { macwallCatalog, macwallTrial } from "@/lib/macwall-site"
import { MACS_PER_KEY } from "@/lib/pricing/mac-seats"

/**
 * The hero film: the catalog's own 4K Nature wallpaper “Autumn Train At
 * Golden Sunset” (from the file MacWall downloads), cut to the capture
 * Mac's screen (3024×1964) and encoded at 1920×1246 as a seamless 16 s
 * loop: one whole crossing of the train, the last second dissolving into
 * the first while the bridge is empty. It starts with the train mid-bridge,
 * so the first frame already reads as a scene. Phones get a 1024px cut of
 * the same loop and a half-size start frame; reduced motion rests on the
 * end frame. Keep `HERO_VIDEO` in app/(product)/page.tsx in step.
 */
const HERO_FILM = {
  src: "/media/home/hero-train-screen.mp4",
  poster: "/media/home/hero-train-screen-poster.avif",
  srcPhone: "/media/home/hero-train-phone.mp4",
  posterPhone: "/media/home/hero-train-screen-poster@half.avif",
  endFrame: "/media/home/hero-train-screen-end.avif",
  label:
    "MacWall playing the 4K live wallpaper “Autumn Train At Golden Sunset” on a Mac: a little train crosses a stone bridge over a still lake, under an orange sky with autumn trees and leaves drifting down",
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
export function Hero() {
  return (
    <Section
      tone="dark"
      space="none"
      aria-labelledby="home-hero-title"
      className="overflow-x-clip pt-14 pb-14 md:pt-20 md:pb-20 lg:pt-24 lg:pb-24"
    >
      <Container width="wide">
        <header className="mx-auto max-w-[56rem] text-center font-system">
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
              Live wallpaper.
            </WaveText>{" "}
            <span className="block">
              Made for{" "}
              <span className="whitespace-nowrap">
                <AppleLogo className="mr-[0.14em]" />
                Mac.
              </span>
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-[40rem] text-[19px] md:max-w-[50rem] leading-[1.42] tracking-[0.012em] text-balance text-night-soft md:mt-8 md:text-[21px] md:leading-[1.38] md:tracking-[0.011em]">
            {macwallCatalog.liveCountLabel} live wallpapers, most in 4K, on your
            desktop and Lock Screen
            <FootnoteRef n={1} />.{" "}
            <span className="md:block">
              One price, paid once, for every Mac you own.
            </span>
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
            <GetMacWall
              location="home_hero"
              size="lg"
              sendLabel="Send to my Mac"
              className="min-w-[11rem] max-sm:w-64 md:h-12 md:px-8"
            >
              Try it free
            </GetMacWall>
            <PricingAction
              href={licenseOfferCheckoutPath("permanent")}
              location="home_hero_buy"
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
              glare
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
              <div className="pointer-events-none">
                <FilmGroupButton
                  label="the film"
                  className="pointer-events-auto absolute right-3 bottom-3 size-11 bg-paper/75 text-ink-strong backdrop-blur-xl backdrop-saturate-[1.8] hover:bg-paper/90 md:right-4 md:bottom-4"
                />
              </div>
            </MacFrame>
          </div>
        </FilmGroup>
      </Container>
    </Section>
  )
}
