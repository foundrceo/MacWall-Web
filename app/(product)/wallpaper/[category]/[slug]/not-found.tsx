import type { Metadata } from "next"

import { Chip, ChipList } from "@/components/detail/chips"
import {
  NotFoundPicks,
  type NotFoundPick,
} from "@/components/detail/not-found-picks.client"
import { PageHeader } from "@/components/product/page-header"
import { macwall } from "@/lib/macwall-site"
import { listPublicWallpapersForCollections } from "@/lib/public-catalog/fetch"
import { wallpaperDetailPath } from "@/lib/public-catalog/urls"
import {
  categorySlugFromName,
  LEGACY_CATEGORY_SLUG_REDIRECTS,
} from "@/lib/seo/category-slugs"
import { WALLPAPER_COLLECTIONS_HUB_PATH } from "@/lib/seo/wallpaper-collections"
import { isIndexableWallpaper } from "@/lib/seo/wallpaper-detail-content"

// No `robots` here: the framework already marks not-found responses noindex.
export const metadata: Metadata = {
  title: "Wallpaper not found",
  description:
    "This wallpaper isn't in the MacWall catalog. Browse popular live wallpapers for Mac by category.",
}

const PICKS_PER_LIST = 12

const categories = macwall.categories.flatMap((name) => {
  const slug = categorySlugFromName(name)
  return slug ? [{ name, slug }] : []
})

/** Most-liked indexable wallpapers, overall and per category. */
async function loadPicks(): Promise<{
  picksByCategory: Record<string, NotFoundPick[]>
  popular: NotFoundPick[]
} | null> {
  try {
    const wallpapers = await listPublicWallpapersForCollections()
    const picksByCategory: Record<string, NotFoundPick[]> = {}
    const popular: NotFoundPick[] = []
    // The index is most-liked first.
    for (const wallpaper of wallpapers) {
      if (!isIndexableWallpaper(wallpaper)) continue
      const pick = {
        href: wallpaperDetailPath(wallpaper),
        name: wallpaper.name,
        thumbUrl: wallpaper.thumbUrl,
      }
      if (popular.length < PICKS_PER_LIST) popular.push(pick)
      const slug = categorySlugFromName(wallpaper.category)
      if (!slug) continue
      const list = (picksByCategory[slug] ??= [])
      if (list.length < PICKS_PER_LIST) list.push(pick)
    }
    return { picksByCategory, popular }
  } catch {
    return null
  }
}

/** A detail URL whose wallpaper isn't in the catalog (unknown or removed id). */
export default async function WallpaperNotFound() {
  const picks = await loadPicks()

  const categorySlugs: Record<string, string> = {
    ...LEGACY_CATEGORY_SLUG_REDIRECTS,
  }
  const categoryNames: Record<string, string> = {}
  for (const { name, slug } of categories) {
    categorySlugs[slug] = slug
    categoryNames[slug] = name
  }

  return (
    <>
      <PageHeader
        id="not-found-title"
        size="title"
        eyebrow="Not found"
        title="This wallpaper isn't in the catalog"
        intro={
          <p>
            The link may be mistyped, or the wallpaper was taken out of the
            catalog. Pick another below, or browse by category.
          </p>
        }
        actions={
          <nav aria-label="Wallpaper categories" className="w-full">
            <ChipList className="justify-center">
              {categories.map(({ name, slug }) => (
                <li key={slug}>
                  <Chip href={`/wallpapers/${slug}`}>{name}</Chip>
                </li>
              ))}
              <li>
                <Chip href={WALLPAPER_COLLECTIONS_HUB_PATH}>Collections</Chip>
              </li>
            </ChipList>
          </nav>
        }
      />

      {picks ? (
        <NotFoundPicks
          categorySlugs={categorySlugs}
          categoryNames={categoryNames}
          picksByCategory={picks.picksByCategory}
          popular={picks.popular}
        />
      ) : null}
    </>
  )
}
