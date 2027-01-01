import { LYRIC_STYLE_COUNT } from "@/lib/macwall-pricing-copy"
import { macwallCatalog, macwallPlaybackModes } from "@/lib/macwall-site"

import { ShowcasePlayer, type ShowcaseSlide } from "./showcase.client"

const SLIDES: readonly ShowcaseSlide[] = [
  {
    title: `Catalog of ${macwallCatalog.liveCountLabel} live wallpaper entries.`,
    body: "Most labeled 4K, and they play offline.",
    seconds: 12.4,
    media: "catalog",
  },
  {
    title: "Live Lock Screen.",
    body: `And the Screen Saver too, on ${macwallPlaybackModes.systemWallpaper.minimumMacOS} or later.`,
    seconds: 9.4,
    media: "ink",
  },
  {
    title: "Music scenes.",
    body: `Records, covers, and synced lyrics in ${LYRIC_STYLE_COUNT} styles.`,
    seconds: 12.9,
    media: "music",
  },
  {
    title: "Notch Hub.",
    body: "Music, files, clipboard, timer and more, around the notch.",
    seconds: 10.1,
    media: "notch",
  },
  {
    title: "Shuffle and schedules.",
    body: "A new wallpaper by the hour, or the time of day.",
    seconds: 11,
    media: "schedule",
  },
  {
    title: "Every display.",
    body: "One wallpaper on all of them, or one each.",
    seconds: 8,
    media: "displays",
  },
  {
    title: "Easy on your battery.",
    body: "It can pause behind full-screen apps, and on battery.",
    seconds: 10.5,
    media: "battery",
  },
]

export function PricingShowcase() {
  return <ShowcasePlayer slides={SLIDES} />
}
