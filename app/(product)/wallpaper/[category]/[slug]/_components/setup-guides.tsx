import { Container, Section } from "@/components/product/layout"
import { SectionTitle } from "@/components/product/section-title"
import { Tile } from "@/components/product/tile"
import type { WallpaperDetailContent } from "@/lib/seo/wallpaper-detail-content"

/**
 * "Set it up": the setup sentence as the intro, then the guides as linked
 * tiles with Apple's round "+" in the corner.
 */
export function SetupGuides({
  setup,
}: {
  setup: WallpaperDetailContent["setup"]
}) {
  if (setup.links.length === 0) return null
  return (
    <Section tone="light" aria-labelledby="wallpaper-setup">
      <SectionTitle id="wallpaper-setup" title="Set it up" intro={setup.intro} />
      <Container width="wide" className="mt-10 md:mt-14">
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {setup.links.map((link) => (
            <li key={link.href} className="flex">
              <Tile
                href={link.href}
                tone="alt"
                plus
                className="min-h-44 w-full md:min-h-52"
              >
                <span className="max-w-[18ch] text-[21px] leading-[1.19] font-semibold tracking-[0.011em] text-balance md:text-[24px] md:leading-[1.17] md:tracking-[0.009em]">
                  {link.label}
                </span>
              </Tile>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  )
}
