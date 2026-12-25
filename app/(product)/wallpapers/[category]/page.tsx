import type { Metadata } from "next"
import { unstable_noStore as noStore } from "next/cache"
import { notFound } from "next/navigation"

import { CatalogHub } from "@/components/gallery/catalog-hub"
import { HubCopy } from "@/components/gallery/hub-copy"
import {
  CollectionLinkTiles,
  DisplayLinkTiles,
} from "@/components/gallery/link-tiles"
import { GalleryPagination } from "@/components/gallery/pagination"
import { JsonLd } from "@/components/seo/json-ld"
import { listPublicWallpapers } from "@/lib/public-catalog/fetch"
import { wallpapersGalleryPath } from "@/lib/public-catalog/urls"
import {
  canonicalCategoryNameFromSlug,
  wallpaperCategorySlugs,
} from "@/lib/seo/category-slugs"
import {
  categoryCollections,
  categoryHubIntro,
  categoryHubSections,
  categorySeoFor,
} from "@/lib/seo/category-seo"
import { galleryPageCount, GALLERY_PAGE_SIZE } from "@/lib/seo/gallery-pages"
import { faqPageJsonLd } from "@/lib/seo/json-ld-helpers"
import { wallpaperCategoryPage } from "@/lib/seo/landing-pages"
import { wallpaperCategoryGalleryJsonLd } from "@/lib/seo/wallpaper-json-ld"
import { wallpaperCategoryGalleryMetadata } from "@/lib/seo/wallpaper-metadata"
import { canonicalSiteOrigin } from "@/lib/site-url"

type PageProps = {
  params: Promise<{ category: string }>
}

export async function generateStaticParams() {
  return wallpaperCategorySlugs.map((category) => ({ category }))
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { category } = await params
  const name = canonicalCategoryNameFromSlug(category)
  if (!name) return {}

  return wallpaperCategoryGalleryMetadata(name)
}

/**
 * Prerendered per category (ISR via the catalog fetch's 6h revalidate + tag).
 * `?q=&tag=&sort=` are applied client-side by the catalog feed, and
 * next.config marks those URLs `noindex` with an `X-Robots-Tag` header.
 * Retired slugs (`/wallpapers/city`) 308 in next.config and never reach this
 * page.
 *
 * All hub copy (title, H1, intro, body, FAQ) comes from lib/seo/category-seo.ts.
 */
export default async function WallpaperCategoryGalleryPage({
  params,
}: PageProps) {
  const { category } = await params
  const name = canonicalCategoryNameFromSlug(category)
  if (!name) notFound()

  const origin = canonicalSiteOrigin()

  let initial
  let loadError = false
  try {
    initial = await listPublicWallpapers({
      category: name,
      sort: "popular",
      page: 1,
      limit: GALLERY_PAGE_SIZE,
    })
  } catch {
    // Shown once, never cached: the next visit tries again.
    noStore()
    loadError = true
    initial = {
      wallpapers: [],
      total: 0,
      page: 1,
      limit: GALLERY_PAGE_SIZE,
      hasMore: false,
    }
  }

  const showSeoContent = !loadError
  // Same title, headline and description the metadata uses.
  const page = wallpaperCategoryPage(name)
  const seo = categorySeoFor(name)
  const faq = seo?.faq ?? []
  const displayLabel = seo?.displayLabel ?? name

  return (
    <>
      {showSeoContent ? (
        <JsonLd
          payload={wallpaperCategoryGalleryJsonLd({
            origin,
            categoryName: name,
            pageTitle: page.title,
            headline: page.headline,
            description: page.description,
            wallpapers: initial.wallpapers,
          })}
        />
      ) : null}
      {showSeoContent && faq.length > 0 ? (
        <JsonLd payload={faqPageJsonLd(faq)} />
      ) : null}
      <CatalogHub
        current={wallpapersGalleryPath(category)}
        title={page.headline}
        intro={categoryHubIntro(name, initial.total)}
        ctaLocation="gallery_category"
        initial={initial}
        activeCategory={name}
        loadError={loadError}
        gridLabel={`${displayLabel} live wallpapers`}
        afterGrid={
          showSeoContent ? (
            <GalleryPagination
              basePath={`/wallpapers/${category}`}
              current={1}
              totalPages={galleryPageCount(initial.total)}
              label={`${displayLabel} live wallpaper pages`}
            />
          ) : null
        }
      >
        {showSeoContent ? (
          <>
            <CollectionLinkTiles
              title={`${displayLabel} collections`}
              collections={categoryCollections(name)}
              tone="alt"
            />
            <DisplayLinkTiles
              tone="alt"
              className={
                categoryCollections(name).length > 0
                  ? "pt-0 md:pt-0 lg:pt-0"
                  : undefined
              }
            />
            <HubCopy
              sections={categoryHubSections(name)}
              faq={faq}
              faqId="category-faq"
            />
          </>
        ) : null}
      </CatalogHub>
    </>
  )
}
