import {
  DashboardSpeed01Icon,
  FavouriteIcon,
  FilterHorizontalIcon,
  ShuffleIcon,
  Sun03Icon,
  VolumeHighIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"

import { Action } from "@/components/product/action"
import { Container, Section } from "@/components/product/layout"
import { Film } from "@/components/product/film.client"
import {
  FilmGroup,
  FilmGroupButton,
} from "@/components/product/film-group.client"
import { MacBookPro } from "@/components/product/macbook-pro"
import { Em, StoryHeader } from "@/components/product/story-header"
import { productFilms } from "@/lib/marketing-assets-urls"
import { macwall, macwallCatalog } from "@/lib/macwall-site"
import { cn } from "@/lib/utils"

// Lead with the landscape on phones; centre it between the other two on desktop.
// The posters are 960px cuts, enough for these small frames. Leave out
// posterPhone, or Film loads the full-size videos on desktop.
const SHOTS = [
  {
    category: "Nature",
    film: { ...productFilms.hills, poster: "/media/home/HomeScreen3-960.avif" },
    position: "md:order-2",
  },
  {
    category: "Cars",
    film: {
      ...productFilms.blossoms,
      poster: "/media/home/HomeScreen2-960.avif",
    },
    position: "md:order-1",
  },
  {
    category: "Anime",
    film: { ...productFilms.halo, poster: "/media/home/HomeScreen5-960.avif" },
    position: "md:order-3",
  },
]

/** The Depth Effect section's cards (`story-depth.tsx`), as night tiles on this black band. */
const FEATURES = [
  {
    icon: FilterHorizontalIcon,
    accent: "text-link-night",
    name: "Filters",
    detail: "Narrow any category to 4K, ultrawide, or wallpapers with sound.",
  },
  {
    icon: FavouriteIcon,
    accent: "text-accent-violet",
    name: "Favorites",
    detail: "Click the heart on a wallpaper to keep it in your Library.",
  },
  {
    icon: ShuffleIcon,
    accent: "text-accent-green",
    name: "Shuffle",
    detail: "Rotate through your favorites at random or play them in order.",
  },
  {
    icon: Sun03Icon,
    accent: "text-accent-yellow",
    name: "Playlists",
    detail: "Set a sunrise for the morning and switch to city lights at dusk.",
  },
  {
    icon: VolumeHighIcon,
    accent: "text-accent-teal",
    name: "Wallpaper sound",
    detail:
      "Keep the ocean waves on and the city quiet. MacWall remembers each choice.",
  },
  {
    icon: DashboardSpeed01Icon,
    accent: "text-accent-orange",
    name: "Playback speed",
    detail:
      "Slow the clouds to half speed or watch them race by at twice the pace.",
  },
]

export function StoryCatalog() {
  return (
    <Section tone="dark" space="loose" aria-labelledby="catalog-title">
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
              downloaded once, then plays offline, and some come with their own
              sound. When you would rather save battery,{" "}
              <Em>{macwallCatalog.stillCount} stills in 4K</Em> keep the look
              without the motion.
            </p>
          }
        />
      </Container>

      <FilmGroup>
        <div className="relative mt-12 md:mx-auto md:mt-16 md:w-[87.5%] md:max-w-wide">
          <div
            role="region"
            aria-label="Three live wallpapers on the Mac desktop"
            tabIndex={0}
            className="scrollbar-none flex snap-x snap-mandatory scroll-px-[6.25vw] items-end gap-3 overflow-x-auto overscroll-x-contain px-[6.25vw] pb-1 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-action md:justify-between md:gap-0 md:overflow-visible md:px-0 md:pb-0"
          >
            {SHOTS.map(({ category, film, position }) => (
              <figure
                key={category}
                className={cn(
                  "w-[87.5vw] shrink-0 snap-start md:w-[32%] md:shrink",
                  position
                )}
              >
                <MacBookPro screen="wide">
                  <Film {...film} fill fit="contain" tone="dark" />
                </MacBookPro>
                <figcaption className="mt-3 flex h-11 items-center justify-center font-system text-[14px] leading-[1.43] font-semibold tracking-[-0.016em] md:mt-4 md:h-9">
                  {category}
                </figcaption>
              </figure>
            ))}
          </div>
          <FilmGroupButton
            label="the three wallpaper films"
            tone="dark"
            className="absolute right-[6.25vw] bottom-1 size-11 md:right-0 md:bottom-0 md:size-9"
          />
        </div>
      </FilmGroup>

      <Container width="page" className="mt-12 md:mt-20">
        <ul className="grid gap-2.5 font-system sm:grid-cols-2 sm:gap-4 md:grid-cols-3 lg:gap-5">
          {FEATURES.map(({ icon, accent, name, detail }) => (
            <li
              key={name}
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
              <h3 className="mt-4 text-[17px] leading-[1.4] font-semibold tracking-[-0.022em] text-night-ink sm:mt-5">
                {name}
              </h3>
              <p className="text-[17px] leading-[1.4] font-semibold tracking-[-0.022em] text-pretty text-night-soft">
                {detail}
              </p>
            </li>
          ))}
        </ul>
      </Container>

      <nav
        aria-label="Wallpaper categories"
        className="mt-12 md:mx-auto md:mt-20 md:w-[87.5%] md:max-w-page"
      >
        <ul className="scrollbar-none flex snap-x scroll-px-[6.25vw] gap-2 overflow-x-auto overscroll-x-contain px-[6.25vw] py-1 md:flex-wrap md:justify-center md:gap-3 md:overflow-visible md:px-0">
          {macwall.categories.map((category) => (
            <li key={category} className="shrink-0 snap-start">
              <Link
                href={`/wallpapers/${category.toLowerCase()}`}
                prefetch={false}
                className="relative inline-flex h-9 items-center rounded-full bg-night-tile px-4 font-system text-[14px] font-semibold tracking-[-0.016em] text-night-ink transition-colors duration-200 ease-apple after:absolute after:inset-x-0 after:-inset-y-1 after:content-[''] hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link-night motion-reduce:transition-none"
              >
                {category}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <Container width="page">
        <p className="mt-8 text-center md:mt-10">
          <Action
            href="/wallpapers"
            variant="link-night"
            size="text-lg"
            chevron
          >
            Browse the catalog
          </Action>
        </p>
      </Container>
    </Section>
  )
}
