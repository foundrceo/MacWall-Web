import type { ReactNode } from "react"

import { Container, Section } from "@/components/product/layout"
import { PageHeader } from "@/components/product/page-header"
import { macwall } from "@/lib/macwall-site"
import type { PublicWallpaperListResult } from "@/lib/public-catalog/types"
import { wallpapersGalleryPath } from "@/lib/public-catalog/urls"
import { categorySlugFromName } from "@/lib/seo/category-slugs"
import { categoryDisplayLabel } from "@/lib/seo/category-seo"

import { CatalogFeed, type CatalogCategoryChip } from "./catalog-feed.client"
import { CatalogNav } from "./catalog-nav"
import { Crumbs, type Crumb } from "./crumbs"
import { GalleryCta } from "./gallery-cta.client"
import { renderInlineMarkdown } from "./inline-markdown"

/** "All" plus the nine categories, labelled as on the web ("More" for Others). */
export function catalogCategoryChips(): CatalogCategoryChip[] {
  return [
    { name: null, label: "All", slug: null },
    ...macwall.categories.map((name) => ({
      name,
      label: categoryDisplayLabel(name),
      slug: categorySlugFromName(name) ?? null,
    })),
  ]
}

/**
 * `/wallpapers` and `/wallpapers/{category}`: the Wallpapers local nav, the
 * page header (the one H1, the answer-first intro and the download CTA),
 * then the client catalog (search, category pills, sort, the first 24 cards
 * in the server HTML, "Show more") and whatever crawlable blocks the page
 * adds after it (pagination, link tiles, copy, FAQ).
 *
 * No Suspense boundary wraps the catalog: React streams a finished boundary
 * bigger than ~12.8 KB out of line (fallback first, content in a hidden div
 * after the footer), and a 24-card grid is bigger, so a boundary here would
 * put a skeleton where crawlers read the page. The only hook that suspends,
 * `useSearchParams`, sits in its own small boundary inside the feed.
 */
export function CatalogHub({
  current,
  title,
  intro,
  ctaLocation,
  meta,
  initial,
  activeCategory = null,
  loadError = false,
  gridLabel,
  afterGrid,
  children,
}: {
  /** LocalNav href of this page. */
  current: string
  /** The page's H1. */
  title: string
  /** Inline Markdown (`**bold**`, `[label](/path)`). */
  intro?: string
  /** Analytics location of the download CTA ("gallery", "gallery_category"). */
  ctaLocation: string
  meta?: ReactNode
  initial: PublicWallpaperListResult
  activeCategory?: string | null
  loadError?: boolean
  gridLabel: string
  /** Under the grid, in the same band (pagination). */
  afterGrid?: ReactNode
  /** Bands after the catalog. */
  children?: ReactNode
}) {
  // The legacy hubs' breadcrumb ("Wallpapers" or "Wallpapers › Anime"),
  // now in the breadcrumb row at the foot of the page.
  const categorySlug = activeCategory
    ? categorySlugFromName(activeCategory)
    : null
  const crumbs: Crumb[] = [
    { href: wallpapersGalleryPath(), label: "Wallpapers" },
    ...(activeCategory
      ? [
          {
            href: wallpapersGalleryPath(categorySlug ?? null),
            label: categoryDisplayLabel(activeCategory),
          },
        ]
      : []),
  ]

  return (
    <>
      <CatalogNav current={current} />
      {/* Left-aligned, on the same edge as the search field and the grid
          below (owner, 2026-12-09). */}
      <PageHeader
        align="start"
        title={title}
        intro={intro ? <p>{renderInlineMarkdown(intro)}</p> : undefined}
        meta={meta}
        actions={<GalleryCta location={ctaLocation} align="start" />}
        className="pb-10 md:pb-14"
      />
      <Section
        tone="light"
        space="none"
        aria-label={gridLabel}
        className="pb-20 md:pb-28 lg:pb-32"
      >
        <Container width="wide">
          <CatalogFeed
            initial={initial}
            activeCategory={activeCategory}
            categories={catalogCategoryChips()}
            loadError={loadError}
            gridLabel={gridLabel}
          />
          {afterGrid ? <div className="mt-14 md:mt-20">{afterGrid}</div> : null}
        </Container>
      </Section>
      {children}
      <Crumbs crumbs={crumbs} />
    </>
  )
}
