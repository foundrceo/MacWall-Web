import { CompanyNav } from "@/components/company/company-nav"
import { Container, Section } from "@/components/product/layout"
import { PageHeader } from "@/components/product/page-header"
import { JsonLd } from "@/components/seo/json-ld"
import { getChangelogPageData } from "@/lib/changelog/get-changelog-releases"
import { CHANGELOG_SEO_DESCRIPTION } from "@/lib/changelog/page-copy"
import {
  CHANGELOG_PAGE_EYEBROW,
  CHANGELOG_PAGE_TITLE,
} from "@/lib/changelog/types"
import { macwall } from "@/lib/macwall-site"
import { webPageWithBreadcrumbsJsonLd } from "@/lib/legal-page-json-ld"
import { createSeoPageMetadata } from "@/lib/seo/create-page-metadata"
import { canonicalSiteOrigin } from "@/lib/site-url"
import type { Metadata } from "next"

import { ReleaseTimeline } from "./_components/release-timeline"

const PAGE_PATH = "/changelog"

/**
 * Hourly ISR. Releases ship a few times a month, so a new R2
 * `releases/changelog.json` showing up within the hour is fine and keeps
 * ISR writes low.
 */
export const revalidate = 3600

const seoPage = {
  slug: "changelog",
  pathname: PAGE_PATH,
  title: "Changelog: MacWall Updates & Release History",
  headline: CHANGELOG_PAGE_TITLE,
  description: CHANGELOG_SEO_DESCRIPTION,
  keywords: [
    "macwall changelog",
    "macwall updates",
    "macwall release notes",
    macwall.name,
  ],
  sections: [],
}

export const metadata: Metadata = createSeoPageMetadata(seoPage)

export default async function ChangelogRoutePage() {
  const data = await getChangelogPageData()

  const jsonLd = webPageWithBreadcrumbsJsonLd({
    origin: canonicalSiteOrigin(),
    pathname: PAGE_PATH,
    pageTitle: seoPage.title,
    headline: seoPage.headline,
    description: seoPage.description,
    breadcrumbName: "Changelog",
    // The newest release on the page, not the render time: an hourly re-render
    // with no new release is not a modification.
    dateModifiedIso:
      data.releases[0]?.date ?? macwall.currentVersionReleasedIso,
  })

  return (
    <>
      <JsonLd payload={jsonLd} />
      <CompanyNav current="/changelog" />
      <PageHeader
        id="changelog-title"
        eyebrow={CHANGELOG_PAGE_EYEBROW}
        title={CHANGELOG_PAGE_TITLE}
        intro={<p>{data.copy.lead}</p>}
      />
      <Section tone="alt" aria-label="Release history">
        <Container width="page" className="font-system">
          <ReleaseTimeline releases={data.releases} />
          <footer className="mt-14 space-y-2 border-t border-line pt-6 text-[14px] leading-[1.43] tracking-[-0.016em] text-pretty text-ink-soft md:mt-20">
            <p>{data.copy.omittedNote}</p>
            <p>{data.copy.autoUpdateNote}</p>
            {data.copy.syncedLabel ? <p>{data.copy.syncedLabel}</p> : null}
          </footer>
        </Container>
      </Section>
    </>
  )
}
