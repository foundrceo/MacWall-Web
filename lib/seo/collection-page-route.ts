import type { ContentBlock } from "@/lib/content/types"
import {
  macwall,
  macwallBatteryPolicy,
  macwallLockScreenMacOSVersion,
  macwallMinimumMacOSVersion,
  macwallTrial,
} from "@/lib/macwall-site"
import { listCollectionWallpapers } from "@/lib/public-catalog/collections"
import type { PublicWallpaper } from "@/lib/public-catalog/types"
import {
  wallpaperCategorySlugOrFallback,
  wallpapersGalleryPath,
} from "@/lib/public-catalog/urls"
import { categoryDisplayLabel } from "@/lib/seo/category-seo"
import { brandedTitle, OPEN_GRAPH_LOCALE } from "@/lib/seo/create-page-metadata"
import {
  galleryPageCopy,
  galleryPageHref,
  parseGalleryPage,
} from "@/lib/seo/gallery-pages"
import { ogImageForPath } from "@/lib/seo/og-images"
import {
  COLLECTION_MIN_WALLPAPERS,
  COLLECTION_PAGE_SIZE,
  WALLPAPER_COLLECTIONS_HUB_PATH,
  collectionPublishable,
  getWallpaperCollection,
  wallpaperCollectionPath,
  wallpaperCollections,
  type WallpaperCollection,
} from "@/lib/seo/wallpaper-collections"
import {
  canonicalSitePath,
  feedAlternateTypes,
  openGraphImageAbsoluteUrl,
} from "@/lib/site-url"
import type { Metadata } from "next"
import { unstable_noStore as noStore } from "next/cache"

/**
 * Shared by `/wallpapers/collections/[slug]` and its `/page/[page]` route.
 * Page 1 lists the first `COLLECTION_PAGE_SIZE` members (the gallery's page
 * size); later pages are self-canonical and 404 past the end. next.config.mjs
 * 308s `/page/1` to the collection itself.
 *
 * Data and metadata only; components/gallery/collection-view.tsx renders it.
 */

/** A breadcrumb or related-collection link. */
export type CollectionLink = { href: string; label: string }

/** Built collections only: a likeness topic's route 404s. */
export function publishedCollection(
  slug: string
): WallpaperCollection | undefined {
  const entry = getWallpaperCollection(slug)
  return entry && collectionPublishable(entry) ? entry : undefined
}

export function collectionStaticParams(): { slug: string }[] {
  return wallpaperCollections
    .filter(collectionPublishable)
    .map((entry) => ({ slug: entry.slug }))
}

/** Null when the catalog read failed (the page then keeps its index status). */
export async function loadCollection(
  entry: WallpaperCollection
): Promise<PublicWallpaper[] | null> {
  try {
    return await listCollectionWallpapers(entry)
  } catch {
    // A failed read must not be cached as the page.
    noStore()
    return null
  }
}

export function collectionHeadline(entry: WallpaperCollection): string {
  return entry.headline ?? `${entry.name} live wallpapers for Mac`
}

function coverAlt(entry: WallpaperCollection, cover?: PublicWallpaper) {
  return cover
    ? `${cover.name}: ${entry.name.toLowerCase()} live wallpaper for Mac`
    : `${entry.name} live wallpapers for Mac`
}

function collectionMetadata(input: {
  entry: WallpaperCollection
  pathname: string
  title: string
  description: string
  wallpapers: PublicWallpaper[] | null
  markdown: boolean
}): Metadata {
  const { entry, pathname, title, description, wallpapers } = input
  const canonical = canonicalSitePath(pathname)
  const cover = wallpapers?.[0]
  // Generated share card first, then the cover poster.
  const image =
    ogImageForPath(wallpaperCollectionPath(entry.slug))?.url ??
    cover?.thumbUrl ??
    openGraphImageAbsoluteUrl()
  const alt = coverAlt(entry, cover)
  // A failed catalog read keeps the page indexable; only a genuinely thin topic is not.
  const thin =
    wallpapers !== null && wallpapers.length < COLLECTION_MIN_WALLPAPERS

  return {
    title: { absolute: brandedTitle(title) },
    description,
    alternates: {
      canonical,
      types: {
        ...feedAlternateTypes(),
        ...(input.markdown
          ? { "text/markdown": canonicalSitePath(`${pathname}.md`) }
          : {}),
      },
    },
    ...(thin ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      title: brandedTitle(title),
      description,
      url: canonical,
      siteName: macwall.name,
      locale: OPEN_GRAPH_LOCALE,
      type: "website",
      images: [{ url: image, alt }],
    },
    twitter: {
      card: "summary_large_image",
      title: brandedTitle(title),
      description,
      images: [{ url: image, alt }],
    },
  }
}

export async function collectionPageMetadata(slug: string): Promise<Metadata> {
  const entry = publishedCollection(slug)
  if (!entry) return {}
  return collectionMetadata({
    entry,
    pathname: wallpaperCollectionPath(entry.slug),
    title: entry.title,
    description: entry.description,
    wallpapers: await loadCollection(entry),
    markdown: true,
  })
}

export function pageCopy(
  entry: WallpaperCollection,
  page: number,
  wallpapers: PublicWallpaper[]
) {
  const totalPages = Math.max(
    1,
    Math.ceil(wallpapers.length / COLLECTION_PAGE_SIZE)
  )
  const start = (page - 1) * COLLECTION_PAGE_SIZE
  const shown = wallpapers.slice(start, start + COLLECTION_PAGE_SIZE)
  const copy = galleryPageCopy({
    label: `${entry.name} Live Wallpapers`,
    page,
    totalPages,
    total: wallpapers.length,
    firstName: shown[0]?.name,
  })
  return { totalPages, shown, copy }
}

export async function collectionPageNMetadata(
  slug: string,
  rawPage: string
): Promise<Metadata> {
  const entry = publishedCollection(slug)
  if (!entry) return {}
  const wallpapers = await loadCollection(entry)
  if (!wallpapers) return {}
  const page = parseGalleryPage(rawPage, wallpapers.length)
  if (!page) return {}
  const { copy } = pageCopy(entry, page, wallpapers)
  return collectionMetadata({
    entry,
    pathname: galleryPageHref(wallpaperCollectionPath(entry.slug), page),
    title: copy.title,
    description: copy.description,
    wallpapers,
    // Numbered pages have no Markdown twin.
    markdown: false,
  })
}

export function collectionSections(entry: WallpaperCollection): ContentBlock[] {
  const topic = entry.name
  const categoryPath = wallpapersGalleryPath(
    wallpaperCategorySlugOrFallback(entry.category)
  )
  const { pauseBehindFullScreen, pauseOnBattery } = macwallBatteryPolicy
  return [
    { type: "h2", text: `How to set a ${topic} live wallpaper on Mac` },
    {
      type: "ol",
      items: [
        `[Download ${macwall.name}](/download) and drag it to Applications. It runs on Apple Silicon and Intel Macs with ${macwallMinimumMacOSVersion} or later (for Mac only, not Windows).`,
        `Pick any ${topic} wallpaper above to preview the loop, its resolution, and its length.`,
        `Choose **Set on Mac**. ${macwall.name} opens that wallpaper and applies it to your desktop, on one display or all of them.`,
        `Optional: with Pro on ${macwallLockScreenMacOSVersion} or later, use the same loop on your Lock Screen and as a Screen Saver.`,
      ],
    },
    {
      type: "h2",
      text: `Why ${topic} wallpapers look better in ${macwall.name}`,
    },
    {
      type: "ul",
      items: [
        "**Real video, not a GIF**: loops play at full frame rate and up to 4K, decoded on Apple's media engine instead of the CPU.",
        `**Battery-aware**: ${pauseBehindFullScreen.label} is on by default, and playback stops while the display sleeps. Turn on ${pauseOnBattery.label} and it ${pauseOnBattery.detail}. See [live wallpaper CPU and battery use](/blog/live-wallpaper-cpu-usage-mac).`,
        "**Every display**: sync one loop across monitors or give each screen its own wallpaper.",
        `**One payment**: every Mac gets a ${macwallTrial.name}; the full catalog then stays unlocked with a one-time Pro license, no subscription. See [pricing](/pricing) for today's price.`,
      ],
    },
    {
      type: "p",
      text: `Looking for more? Browse the full [${categoryDisplayLabel(entry.category)} category](${categoryPath}), every [live wallpaper collection](${WALLPAPER_COLLECTIONS_HUB_PATH}), or read [how to set a live wallpaper on Mac](/blog/how-to-set-live-wallpaper-mac).`,
    },
  ]
}

export function relatedLinks(entry: WallpaperCollection): CollectionLink[] {
  return entry.related
    .map((relatedSlug) => publishedCollection(relatedSlug))
    .filter((item): item is WallpaperCollection => Boolean(item))
    .map((item) => ({
      href: wallpaperCollectionPath(item.slug),
      label: `${item.name} wallpapers`,
    }))
}

export function collectionCrumbs(
  entry: WallpaperCollection,
  page: number
): CollectionLink[] {
  const pathname = wallpaperCollectionPath(entry.slug)
  return [
    { href: wallpapersGalleryPath(), label: "Wallpapers" },
    { href: WALLPAPER_COLLECTIONS_HUB_PATH, label: "Collections" },
    { href: pathname, label: entry.name },
    ...(page > 1
      ? [{ href: galleryPageHref(pathname, page), label: `Page ${page}` }]
      : []),
  ]
}
