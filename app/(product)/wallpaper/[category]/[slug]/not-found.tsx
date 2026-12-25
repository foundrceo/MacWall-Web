import type { Metadata } from "next"

import { Chip, ChipList } from "@/components/detail/chips"
import { NotFoundPicks } from "@/components/detail/not-found-picks.client"
import { PageHeader } from "@/components/product/page-header"
import { macwall } from "@/lib/macwall-site"
import { categorySlugFromName } from "@/lib/seo/category-slugs"
import { WALLPAPER_COLLECTIONS_HUB_PATH } from "@/lib/seo/wallpaper-collections"

// No `robots` here: the framework already marks not-found responses noindex.
export const metadata: Metadata = {
  title: "Wallpaper not found",
  description:
    "This wallpaper isn't in the MacWall catalog. Browse popular live wallpapers for Mac by category.",
}

const categories = macwall.categories.flatMap((name) => {
  const slug = categorySlugFromName(name)
  return slug ? [{ name, slug }] : []
})

/**
 * A detail URL whose wallpaper isn't in the catalog (unknown or removed id).
 * Every detail page carries this element in its payload as the boundary's
 * fallback, so it holds no wallpapers: `NotFoundPicks` fetches them.
 */
export default function WallpaperNotFound() {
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

      <NotFoundPicks />
    </>
  )
}
