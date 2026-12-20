import { CatalogNav } from "@/components/gallery/catalog-nav"
import { CoverTiles } from "@/components/gallery/cover-tiles"
import { Crumbs } from "@/components/gallery/crumbs"
import { Container, Section } from "@/components/product/layout"
import { PageHeader } from "@/components/product/page-header"
import { SubTitle } from "@/components/product/section-title"
import { JsonLd } from "@/components/seo/json-ld"
import { macwall } from "@/lib/macwall-site"
import {
  listCollectionSummaries,
  type CollectionSummary,
} from "@/lib/public-catalog/collections"
import { wallpapersGalleryPath } from "@/lib/public-catalog/urls"
import { collectionPageJsonLd } from "@/lib/seo/json-ld-helpers"
import {
  COLLECTION_GROUP_LABELS,
  COLLECTION_GROUP_ORDER,
  WALLPAPER_COLLECTIONS_HUB_PATH,
  wallpaperCollectionPath,
  wallpaperCollections,
  type WallpaperCollectionGroup,
} from "@/lib/seo/wallpaper-collections"
import {
  canonicalSitePath,
  feedAlternateTypes,
  openGraphImageAbsoluteUrl,
  openGraphImageSize,
} from "@/lib/site-url"
import { brandedTitle } from "@/lib/seo/create-page-metadata"
import { ogImageForPath } from "@/lib/seo/og-images"
import type { Metadata } from "next"

export const revalidate = 21600

/** Where a group with a single collection shows its card. */
const LONE_GROUP_HOST: Partial<
  Record<WallpaperCollectionGroup, WallpaperCollectionGroup>
> = { gaming: "moods", sports: "cars" }

const TITLE = "Live Wallpaper Collections for Mac"
const DESCRIPTION = `Browse ${wallpaperCollections.length} curated live wallpaper collections for Mac: Gojo, Naruto, Spider-Man, BMW, F1, rain, lofi, galaxy, and more. 4K loops for your desktop.`

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "live wallpaper collections",
    "anime live wallpaper mac",
    "car live wallpaper mac",
    "aesthetic live wallpaper mac",
    "4k live wallpapers for mac",
  ],
  alternates: {
    canonical: canonicalSitePath(WALLPAPER_COLLECTIONS_HUB_PATH),
    types: {
      ...feedAlternateTypes(),
      "text/markdown": canonicalSitePath(
        `${WALLPAPER_COLLECTIONS_HUB_PATH}.md`
      ),
    },
  },
  openGraph: {
    title: brandedTitle(TITLE),
    description: DESCRIPTION,
    url: canonicalSitePath(WALLPAPER_COLLECTIONS_HUB_PATH),
    siteName: macwall.name,
    type: "website",
    images: [
      ogImageForPath(WALLPAPER_COLLECTIONS_HUB_PATH) ?? {
        url: openGraphImageAbsoluteUrl(),
        width: openGraphImageSize.width,
        height: openGraphImageSize.height,
        alt: TITLE,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: brandedTitle(TITLE),
    description: DESCRIPTION,
    images: [
      ogImageForPath(WALLPAPER_COLLECTIONS_HUB_PATH)?.url ??
        openGraphImageAbsoluteUrl(),
    ],
  },
}

/**
 * /wallpapers/collections: every built topic collection, grouped (Anime,
 * Heroes & movies, …) as Apple tiles with a cover poster and a count.
 */
export default async function WallpaperCollectionsHubPage() {
  const summaries = await listCollectionSummaries()
  // Catalog outage: still link every topic so the hub never renders empty.
  const visible: CollectionSummary[] =
    summaries.length > 0
      ? summaries.filter((summary) => summary.indexable)
      : wallpaperCollections.map((collection) => ({
          collection,
          count: 0,
          cover: null,
          indexable: true,
        }))

  const inGroup = (group: WallpaperCollectionGroup) =>
    visible.filter((summary) => summary.collection.group === group)
  // A heading over one card reads as an unfinished page: a lone topic joins
  // its nearest neighbour until its own group grows.
  const hosted = (group: WallpaperCollectionGroup) =>
    group in LONE_GROUP_HOST && inGroup(group).length < 2
  const groups = COLLECTION_GROUP_ORDER.filter((group) => !hosted(group))
    .map((group) => ({
      group,
      items: [
        ...inGroup(group),
        ...COLLECTION_GROUP_ORDER.filter(
          (guest) => hosted(guest) && LONE_GROUP_HOST[guest] === group
        ).flatMap(inGroup),
      ],
    }))
    .filter((entry) => entry.items.length > 0)

  return (
    <>
      <JsonLd
        payload={collectionPageJsonLd({
          pathname: WALLPAPER_COLLECTIONS_HUB_PATH,
          name: TITLE,
          description: DESCRIPTION,
          breadcrumbLabel: "Wallpaper collections",
          items: visible.map(({ collection }) => ({
            name: `${collection.name} live wallpapers`,
            pathname: wallpaperCollectionPath(collection.slug),
          })),
        })}
      />
      <CatalogNav current={WALLPAPER_COLLECTIONS_HUB_PATH} />
      <PageHeader
        title="Live wallpaper collections for Mac"
        intro={
          <p>
            Hand-picked sets from the {macwall.name} catalog, grouped by the
            characters, cars, and moods people search for most. Every
            collection updates automatically as new 4K loops are published.
          </p>
        }
        className="pb-6 md:pb-8"
      />
      <Section tone="light" space="none" className="pb-20 md:pb-28 lg:pb-32">
        <Container width="wide">
          {groups.map(({ group, items }, groupIndex) => (
            <section
              key={group}
              aria-labelledby={`collections-${group}`}
              className="pt-12 md:pt-16 lg:pt-20"
            >
              <SubTitle
                as="h2"
                id={`collections-${group}`}
                title={COLLECTION_GROUP_LABELS[group]}
              />
              <div className="mt-6 md:mt-8">
                <CoverTiles
                  priorityCount={groupIndex === 0 ? 4 : 0}
                  items={items.map(({ collection, count, cover }) => ({
                    href: wallpaperCollectionPath(collection.slug),
                    title: collection.name,
                    caption: count > 0 ? `${count} live wallpapers` : undefined,
                    cover,
                    coverAlt: cover
                      ? `${collection.name} live wallpaper for Mac: ${cover.name}`
                      : undefined,
                  }))}
                />
              </div>
            </section>
          ))}
        </Container>
      </Section>
      <Crumbs
        crumbs={[
          { href: wallpapersGalleryPath(), label: "Wallpapers" },
          { href: WALLPAPER_COLLECTIONS_HUB_PATH, label: "Collections" },
        ]}
      />
    </>
  )
}
