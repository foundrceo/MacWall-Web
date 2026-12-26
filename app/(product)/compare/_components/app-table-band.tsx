import type { ReactNode } from "react"

import { surfaceFor, type BandTone } from "@/components/landings/bands"
import { SpecTable } from "@/components/landings/compare-table"
import { slugifyHeading } from "@/components/landings/sections"
import { Container, Section } from "@/components/product/layout"
import { SectionTitle } from "@/components/product/section-title"
import { Stat } from "@/components/product/stat"
import {
  compareAppTable,
  type MacWallpaperAppEntry,
  type MacWallpaperAppType,
} from "@/lib/seo/compare-pages"

/**
 * "All apps at a glance": an optional line under the heading, the counts by
 * type (straight from the app list), then every app in one table. Links out
 * of the table are nofollow, as on the legacy page.
 */
export function AppTableBand({
  heading,
  intro,
  apps,
  tone,
}: {
  heading: string
  intro?: ReactNode
  apps: readonly MacWallpaperAppEntry[]
  tone: BandTone
}) {
  const id = slugifyHeading(heading)
  const counts = new Map<MacWallpaperAppType, number>()
  for (const app of apps) counts.set(app.type, (counts.get(app.type) ?? 0) + 1)

  return (
    <Section tone={tone} aria-labelledby={id}>
      <SectionTitle id={id} title={heading} intro={intro} />

      <Container width="wide" className="mt-10 md:mt-12">
        <ul
          aria-label="Apps by type"
          className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 lg:grid-cols-6"
        >
          <li>
            <Stat value={apps.length} caption="Apps and tools" />
          </li>
          {[...counts].map(([type, count]) => (
            <li key={type}>
              <Stat value={count} caption={type} />
            </li>
          ))}
        </ul>
      </Container>

      <Container width="wide" className="mt-12 md:mt-16">
        <SpecTable
          block={compareAppTable(apps)}
          label="Mac wallpaper apps compared"
          surface={surfaceFor(tone)}
          externalRel="nofollow noopener"
          highlight="MacWall"
        />
      </Container>
    </Section>
  )
}
