import { macwallCatalog, macwallPlaybackModes } from "@/lib/macwall-site"

import { ShowcasePlayer, type ShowcaseSlide } from "./showcase.client"

/**
 * The black panel of /pricing: what the license brings, played on a Mac, one
 * feature at a time (owner, 2026-12-20, after Droppy's purchase page). The
 * films are the home's highlights, real captures of the app on a 3024×1964
 * screen, or the catalog's own files. With the list beside Buy
 * (plans.client.tsx) the slides name everything in MacWall; `seconds` is each
 * film's length, so none is cut off. The player takes eight at most.
 */
const m = (name: string) => `/media/home/${name}`

const highlight = (name: string) => ({
  src: m(`highlight-${name}-screen.mp4`),
  poster: m(`highlight-${name}-screen-poster.avif`),
  endFrame: m(`highlight-${name}-screen-end.avif`),
})

const SLIDES: readonly ShowcaseSlide[] = [
  {
    title: `${macwallCatalog.liveCountLabel} live wallpapers.`,
    body: "Most in 4K, and they play offline.",
    seconds: 10,
    film: {
      ...highlight("catalog"),
      label: "Five live wallpapers on a Mac, two seconds each",
    },
  },
  {
    title: "Live Lock Screen.",
    body: `And the Screen Saver too, on ${macwallPlaybackModes.systemWallpaper.minimumMacOS} or later.`,
    seconds: 8,
    film: {
      src: m("lock-screen-live.mp4"),
      poster: m("lock-screen-live-poster.avif"),
      endFrame: m("lock-screen-live-end.avif"),
      label:
        "A Mac’s Lock Screen with northern lights moving behind the date and clock",
    },
  },
  {
    title: "Music scenes.",
    body: "Records, covers, and synced lyrics in 13 styles.",
    seconds: 10.4,
    film: {
      ...highlight("music"),
      label:
        "A song fills the desktop: its cover, a spinning record and lyrics that land word by word",
    },
  },
  {
    title: "Notch Hub.",
    body: "Music, files, clipboard, timer and more, around the notch.",
    seconds: 10,
    film: {
      ...highlight("notch"),
      label:
        "The Notch Hub opens from the camera to the playing song, files and tools",
    },
  },
  {
    title: "Shuffle and schedules.",
    body: "A new wallpaper by the hour, or the time of day.",
    seconds: 11,
    film: {
      ...highlight("day-schedule"),
      label: "One desktop through a day, with a different wallpaper each time",
    },
  },
  {
    title: "Your own videos and pictures.",
    body: "Keep them to yourself, or share them with everyone.",
    seconds: 9.3,
    film: {
      ...highlight("import"),
      label:
        "Two clips are added in MacWall and one plays as the desktop wallpaper",
    },
  },
  {
    title: "Every display.",
    body: "One wallpaper on all of them, or one each.",
    seconds: 8,
    pair: {
      display: {
        src: m("displays-city.mp4"),
        poster: m("displays-city-poster.avif"),
        endFrame: m("displays-city-end.avif"),
        label: "A display plays a city skyline at night",
      },
      laptop: {
        src: m("displays-forest.mp4"),
        poster: m("displays-forest-poster.avif"),
        endFrame: m("displays-forest-end.avif"),
        label: "The laptop beside it plays a misty forest in falling snow",
      },
    },
  },
  {
    title: "Easy on your battery.",
    body: "Pauses behind full-screen apps, and on battery if you like.",
    seconds: 10.5,
    film: {
      ...highlight("battery"),
      label:
        "Battery settings in MacWall: Pause on battery is turned on and the wallpaper holds its frame",
    },
  },
]

export function PricingShowcase() {
  return <ShowcasePlayer slides={SLIDES} />
}
