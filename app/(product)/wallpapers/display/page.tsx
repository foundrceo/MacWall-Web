import type { Metadata } from "next"

import { CatalogNav } from "@/components/gallery/catalog-nav"
import { CoverTiles } from "@/components/gallery/cover-tiles"
import { Crumbs } from "@/components/gallery/crumbs"
import { GalleryCta } from "@/components/gallery/gallery-cta.client"
import { HubCopy } from "@/components/gallery/hub-copy"
import { LinkTiles } from "@/components/gallery/link-tiles"
import { Container, Section } from "@/components/product/layout"
import { PageHeader } from "@/components/product/page-header"
import { JsonLd } from "@/components/seo/json-ld"
import { loadDisplayIndex } from "@/lib/public-catalog/display-wallpapers"
import { wallpapersGalleryPath } from "@/lib/public-catalog/urls"
import { createSeoPageMetadata } from "@/lib/seo/create-page-metadata"
import {
  DISPLAY_PAGES_PATH,
  buildDisplayIndex,
  displayIndexDef,
  displayPageName,
  displayRelatedLinks,
} from "@/lib/seo/display-pages"
import {
  faqPageJsonLd,
  jsonLdGraph,
  webPageJsonLd,
} from "@/lib/seo/json-ld-helpers"
import { canonicalSiteOrigin, canonicalSitePath } from "@/lib/site-url"

/** Matches the catalog cache (6h); counts move as wallpapers are added. */
export const revalidate = 21600

export function generateMetadata(): Metadata {
  // Title and description don't depend on the catalog.
  return createSeoPageMetadata(buildDisplayIndex(null).page)
}

/**
 * /wallpapers/display: every display page and the MacBook hub as cover
 * tiles, with Apple's native resolution for every Mac (in the copy's table)
 * and how many catalog loops fit each one.
 */
export default async function DisplayIndexPage() {
  const { page, entries } = await loadDisplayIndex()
  const origin = canonicalSiteOrigin()

  return (
    <>
      <JsonLd
        payload={jsonLdGraph(
          webPageJsonLd({
            origin,
            pathname: DISPLAY_PAGES_PATH,
            type: "CollectionPage",
            name: page.title,
            headline: page.headline,
            description: page.description,
            breadcrumbs: [{ name: "Wallpapers", pathname: "/wallpapers" }],
            breadcrumbName: displayIndexDef.label,
            dateModified: page.updatedAt,
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: entries.length,
              itemListElement: entries.map((entry, index) => ({
                "@type": "ListItem",
                position: index + 1,
                name: displayPageName(entry.label),
                url: canonicalSitePath(entry.href),
              })),
            },
          }),
          faqPageJsonLd(page.faq ?? [])
        )}
      />
      <CatalogNav current={DISPLAY_PAGES_PATH} />
      <PageHeader
        title={page.headline}
        intro={<p>{page.description}</p>}
        actions={<GalleryCta location="collection" />}
        className="pb-10 md:pb-14"
      />
      <Section
        tone="light"
        space="none"
        aria-label="Displays"
        className="pb-20 md:pb-28 lg:pb-32"
      >
        <Container width="wide">
          <h2 className="sr-only">Displays</h2>
          <CoverTiles
            label="Displays"
            priorityCount={4}
            items={entries.map((entry) => ({
              href: entry.href,
              title: entry.label,
              caption: `${entry.summary}${
                entry.count !== null
                  ? ` · ${entry.count} ${entry.count === 1 ? "loop" : "loops"}`
                  : ""
              }`,
              cover: entry.cover,
              coverAlt: entry.cover
                ? `${entry.cover.name}, a live wallpaper for ${entry.label}`
                : undefined,
            }))}
          />
        </Container>
      </Section>
      <HubCopy
        sections={page.sections}
        faq={page.faq}
        faqId="display-faq"
        tone="alt"
      />
      <LinkTiles
        title="Live wallpapers by display"
        id="display-related"
        links={[
          ...displayRelatedLinks(DISPLAY_PAGES_PATH),
          { href: wallpapersGalleryPath(), label: "All live wallpapers" },
        ]}
      />
      <Crumbs
        crumbs={[
          { href: "/", label: "Home" },
          { href: "/wallpapers", label: "Wallpapers" },
          { href: DISPLAY_PAGES_PATH, label: displayIndexDef.label },
        ]}
      />
    </>
  )
}
