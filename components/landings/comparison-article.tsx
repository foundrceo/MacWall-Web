import { Action } from "@/components/product/action"
import { Faq } from "@/components/product/faq"
import { PageHeader } from "@/components/product/page-header"
import { JsonLd } from "@/components/seo/json-ld"
import type { SeoContentPage } from "@/lib/content/types"
import { COMPARE_HUB, pageCitations } from "@/lib/seo/comparison-facts"
import { articleJsonLd, faqPageJsonLd } from "@/lib/seo/json-ld-helpers"
import { ogImageForPath } from "@/lib/seo/og-images"
import { canonicalSiteOrigin } from "@/lib/site-url"

import { LeadBand, SourcesBand, type BandTone } from "./bands"
import { CompareNav } from "./compare-nav"
import { layoutGroups } from "./group-bands"
import { comparedAppNode, type ComparedApp } from "./json-ld"
import { LandingCta } from "./landing-cta"
import { Breadcrumbs, CheckedMeta, headerAfterCrumbs } from "./page-chrome"
import { splitSections } from "./sections"

export type { ComparedApp }

/** Analytics location the legacy SeoLandingPage CTAs used. Never rename. */
const LOCATION = "seo_landing"

/**
 * A comparison or alternatives page in Apple's compare format. Same data,
 * structured data and analytics as the legacy ComparisonLandingPage:
 *
 * - JSON-LD: an Article (Home > Compare > page breadcrumbs) that cites the
 *   page's own Sources list and is about MacWall and the compared app, with
 *   `mentions` for roundups, plus the FAQPage.
 * - Body, from the page's content blocks in order: the lead and head-to-head
 *   table, then each H2 as a band (pick-if tiles, link tiles, tables, topic
 *   rows), the FAQ, the closing CTA (`seo_landing`), and Sources as
 *   footnotes last.
 */
export function ComparisonArticle({
  page,
  breadcrumbName,
  compared = [],
  mentions,
}: {
  page: SeoContentPage
  /** Short leaf crumb, e.g. "MacWall vs Backdrop". */
  breadcrumbName: string
  /** The competitor(s) the page is about. */
  compared?: readonly ComparedApp[]
  /** Other apps the page names, for a roundup. */
  mentions?: readonly ComparedApp[]
}) {
  const origin = canonicalSiteOrigin()
  // Read once: a sale-priced page builds its sections when they are read.
  const sections = page.sections
  const { lead, groups } = splitSections(sections)
  const tableLabel = page.headline
  const leadTone: BandTone = "alt"
  const { bands, sources, endTone } = layoutGroups(groups, {
    startTone: leadTone === "alt" ? "light" : "alt",
    tableLabel,
    rowsLabel: `About ${breadcrumbName}`,
  })
  const faqTone = endTone
  const ctaTone: BandTone = faqTone === "alt" ? "light" : "alt"
  const faq = page.faq ?? []

  return (
    <>
      <JsonLd
        payload={articleJsonLd({
          origin,
          pathname: page.pathname,
          headline: page.headline,
          description: page.description,
          datePublished: page.publishedAt ?? "",
          dateModified: page.updatedAt,
          image: ogImageForPath(page.pathname)?.url,
          section: COMPARE_HUB,
          breadcrumbName,
          type: "Article",
          citation: pageCitations(sections),
          about: [
            "#softwareapplication",
            ...compared.map((app) => comparedAppNode(app)),
          ],
          ...(mentions && mentions.length > 0
            ? { mentions: mentions.map((app) => comparedAppNode(app)) }
            : {}),
        })}
      />
      {faq.length > 0 ? <JsonLd payload={faqPageJsonLd(faq)} /> : null}

      <CompareNav current={page.pathname} location={LOCATION} />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: COMPARE_HUB.name, href: COMPARE_HUB.pathname },
          { label: breadcrumbName, href: page.pathname },
        ]}
      />
      <PageHeader
        title={page.headline}
        intro={<p>{page.description}</p>}
        meta={page.updatedAt ? <CheckedMeta iso={page.updatedAt} /> : undefined}
        className={headerAfterCrumbs}
      />

      {lead.length > 0 ? (
        <LeadBand blocks={lead} tone={leadTone} tableLabel={tableLabel} />
      ) : null}
      {bands}

      {faq.length > 0 ? (
        <Faq
          title="Frequently asked questions"
          tone={faqTone}
          items={faq.map((item) => ({ q: item.question, a: item.answer }))}
        />
      ) : null}

      <LandingCta
        location={LOCATION}
        tone={ctaTone}
        secondary={
          <Action href="/wallpapers" variant="link" chevron>
            Browse wallpapers
          </Action>
        }
      />

      {sources ? (
        <SourcesBand group={sources} divider={ctaTone === "light"} />
      ) : null}
    </>
  )
}
