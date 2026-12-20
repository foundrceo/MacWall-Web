import { CommerceGlyph, type GlyphName } from "@/components/commerce/glyphs"
import { Container, Section } from "@/components/product/layout"
import { SectionTitle } from "@/components/product/section-title"
import {
  macwall,
  macwallCatalog,
  macwallImportFormatsOrLabel,
  macwallPlaybackModes,
} from "@/lib/macwall-site"

/**
 * "One app. Everything in it.": the whole of MacWall as a grid of feature
 * tiles, each saying who gets it. Pro unlocks the wallpapers, the live
 * Lock Screen and your own videos (EntitlementPolicy in the app); synced
 * lyrics and the Notch Hub have no Pro check and are never sold as Pro.
 * The trust facts live in
 * the incentives section.
 */

const system = macwallPlaybackModes.systemWallpaper

type Who = "pro" | "everyone" | "included"

const WHO_LABEL: Record<Who, string> = {
  pro: "With Pro",
  everyone: "For everyone",
  included: "Included",
}

const FEATURES: readonly {
  glyph: GlyphName
  title: string
  body: string
  who: Who
}[] = [
  {
    glyph: "catalog",
    title: `${macwallCatalog.liveCountLabel} live wallpapers`,
    body: "Every cinematic loop, most in 4K, set in one click.",
    who: "pro",
  },
  {
    glyph: "lock",
    title: "Live Lock Screen",
    body: `Your wallpaper on the Lock Screen and Screen Saver, ${system.minimumMacOS} or later.`,
    who: "pro",
  },
  {
    glyph: "import",
    title: "Your own videos",
    body: `Turn your ${macwallImportFormatsOrLabel} clips into live wallpapers.`,
    who: "pro",
  },
  {
    glyph: "music",
    title: "Synced lyrics",
    body: "Words that light up as they are sung, on the desktop, the Lock Screen or in a small window.",
    who: "everyone",
  },
  {
    glyph: "laptop",
    title: "The Notch Hub",
    body: "Your music, a file shelf, clipboard, timer and more, around the notch.",
    who: "everyone",
  },
  {
    glyph: "infinity",
    title: "Free updates",
    body: "Pay once. Every future update is included.",
    who: "included",
  },
]

export function PricingUnlocks() {
  return (
    <Section tone="light" aria-labelledby="pricing-unlocks-title">
      <SectionTitle
        id="pricing-unlocks-title"
        title="One app. Everything in it."
        intro={`${macwall.name} is more than wallpapers. Pro unlocks the wallpapers, the live Lock Screen and your own videos, with one payment and no renewals.`}
      />
      <Container width="wide" className="mt-10 md:mt-14">
        <ul className="grid grid-cols-1 gap-4 font-system sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {FEATURES.map((item) => (
            <li
              key={item.title}
              className="flex min-h-[15rem] flex-col rounded-tile bg-paper-alt p-7 squircle md:min-h-[17.5rem] md:p-10"
            >
              <CommerceGlyph name={item.glyph} />
              <p className="mt-10 flex flex-wrap items-center gap-x-3 gap-y-1 md:mt-12 text-[14px] leading-[1.43] font-semibold tracking-[-0.016em] text-ink-soft">
                {WHO_LABEL[item.who]}
              </p>
              <h3 className="mt-1 text-[24px] leading-[1.167] font-semibold tracking-[0.009em] text-balance md:text-title">
                {item.title}
              </h3>
              <p className="mt-2 max-w-[30ch] text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-soft">
                {item.body}
              </p>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  )
}
