import { Film } from "@/components/product/film.client"
import { FilmGroup, FilmGroupButton } from "@/components/product/film-group.client"
import { Container, Section } from "@/components/product/layout"
import { GetMacWall } from "@/components/product/get-macwall"
import { MacFrame } from "@/components/product/mac-frame"
import { Price } from "@/components/product/price.client"
import { macwall, macwallMinimumMacOSVersion, macwallTrial } from "@/lib/macwall-site"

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
 * The width cap that keeps the whole hero (headline, Mac and price strip)
 * on the first screen of a laptop: the drawing is 1.608 times as wide as
 * it is tall, and about 24.75rem of nav, ribbon, headline and strip sit
 * above and below it. The Mac and the row under it share it, so the play
 * button lines up with the Mac's right edge.
 */
const HERO_WIDTH =
  "max-w-[64rem] lg:max-w-[min(64rem,max(40rem,calc((100svh-24.75rem)*1.608)))]"

/**
 * The media hero: product name, the page's only h1, a drawn Mac playing a
 * live wallpaper, then the price strip with the Download pill (Send to my
 * Mac on phones and Windows, via GetMacWall). `#film` is the Mac's anchor.
 *
 * The film's one play/pause button never covers the price: from 768px it
 * sits under the Mac at its right edge, on the strip's row; on phones,
 * where that row is the stacked price and button, it sits in the screen's
 * bottom-right corner. The button shows what the film is about to do from
 * the first paint (FilmGroupButton), so it never flips from Play to Pause.
 *
 * On phones the Mac runs past the text column on both sides (the base is
 * cut by the window edge, the screen about 90% of the width), so the
 * wallpaper reads at phone size; the section clips the overflow.
 */
export function Hero() {
  return (
    <Section
      tone="light"
      space="none"
      aria-labelledby="home-hero-title"
      className="overflow-x-clip pt-10 pb-14 md:pt-16 md:pb-24 lg:pt-10 lg:pb-16"
    >
      <Container width="wide">
        <header className="text-center font-system">
          <p className="text-[17px] leading-[1.18] font-semibold tracking-[-0.022em] md:text-[21px] md:leading-[1.1] md:tracking-[0.011em]">
            {macwall.name}
          </p>
          <h1
            id="home-hero-title"
            className="mx-auto mt-2 max-w-[14ch] text-[48px] leading-[1.08] font-semibold tracking-[-0.003em] text-balance md:mt-3 md:max-w-none md:text-[64px] md:leading-[1.0625] md:tracking-[-0.009em] lg:text-[80px] lg:leading-[1.05] lg:tracking-[-0.015em]"
          >
            Live wallpaper. Made for Mac.
          </h1>
        </header>

        <FilmGroup>
          <div id="film" className={`relative mx-auto mt-8 scroll-mt-24 md:mt-12 lg:mt-8 ${HERO_WIDTH}`}>
            <MacFrame
              glare
              className="-ml-[9.25vw] w-[106vw] md:ml-0 md:w-full"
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
              {/* Phones: the button in the screen's corner (the frame
                  stretches this layer over the screen). */}
              <div className="pointer-events-none md:hidden">
                <FilmGroupButton
                  label="the film"
                  className="pointer-events-auto absolute right-3 bottom-3 size-11 bg-paper/75 text-ink-strong backdrop-blur-xl backdrop-saturate-[1.8] hover:bg-paper/90"
                />
              </div>
            </MacFrame>
          </div>

          <div className={`relative mx-auto mt-6 md:mt-8 lg:mt-6 ${HERO_WIDTH}`}>
            <div className="mx-auto flex w-fit max-w-full flex-col items-center gap-4 text-center font-system md:flex-row md:gap-10 md:rounded-full md:bg-paper/90 md:py-3 md:pr-3 md:pl-8 md:text-left md:shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_8px_28px_-8px_rgb(0_0_0/0.18)] md:backdrop-blur-xl md:backdrop-saturate-[1.8]">
              <div>
                <p className="text-lede leading-[1.24] font-semibold text-ink-strong">
                  Free for {macwallTrial.hours} hours. Then <Price offer="permanent" /> once.
                </p>
                <p className="mt-1 text-fine text-ink-soft">
                  Requires {macwallMinimumMacOSVersion} or later.
                </p>
              </div>
              <GetMacWall location="home_hero" size="md" className="shrink-0">
                Download
              </GetMacWall>
            </div>
            <FilmGroupButton
              label="the film"
              className="absolute top-1/2 right-0 hidden size-11 -translate-y-1/2 md:flex"
            />
          </div>
        </FilmGroup>
      </Container>
    </Section>
  )
}
