import Link from "next/link"
import { notFound } from "next/navigation"

import { JsonLd } from "@/components/seo/json-ld"
import {
  wallpaperCategorySlugOrFallback,
  wallpapersGalleryPath,
} from "@/lib/public-catalog/urls"
import { categoryDisplayLabel } from "@/lib/seo/category-seo"
import {
  collectionCrumbs,
  collectionHeadline,
  collectionSections,
  loadCollection,
  pageCopy,
  publishedCollection,
  relatedLinks,
} from "@/lib/seo/collection-page-route"
import { galleryPageHref, parseGalleryPage } from "@/lib/seo/gallery-pages"
import { faqPageJsonLd } from "@/lib/seo/json-ld-helpers"
import {
  COLLECTION_GROUP_LABELS,
  collectionFaq,
  wallpaperCollectionPath,
} from "@/lib/seo/wallpaper-collections"
import { wallpaperCollectionJsonLd } from "@/lib/seo/wallpaper-json-ld"
import { canonicalSiteOrigin } from "@/lib/site-url"

import { CatalogListPage } from "./catalog-list-page"
import { GalleryPagination } from "./pagination"

/**
 * `/wallpapers/collections/[slug]` and its `/page/[page]` route. Data and
 * copy come from lib/seo/collection-page-route.ts. 404s for likeness topics,
 * junk or out-of-range pages, and an unreadable catalog on a numbered page.
 */
export async function CollectionView({
  slug,
  rawPage,
}: {
  slug: string
  /** Absent on the collection itself (page 1). */
  rawPage?: string
}) {
  const entry = publishedCollection(slug)
  if (!entry) notFound()

  const loaded = await loadCollection(entry)
  const wallpapers = loaded ?? []
  let page = 1
  if (rawPage !== undefined) {
    // A failed read can't prove the page exists.
    const parsed = loaded ? parseGalleryPage(rawPage, wallpapers.length) : null
    if (!parsed) notFound()
    page = parsed
  }

  const count = wallpapers.length
  const { totalPages, shown, copy } = pageCopy(entry, page, wallpapers)
  const basePath = wallpaperCollectionPath(entry.slug)
  const pathname = galleryPageHref(basePath, page)
  const origin = canonicalSiteOrigin()
  const faq = collectionFaq(entry, count)
  const categorySlug = wallpaperCategorySlugOrFallback(entry.category)
  const crumbs = collectionCrumbs(entry, page)
  const related = relatedLinks(entry)
  const eyebrow = COLLECTION_GROUP_LABELS[entry.group]
  const pagination = (
    <GalleryPagination
      basePath={basePath}
      current={page}
      totalPages={totalPages}
      label={`${entry.name} wallpaper pages`}
    />
  )

  if (page > 1) {
    return (
      <>
        <JsonLd
          payload={wallpaperCollectionJsonLd({
            origin,
            pathname,
            name: entry.name,
            pageTitle: copy.title,
            description: copy.description,
            wallpapers: shown,
            about: entry.entity
              ? { name: entry.entity.name, sameAs: entry.entity.sameAs }
              : undefined,
          })}
        />
        <CatalogListPage
          crumbs={crumbs}
          eyebrow={eyebrow}
          title={`${entry.name} live wallpapers for Mac, page ${page}`}
          intro={copy.description}
          wallpapers={shown}
          gridLabel={`${entry.name} live wallpapers, page ${page}`}
          footer={pagination}
          related={related}
        />
      </>
    )
  }

  return (
    <>
      {count > 0 ? (
        <JsonLd
          payload={wallpaperCollectionJsonLd({
            origin,
            pathname,
            name: entry.name,
            pageTitle: entry.title,
            description: entry.description,
            wallpapers: shown,
            about: entry.entity
              ? { name: entry.entity.name, sameAs: entry.entity.sameAs }
              : undefined,
          })}
        />
      ) : null}
      <JsonLd payload={faqPageJsonLd(faq)} />
      <CatalogListPage
        crumbs={crumbs}
        eyebrow={eyebrow}
        title={collectionHeadline(entry)}
        intro={entry.intro}
        meta={
          count > 0
            ? `${count} ${count === 1 ? "wallpaper" : "wallpapers"} · labeled up to 4K · updated as new loops publish`
            : undefined
        }
        wallpapers={shown}
        gridLabel={`${entry.name} live wallpapers`}
        footer={pagination}
        more={
          totalPages > 1
            ? {
                href: galleryPageHref(basePath, 2),
                label: `Browse all ${count} ${entry.name} wallpapers`,
              }
            : undefined
        }
        sections={collectionSections(entry)}
        faq={faq}
        related={related}
        emptyState={
          <div className="rounded-tile bg-paper-alt px-6 py-16 text-center font-system squircle">
            <p className="text-[21px] leading-[1.19] font-semibold tracking-[0.011em] text-ink-strong">
              New {entry.name} wallpapers are on the way.
            </p>
            <p className="mt-3 text-[17px] tracking-[-0.022em] text-ink-soft">
              Meanwhile, browse the{" "}
              <Link
                href={wallpapersGalleryPath(categorySlug)}
                className="text-link hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
              >
                {categoryDisplayLabel(entry.category)} category
              </Link>
              .
            </p>
          </div>
        }
      />
    </>
  )
}
