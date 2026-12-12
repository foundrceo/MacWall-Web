import type { Metadata } from "next"

import { Film } from "@/components/landings/film.client"
import { CtaBand } from "@/components/product/cta-band"
import { Container } from "@/components/product/layout"
import { PageHeader } from "@/components/product/page-header"
import { Stat } from "@/components/product/stat"
import { Em } from "@/components/product/story-header"
import { JsonLd } from "@/components/seo/json-ld"
import { webPageWithBreadcrumbsJsonLd } from "@/lib/legal-page-json-ld"
import { MARKETING_BEND_VIDEO_MP4_URL } from "@/lib/marketing-assets-urls"
import { macwallMarketingCopy } from "@/lib/macwall-marketing-copy"
import { createSimplePageMetadata } from "@/lib/seo/create-page-metadata"
import { canonicalSiteOrigin } from "@/lib/site-url"

import { BendPoints } from "./_components/bend-points"

const bend = macwallMarketingCopy.landing.bend
const PAGE_TITLE = "Bend"
const PAGE_HEADLINE = "Bend: a lid-angle desktop effect for MacBook"
const PAGE_DESCRIPTION = bend.lead

/** The film's still; only this loads until the film nears the window. */
const BEND_POSTER_SRC = "/hero/bend-poster.avif"

export const metadata: Metadata = createSimplePageMetadata({
  title: "Bend: Lid-Angle Desktop Effect for MacBook",
  description: PAGE_DESCRIPTION,
  path: "/bend",
})

/**
 * /bend as an Apple product story: a dark opening with the lid-fold film
 * and three facts under it, then "How Bend works" as four tiles, then the
 * closing call to action. Copy is the legacy page's (marketing copy
 * `landing.bend`); only shipped behaviour is described.
 */
export default function BendPage() {
  const jsonLd = webPageWithBreadcrumbsJsonLd({
    origin: canonicalSiteOrigin(),
    pathname: "/bend",
    pageTitle: PAGE_TITLE,
    headline: PAGE_HEADLINE,
    description: PAGE_DESCRIPTION,
    aboutId: "#softwareapplication",
  })

  return (
    <>
      <JsonLd payload={jsonLd} />

      <PageHeader
        tone="dark"
        size="display"
        eyebrow={bend.eyebrow}
        title={PAGE_HEADLINE}
        intro={
          <p>
            <Em>{bend.title}</Em> {bend.lead}
          </p>
        }
        media={
          <Film
            src={MARKETING_BEND_VIDEO_MP4_URL}
            poster={BEND_POSTER_SRC}
            label={bend.title}
            ratio="aspect-video md:aspect-[2/1]"
            tone="dark"
          />
        }
        className="pb-20 md:pb-28 lg:pb-32"
      >
        <Container width="page" className="mt-14 md:mt-20">
          <ul
            aria-label="Bend at a glance"
            className="grid gap-10 sm:grid-cols-3 sm:gap-8"
          >
            <li>
              <Stat
                value="Apple silicon"
                caption="MacBooks with a lid sensor."
              />
            </li>
            <li>
              <Stat
                value="Live"
                caption="Drawn over the desktop as the lid moves, degree for degree."
              />
            </li>
            <li>
              <Stat
                value="0 frames"
                caption="Captured or recorded. It runs entirely on your Mac."
              />
            </li>
          </ul>
        </Container>
      </PageHeader>

      <BendPoints heading="How Bend works" points={bend.points} />

      <CtaBand
        title={bend.title}
        location="bend_page"
        primaryLabel="Download for Mac"
      />
    </>
  )
}
