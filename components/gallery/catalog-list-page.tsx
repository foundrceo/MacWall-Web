import type { ReactNode } from "react"

import { WallpaperGrid } from "@/components/catalog/wallpaper-grid"
import { Action } from "@/components/product/action"
import { Container, Section } from "@/components/product/layout"
import { PageHeader } from "@/components/product/page-header"
import type { ContentBlock, ContentFaq } from "@/lib/content/types"
import type { PublicWallpaper } from "@/lib/public-catalog/types"
import { wallpapersGalleryPath } from "@/lib/public-catalog/urls"

import { CatalogNav } from "./catalog-nav"
import { Crumbs, type Crumb } from "./crumbs"
import { GalleryCta } from "./gallery-cta.client"
import { HubCopy } from "./hub-copy"
import { renderInlineMarkdown } from "./inline-markdown"
import { LinkTiles, type LinkTile } from "./link-tiles"

/**
 * A server-rendered catalog landing (a topic collection, a display page, the
 * MacBook hub, or one of their numbered pages), rebuilt from the legacy
 * WallpaperCollectionPage: every wallpaper link is in the initial HTML so
 * crawlers reach each detail page without the client gallery.
 *
 * Order: Wallpapers local nav, page header (the H1, intro, meta line,
 * download CTA "collection"), an optional spec band, the grid with its
 * pagination and "browse all" link, the body copy, the FAQ, related links
 * as tiles, and the breadcrumb row.
 */
export function CatalogListPage({
  current,
  crumbs,
  eyebrow,
  title,
  intro,
  meta,
  ctaLocation = "collection",
  spec,
  wallpapers,
  gridLabel,
  emptyState,
  footer,
  more,
  sections,
  faq,
  faqId = "collection-faq",
  related,
  relatedTitle = "Related collections",
  relatedId = "collection-related",
}: {
  /** LocalNav href of this page, when it is one of the nav's links. */
  current?: string
  crumbs: readonly Crumb[]
  eyebrow?: ReactNode
  title: string
  /** Inline Markdown allowed. */
  intro: string
  meta?: ReactNode
  ctaLocation?: string
  /** Band between the header and the grid (display specs). */
  spec?: ReactNode
  wallpapers: readonly PublicWallpaper[]
  gridLabel: string
  emptyState?: ReactNode
  /** Under the grid: page links. */
  footer?: ReactNode
  more?: { href: string; label: string }
  sections?: readonly ContentBlock[]
  faq?: readonly ContentFaq[]
  faqId?: string
  related?: readonly LinkTile[]
  relatedTitle?: string
  relatedId?: string
}) {
  const relatedLinks: LinkTile[] | null = related?.length
    ? [
        ...related,
        { href: wallpapersGalleryPath(), label: "All live wallpapers" },
      ]
    : null

  return (
    <>
      <CatalogNav current={current} />
      <PageHeader
        eyebrow={eyebrow}
        title={title}
        intro={<p>{renderInlineMarkdown(intro)}</p>}
        meta={meta}
        actions={<GalleryCta location={ctaLocation} />}
        className={spec ? undefined : "pb-10 md:pb-14"}
      />
      {spec}
      <Section
        tone="light"
        space="none"
        aria-label={gridLabel}
        className={spec ? "py-14 md:py-20 lg:py-24" : "pb-20 md:pb-28 lg:pb-32"}
      >
        <Container width="wide">
          <h2 className="sr-only">{gridLabel}</h2>
          {wallpapers.length > 0 ? (
            <WallpaperGrid
              wallpapers={wallpapers}
              label={gridLabel}
              priorityCount={4}
            />
          ) : (
            (emptyState ?? <WallpaperGrid wallpapers={[]} />)
          )}
          {footer ? <div className="mt-14 md:mt-20">{footer}</div> : null}
          {more ? (
            <p className="mt-10 text-center md:mt-12">
              <Action href={more.href} variant="secondary" size="lg">
                {more.label}
              </Action>
            </p>
          ) : null}
        </Container>
      </Section>
      <HubCopy sections={sections} faq={faq} faqId={faqId} tone="alt" />
      {relatedLinks ? (
        <LinkTiles title={relatedTitle} id={relatedId} links={relatedLinks} />
      ) : null}
      <Crumbs crumbs={crumbs} />
    </>
  )
}
