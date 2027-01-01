import type { ReactNode } from "react"

import { Container, Section } from "@/components/product/layout"
import { Stat } from "@/components/product/stat"
import { JsonLd } from "@/components/seo/json-ld"
import type { SeoContentPage } from "@/lib/content/types"
import type { PublicWallpaper } from "@/lib/public-catalog/types"
import { wallpaperDetailPath } from "@/lib/public-catalog/urls"
import { displayPageName, displayRelatedLinks } from "@/lib/seo/display-pages"
import {
  faqPageJsonLd,
  webPageJsonLd,
  type BreadcrumbCrumb,
} from "@/lib/seo/json-ld-helpers"
import { canonicalSiteOrigin, canonicalSitePath } from "@/lib/site-url"

import { CatalogListPage } from "./catalog-list-page"
import type { Crumb } from "./crumbs"
import { GalleryPagination } from "./pagination"

export type DisplaySpec = {
  value: ReactNode
  caption: ReactNode
  lead?: ReactNode
}

/**
 * The spec row under a display page's header, in Apple's tech-specs manner:
 * big figures with a caption each, on a grey band. Only numbers from
 * Apple's specs (lib/seo/mac-displays.ts) or counted from the live catalog.
 */
export function DisplaySpecBand({
  specs,
  label,
}: {
  specs: readonly DisplaySpec[]
  label: string
}) {
  if (specs.length === 0) return null
  return (
    <Section tone="alt" space="tight" aria-label={label}>
      <Container width="wide">
        <ul className="grid grid-cols-1 gap-x-8 gap-y-8 min-[420px]:grid-cols-2 lg:grid-cols-4">
          {specs.map((spec, index) => (
            <li key={index} className="min-w-0">
              <Stat
                lead={spec.lead}
                value={spec.value}
                caption={spec.caption}
              />
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  )
}

/**
 * One display page, the MacBook hub, or a numbered page of either: the
 * server-rendered grid with plain links, the pagination, and a
 * CollectionPage in the site graph. Rebuilt from the legacy
 * DisplayWallpapersView; its JSON-LD, crumbs, copy and links are unchanged.
 */
export function DisplayView({
  page,
  label,
  parents,
  basePath,
  wallpapers,
  offset,
  pageNumber,
  totalPages,
  meta,
  moreHref,
  moreLabel,
  current,
  specs,
}: {
  page: SeoContentPage
  /** Short name for the breadcrumb: "MacBook Air". */
  label: string
  /** Levels between the site root and the page, e.g. Wallpapers, Displays. */
  parents: readonly Crumb[]
  /** The landing page's path; numbered pages hang off it. */
  basePath: string
  wallpapers: PublicWallpaper[]
  offset: number
  pageNumber: number
  totalPages: number
  meta?: string
  moreHref?: string
  moreLabel?: string
  /** LocalNav href, when this page is one of the nav's links. */
  current?: string
  specs?: readonly DisplaySpec[]
}) {
  const origin = canonicalSiteOrigin()
  const numbered = pageNumber > 1
  const crumbs: Crumb[] = [
    { href: "/", label: "Home" },
    ...parents,
    { href: basePath, label },
    ...(numbered ? [{ href: page.pathname, label: `Page ${pageNumber}` }] : []),
  ]
  const jsonLdParents: BreadcrumbCrumb[] = [
    ...parents.map((crumb) => ({ name: crumb.label, pathname: crumb.href })),
    ...(numbered ? [{ name: label, pathname: basePath }] : []),
  ]

  return (
    <>
      <JsonLd
        payload={webPageJsonLd({
          origin,
          pathname: page.pathname,
          type: "CollectionPage",
          name: page.title,
          headline: page.headline,
          description: page.description,
          breadcrumbs: jsonLdParents,
          breadcrumbName: numbered ? `Page ${pageNumber}` : label,
          dateModified: page.updatedAt,
          ...(wallpapers[0]?.thumbUrl
            ? { primaryImageOfPage: wallpapers[0].thumbUrl }
            : {}),
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: wallpapers.length,
            itemListElement: wallpapers.map((wallpaper, index) => ({
              "@type": "ListItem",
              position: offset + index + 1,
              name: wallpaper.name,
              url: canonicalSitePath(wallpaperDetailPath(wallpaper)),
            })),
          },
        })}
      />
      {page.faq?.length ? <JsonLd payload={faqPageJsonLd(page.faq)} /> : null}
      <CatalogListPage
        current={current}
        crumbs={crumbs}
        eyebrow={numbered ? label : undefined}
        title={page.headline}
        intro={page.description}
        meta={meta}
        spec={
          specs?.length ? (
            <DisplaySpecBand specs={specs} label={`${label} at a glance`} />
          ) : undefined
        }
        wallpapers={wallpapers}
        gridLabel={
          numbered
            ? `${displayPageName(label)}, page ${pageNumber}`
            : displayPageName(label)
        }
        footer={
          <GalleryPagination
            basePath={basePath}
            current={pageNumber}
            totalPages={totalPages}
            label={`${label} wallpaper pages`}
          />
        }
        more={
          moreHref && moreLabel
            ? { href: moreHref, label: moreLabel }
            : undefined
        }
        sections={page.sections}
        faq={page.faq}
        faqId="display-faq"
        relatedTitle="Live wallpapers by display"
        relatedId="display-related"
        related={displayRelatedLinks(basePath)}
      />
    </>
  )
}
