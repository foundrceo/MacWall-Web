import { Container, Section } from "@/components/product/layout"
import { macwallCatalog, macwallLockScreenMacOSVersion } from "@/lib/macwall-site"

import { HighlightsGallery, type Highlight } from "./highlights.client"

/**
 * "Get the highlights.": eight shipped features as an auto-advancing gallery
 * of big white cards. Captions and media live here (server); the gallery
 * island handles scrolling, timing, films and controls.
 *
 * Media (public/media/home), real captures of the app on a 3024×1964 screen,
 * or the catalog's own wallpaper files:
 * - `screen`: the full screen at 1920×1246, shown on a drawn Mac lid on
 *   tablets and wider.
 * - `tall`: a 4:5 crop at 1080×1350 for phones (full-bleed under the caption).
 * - `pair`: a drawn display and laptop, each with its own wallpaper film.
 * - The Lock Screen slide plays the catalog's own "Mount Fuji" (8 s seamless
 *   loops cut from its 4K file) under the Lock Screen and the song's lyrics,
 *   drawn in HTML after the app's own layout (`overlay: "lock-screen"`),
 *   because a locked Mac can't be recorded.
 * Films carry a start frame (poster) and an end frame (what reduced motion
 * shows); `seconds` is how long the slide stays, so a film is never cut off.
 */
const m = (name: string) => `/media/home/${name}`

const HIGHLIGHTS: Highlight[] = [
  {
    id: "catalog",
    lines: [
      `${macwallCatalog.liveCountLabel} live wallpapers.`,
      "Most of them in 4K.",
    ],
    seconds: 10,
    media: {
      alt: "Five real MacWall desktops, two seconds each: an anime city at dusk, a mountain lake at sunrise, an astronaut in a nebula, a city skyline at night and rain on a window",
      loop: true,
      screen: {
        video: m("highlight-catalog-screen.mp4"),
        poster: m("highlight-catalog-screen-poster.avif"),
        endFrame: m("highlight-catalog-screen-end.avif"),
      },
      tall: {
        video: m("highlight-catalog-tall.mp4"),
        poster: m("highlight-catalog-tall-poster.avif"),
        endFrame: m("highlight-catalog-tall-end.avif"),
      },
    },
  },
  {
    id: "music",
    lines: ["Your song, on your desktop.", "Word by word."],
    seconds: 10.4,
    media: {
      alt: "A song fills a Mac’s desktop: the live wallpaper gives way to the cover and the spinning record of “Midnight Echoes”, and its lyrics land word by word beside them",
      loop: true,
      screen: {
        video: m("highlight-music-screen.mp4"),
        poster: m("highlight-music-screen-poster.avif"),
        endFrame: m("highlight-music-screen-end.avif"),
      },
      tall: {
        video: m("highlight-music-tall.mp4"),
        poster: m("highlight-music-tall-poster.avif"),
        endFrame: m("highlight-music-tall-end.avif"),
      },
    },
  },
  {
    id: "lock-screen",
    lines: ["Live on your Lock Screen.", "With the words of your song."],
    note: `Requires ${macwallLockScreenMacOSVersion} or later.`,
    seconds: 8,
    media: {
      alt: "A Mac’s Lock Screen: the live wallpaper “Mount Fuji” at sunset moving behind the date and the clock, and the lyrics of “Midnight Echoes” between the clock and Touch ID or Enter Password, the words being sung lit",
      loop: true,
      overlay: "lock-screen",
      screen: {
        video: m("highlight-lock-fuji-screen.mp4"),
        poster: m("highlight-lock-fuji-screen-poster.avif"),
        endFrame: m("highlight-lock-fuji-screen-end.avif"),
      },
      tall: {
        video: m("highlight-lock-fuji-tall.mp4"),
        poster: m("highlight-lock-fuji-tall-poster.avif"),
        endFrame: m("highlight-lock-fuji-tall-end.avif"),
      },
    },
  },
  {
    id: "notch",
    lines: ["A notch that does more.", "Music, files, timers and tools."],
    seconds: 10,
    media: {
      alt: "The top of a Mac screen: the Notch Hub opens from the camera to the playing song, then to the Shelf with files on it, then to its other tools, and closes again",
      loop: true,
      screen: {
        video: m("highlight-notch-screen.mp4"),
        poster: m("highlight-notch-screen-poster.avif"),
        endFrame: m("highlight-notch-screen-end.avif"),
      },
      tall: {
        video: m("highlight-notch-tall.mp4"),
        poster: m("highlight-notch-tall-poster.avif"),
        endFrame: m("highlight-notch-tall-end.avif"),
      },
    },
  },
  {
    id: "displays",
    lines: ["A different wallpaper on every display.", "Remembered for each setup."],
    seconds: 8,
    media: {
      alt: "A desktop display and a Mac laptop side by side, each playing its own live wallpaper",
      loop: true,
      pair: {
        display: {
          alt: "The display plays a city skyline lit up at night",
          video: m("displays-city.mp4"),
          poster: m("displays-city-poster.avif"),
          endFrame: m("displays-city-end.avif"),
        },
        laptop: {
          alt: "The laptop plays a misty forest in falling snow",
          video: m("displays-forest.mp4"),
          poster: m("displays-forest-poster.avif"),
          endFrame: m("displays-forest-end.avif"),
        },
      },
    },
  },
  {
    id: "day-schedule",
    lines: ["Morning, noon and night.", "Each with its own wallpaper."],
    seconds: 11,
    media: {
      alt: "One desktop through a day: a cottage on a still lake in the morning, a village by the sea at noon, a mountain lake at sunset and a snowy cabin at night",
      loop: true,
      screen: {
        video: m("highlight-day-schedule-screen.mp4"),
        poster: m("highlight-day-schedule-screen-poster.avif"),
        endFrame: m("highlight-day-schedule-screen-end.avif"),
      },
      tall: {
        video: m("highlight-day-schedule-tall.mp4"),
        poster: m("highlight-day-schedule-tall-poster.avif"),
        endFrame: m("highlight-day-schedule-tall-end.avif"),
      },
    },
  },
  {
    id: "battery",
    lines: ["Pauses behind full-screen apps.", "And on battery, if you like."],
    seconds: 10.5,
    media: {
      alt: "MacWall Settings › Battery over a live ocean wallpaper: Pause on battery is turned on and the wallpaper holds its frame",
      screen: {
        video: m("highlight-battery-screen.mp4"),
        poster: m("highlight-battery-screen-poster.avif"),
        endFrame: m("highlight-battery-screen-end.avif"),
      },
      tall: {
        video: m("highlight-battery-tall.mp4"),
        poster: m("highlight-battery-tall-poster.avif"),
        endFrame: m("highlight-battery-tall-end.avif"),
      },
    },
  },
  {
    id: "import",
    lines: ["Bring your own videos and pictures.", "Up to 10 at once, even in the trial."],
    seconds: 11,
    media: {
      alt: "Adding a personal clip in MacWall: “Beach Sunset.mp4” and a second clip chosen, the details filled in, Add 2 to Library clicked, and then the sunset clip playing as the desktop wallpaper",
      screen: {
        video: m("highlight-import-screen.mp4"),
        poster: m("highlight-import-screen-poster.avif"),
        endFrame: m("highlight-import-screen-end.avif"),
      },
      tall: {
        video: m("highlight-import-tall-clean.mp4"),
        poster: m("highlight-import-tall-clean-poster.avif"),
        endFrame: m("highlight-import-tall-clean-end.avif"),
      },
    },
  },
]

export function Highlights() {
  return (
    <Section tone="alt" aria-labelledby="home-highlights-title">
      {/* No "Watch the film" link until a real MacWall film exists: it
          only scrolled back up to the hero loop. */}
      <Container width="wide" className="font-system">
        <h2
          id="home-highlights-title"
          className="text-[32px] leading-[1.125] font-semibold tracking-[0.004em] md:text-[48px] md:leading-[1.08] md:tracking-[-0.003em] lg:text-headline"
        >
          Get the highlights.
        </h2>
      </Container>

      <HighlightsGallery
        items={HIGHLIGHTS}
        className="mt-8 md:mt-12 lg:mt-14"
      />
    </Section>
  )
}
