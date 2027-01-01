import { Container, Section } from "@/components/product/layout"
import { macwallCatalog, macwallLockScreenMacOSVersion } from "@/lib/macwall-site"

import { HighlightsGallery, type Highlight } from "./highlights.client"

/** Five feature films. Pricing has its own longer lineup. */
const HIGHLIGHTS: Highlight[] = [
  {
    caption: `Explore a catalog of ${macwallCatalog.liveCountLabel} live wallpaper entries. Most labeled 4K.`,
    seconds: 12.4,
    media: "catalog",
  },
  {
    caption: "Follow the lyrics on your desktop, word by word.",
    seconds: 12.9,
    media: "music",
  },
  {
    caption: "Keep your wallpaper moving, even when you lock your Mac.",
    note: `Requires ${macwallLockScreenMacOSVersion} or later.`,
    seconds: 10.2,
    media: "lock",
  },
  {
    caption: "Control music, drop files and set timers in the notch.",
    seconds: 10.1,
    media: "notch",
  },
  {
    caption: "Wake up to one wallpaper. Wind down with another.",
    seconds: 11,
    media: "schedule",
  },
]

export function Highlights() {
  return (
    <Section id="features" tone="dark" space="tight" aria-labelledby="home-highlights-title">
      {/* No "Watch the film" link until a real MacWall film exists: it
          only scrolled back up to the hero loop. */}
      <Container width="wide" className="font-system">
        <h2
          id="home-highlights-title"
          className="text-[32px] leading-[1.125] font-semibold tracking-[0.004em] md:text-[48px] md:leading-[1.08] md:tracking-[-0.003em] lg:text-headline"
        >
          Everything, <span className="max-sm:block">one glance away.</span>
        </h2>
      </Container>

      <HighlightsGallery
        items={HIGHLIGHTS}
        className="mt-8 md:mt-12 lg:mt-14"
      />
    </Section>
  )
}
