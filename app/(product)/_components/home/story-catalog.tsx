import Link from "next/link"

import { Action } from "@/components/product/action"
import { Container, Section } from "@/components/product/layout"
import { Film } from "@/components/product/film.client"
import { FilmGroup, FilmGroupButton } from "@/components/product/film-group.client"
import { MacFrame } from "@/components/product/mac-frame"
import { Em, StoryHeader } from "@/components/product/story-header"
import { macwall, macwallCatalog } from "@/lib/macwall-site"
import { cn } from "@/lib/utils"

/**
 * Product story: the catalog. Apple's three-devices-side-by-side shot, here
 * three of MacWall's own drawn Macs, each playing a real wallpaper from a
 * different category and colour (8 s seamless loops cut from the catalog's
 * own files, playing only while on screen, a still under reduced motion),
 * then the nine categories as chips that open their galleries, and one
 * link to the whole catalog. The three films share one play/pause button
 * under the row, at the right Mac's right edge, so no button covers a
 * wallpaper.
 *
 * From 768px the three Macs fill the wide column edge to edge, the centre
 * one bigger, with about 1% between their bases (overlapping, the drawn
 * bases ran together into one long shelf). On phones the row
 * snaps one column-wide Mac at a time (the highlights' 87.5% card and
 * 6.25% peek), and the chips are one sideways row, so none sits alone on a
 * line.
 */

type Shot = {
  id: string
  category: string
  /** The wallpaper's name in the catalog. */
  name: string
  alt: string
  video: string
  poster: string
  /** The centre Mac is the hero of the row: bigger, first in the source
   *  (so phones start on it), moved to the middle from md. */
  lead?: boolean
}

const SHOTS: readonly Shot[] = [
  {
    id: "nature",
    category: "Nature",
    name: "Tropical Cliffside Cafe",
    alt: "The Nature wallpaper “Tropical Cliffside Cafe” playing on a Mac: a terrace cafe on a green cliff above clear turquoise water, sailboats on the horizon and clouds drifting by",
    video: "/media/home/catalog-film-cafe.mp4",
    poster: "/media/home/catalog-film-cafe-poster.avif",
    lead: true,
  },
  {
    id: "anime",
    category: "Anime",
    name: "Sleepy Rainy Evening",
    alt: "The Anime wallpaper “Sleepy Rainy Evening” playing on a Mac: a girl asleep by a tall window, city lights flickering below at dusk",
    video: "/media/home/catalog-film-anime.mp4",
    poster: "/media/home/catalog-film-anime-poster.avif",
  },
  {
    id: "space",
    category: "Space",
    name: "Astronaut in Nebula Drift",
    alt: "The Space wallpaper “Astronaut in Nebula Drift” playing on a Mac: an astronaut floating among drifting rocks in a violet nebula",
    video: "/media/home/catalog-film-space.mp4",
    poster: "/media/home/catalog-film-space-poster.avif",
  },
]

export function StoryCatalog() {
  return (
    <Section tone="light" space="loose" aria-labelledby="catalog-title">
      <Container width="page">
        <StoryHeader
          eyebrow="Live wallpapers"
          title={
            <span id="catalog-title">
              Pick a world.
              <br />
              Watch it move.
            </span>
          }
          intro={
            <p className="max-md:text-left">
              Pick from <Em>{macwall.categories.length} categories</Em>, from
              quiet nature to anime cities and deep space. Each wallpaper is
              downloaded once, then plays offline, and some come with their
              own sound. When you would rather save battery,{" "}
              <Em>{macwallCatalog.stillCount} stills in 4K</Em> keep the look
              without the motion.
            </p>
          }
        />
      </Container>

      {/* Phones: a full-bleed row that snaps one column-wide Mac at a time,
          the next one peeking at the edge. From md: the wide column, the
          three Macs side by side, filling it. */}
      <FilmGroup>
        <div className="mt-12 md:mx-auto md:mt-16 md:w-[87.5%] md:max-w-wide">
          <div
            role="region"
            aria-label="Three Macs, three live wallpapers"
            tabIndex={0}
            className="flex snap-x snap-mandatory scroll-px-[6.25vw] gap-3 overflow-x-auto overscroll-x-contain px-[6.25vw] pb-1 scrollbar-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-action md:items-end md:justify-between md:gap-0 md:overflow-visible md:px-0 md:pb-0"
          >
            {SHOTS.map((shot) => (
              <figure
                key={shot.id}
                className={cn(
                  "w-[87.5vw] shrink-0 snap-start md:shrink",
                  shot.lead
                    ? "md:order-2 md:w-[41%]"
                    : "md:w-[28.5%]",
                  shot.id === "anime" && "md:order-1",
                  shot.id === "space" && "md:order-3"
                )}
              >
                <MacFrame>
                  <Film
                    fill
                    src={shot.video}
                    poster={shot.poster}
                    label={shot.alt}
                    tone="dark"
                  />
                </MacFrame>
                <figcaption className="mt-3 text-center font-system text-[14px] leading-[1.43] tracking-[-0.016em] text-pretty md:mt-4">
                  <span className="font-semibold text-ink-strong">
                    {shot.category}
                  </span>
                  <span className="text-ink-soft"> · {shot.name}</span>
                </figcaption>
              </figure>
            ))}
          </div>
          <div className="mx-auto mt-4 flex w-[87.5%] justify-end md:mt-6 md:w-auto">
            <FilmGroupButton
              label="the three wallpaper films"
              className="size-11 md:size-9"
            />
          </div>
        </div>
      </FilmGroup>

      <nav aria-label="Wallpaper categories" className="mt-10 md:mx-auto md:mt-14 md:w-[87.5%] md:max-w-page">
        <ul className="flex snap-x gap-2 overflow-x-auto overscroll-x-contain scroll-px-[6.25vw] px-[6.25vw] py-1 scrollbar-none md:flex-wrap md:justify-center md:gap-3 md:overflow-visible md:px-0">
          {macwall.categories.map((category) => (
            <li key={category} className="shrink-0 snap-start">
              <Link
                href={`/wallpapers/${category.toLowerCase()}`}
                prefetch={false}
                className="relative inline-flex h-9 items-center rounded-full bg-paper-alt px-4 font-system text-[14px] font-semibold tracking-[-0.016em] text-ink-strong transition-colors duration-200 ease-apple after:absolute after:inset-x-0 after:-inset-y-1 after:content-[''] hover:bg-paper-sunk focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action motion-reduce:transition-none"
              >
                {category}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <Container width="page">
        <p className="mt-8 text-center md:mt-10">
          <Action href="/wallpapers" variant="link" size="text-lg" chevron>
            Browse the catalog
          </Action>
        </p>
      </Container>
    </Section>
  )
}
