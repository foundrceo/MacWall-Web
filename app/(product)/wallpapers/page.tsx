import type { Metadata } from "next"
import { unstable_noStore as noStore } from "next/cache"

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
import { galleryIndexSeo } from "@/lib/seo/category-seo"
import { galleryPageCount, GALLERY_PAGE_SIZE } from "@/lib/seo/gallery-pages"
import { faqPageJsonLd } from "@/lib/seo/json-ld-helpers"
import {
  collectionPublishable,
  wallpaperCollections,
} from "@/lib/seo/wallpaper-collections"
import { wallpaperGalleryIndexJsonLd } from "@/lib/seo/wallpaper-json-ld"
import { wallpaperGalleryIndexMetadata } from "@/lib/seo/wallpaper-metadata"
import { canonicalSiteOrigin } from "@/lib/site-url"

export const metadata: Metadata = wallpaperGalleryIndexMetadata()

/** Collections linked from the index: every built topic (never real-person ones). */
const indexCollections = wallpaperCollections.filter(collectionPublishable)

/**
 * Prerendered (ISR via the catalog fetch's 6h revalidate + tag) with the
 * unfiltered list. `?q=&tag=&sort=` are applied client-side by the catalog
 * feed, and next.config marks those URLs `noindex` with an `X-Robots-Tag`
 * header.
 *
 * All hub copy (title, H1, intro, FAQ) comes from `galleryIndexSeo` in
 * lib/seo/category-seo.ts.
 */
export default async function WallpapersGalleryPage() {
  let initial
  let loadError = false
  try {
    initial = await listPublicWallpapers({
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

  const origin = canonicalSiteOrigin()
  const showSeoContent = !loadError

  return (
    <>
      {showSeoContent ? (
        <JsonLd
          payload={wallpaperGalleryIndexJsonLd({
            origin,
            pageTitle: galleryIndexSeo.title,
            headline: galleryIndexSeo.headline,
            description: galleryIndexSeo.description,
            wallpapers: initial.wallpapers,
          })}
        />
      ) : null}
      {showSeoContent && galleryIndexSeo.faq.length > 0 ? (
        <JsonLd payload={faqPageJsonLd(galleryIndexSeo.faq)} />
      ) : null}
      <CatalogHub
        current={wallpapersGalleryPath()}
        title={galleryIndexSeo.headline}
        intro={galleryIndexSeo.intro}
        ctaLocation="gallery"
        initial={initial}
        loadError={loadError}
        gridLabel="Live wallpapers"
        afterGrid={
          showSeoContent ? (
            <GalleryPagination
              basePath="/wallpapers"
              current={1}
              totalPages={galleryPageCount(initial.total)}
              label="Live wallpaper pages"
            />
          ) : null
        }
      >
        <CollectionLinkTiles
          title="Popular collections"
          collections={indexCollections}
          tone="alt"
        />
        <DisplayLinkTiles tone="alt" className="pt-0 md:pt-0 lg:pt-0" />
        {showSeoContent ? (
          <HubCopy faq={galleryIndexSeo.faq} faqId="gallery-faq" />
        ) : null}
      </CatalogHub>
    </>
  )
}
