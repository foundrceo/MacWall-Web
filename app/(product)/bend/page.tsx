import type { Metadata } from "next"

import { CtaBand } from "@/components/product/cta-band"
import { Faq } from "@/components/product/faq"
import { Container } from "@/components/product/layout"
import { PageHeader } from "@/components/product/page-header"
import { Stat } from "@/components/product/stat"
import { Em } from "@/components/product/story-header"
import { JsonLd } from "@/components/seo/json-ld"
import { webPageWithBreadcrumbsJsonLd } from "@/lib/legal-page-json-ld"
import { macwallMarketingCopy } from "@/lib/macwall-marketing-copy"
import type { ContentFaq } from "@/lib/content/types"
import { macwallTrial } from "@/lib/macwall-site"
import { createSimplePageMetadata } from "@/lib/seo/create-page-metadata"
import { faqPageJsonLd } from "@/lib/seo/json-ld-helpers"
import { canonicalSiteOrigin } from "@/lib/site-url"

import { BendStage } from "../_components/home/story-bend"
import { BendPoints } from "./_components/bend-points"

const bend = macwallMarketingCopy.landing.bend
const PAGE_TITLE = "Bend"
const PAGE_HEADLINE = "Bend: a lid-angle desktop effect for MacBook"
const PAGE_DESCRIPTION = bend.lead

export const metadata: Metadata = createSimplePageMetadata({
  title: "Bend for Mac: Lid-Angle Desktop Effect",
  description: PAGE_DESCRIPTION,
  path: "/bend",
})

/** Shown on the page and sent as FAQPage JSON-LD, so the two always match. */
const BEND_FAQ: readonly ContentFaq[] = [
  {
    question: "Which Macs does Bend work on?",
    answer:
      "Apple silicon MacBooks with a lid sensor that MacWall can read. If your Mac doesn't have one, Bend doesn't appear in Settings.",
  },
  {
    question: "How do I turn Bend on?",
    answer:
      "In MacWall, open Settings → Desktop Extras and turn on Bend. It is off until you do. Preview Bend then plays the effect without moving the lid.",
  },
  {
    question: "What does Bend cost?",
    answer: `It is part of MacWall. You can try it during the ${macwallTrial.hours}-hour trial; after that it needs MacWall Pro, which you pay for once. The pricing page shows today's price.`,
  },
  {
    question: "Does Bend record my screen?",
    answer:
      "No. macOS blurs what is already on screen, and nothing is captured, saved or uploaded. Bend doesn't ask for Screen Recording permission.",
  },
]

/**
 * /bend as an Apple product story: a dark opening with the camera recording
 * and three facts under it, then "How Bend works" as four tiles, the FAQ and
 * the closing call to action. Copy is the legacy page's (marketing copy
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
      <JsonLd payload={faqPageJsonLd(BEND_FAQ)} />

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
        media={<BendStage tone="dark" />}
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

      <Faq
        title="Frequently asked questions"
        items={BEND_FAQ.map((item) => ({ q: item.question, a: item.answer }))}
      />

      <CtaBand
        title={bend.title}
        location="bend_page"
        primaryLabel="Download for Mac"
      />
    </>
  )
}
