import {
  LocalNav,
  type LocalNavLink,
} from "@/components/product/local-nav.client"
import { macwall } from "@/lib/macwall-site"
import { wallpapersGalleryPath } from "@/lib/public-catalog/urls"
import { categorySlugFromName } from "@/lib/seo/category-slugs"
import { categoryDisplayLabel } from "@/lib/seo/category-seo"
import { DISPLAY_PAGES_PATH, MACBOOK_HUB_PATH } from "@/lib/seo/display-pages"
import { WALLPAPER_COLLECTIONS_HUB_PATH } from "@/lib/seo/wallpaper-collections"

/** The catalog's own pages, then one link per category (in catalog order). */
const SECTION_LINKS: readonly LocalNavLink[] = [
  { label: "Overview", href: wallpapersGalleryPath() },
  { label: "Collections", href: WALLPAPER_COLLECTIONS_HUB_PATH },
  { label: "Displays", href: DISPLAY_PAGES_PATH },
  { label: "MacBook", href: MACBOOK_HUB_PATH },
]

export const CATALOG_CATEGORY_LINKS: readonly LocalNavLink[] =
  macwall.categories.flatMap((name) => {
    const slug = categorySlugFromName(name)
    return slug
      ? [
          {
            label: categoryDisplayLabel(name),
            href: wallpapersGalleryPath(slug),
          },
        ]
      : []
  })

const LINKS: readonly LocalNavLink[] = [
  ...SECTION_LINKS,
  ...CATALOG_CATEGORY_LINKS,
]

/**
 * The "Wallpapers" local nav on every catalog page. Pass `current` only on
 * the page a link points at (page 1 of a hub), so aria-current is exact.
 *
 * Thirteen links fit the 980px bar from 1024px up. Between 768 and 1023px
 * the category links fold away (each hub repeats them as chips under its
 * title); on phones every link is in the chevron menu. The wrapper is
 * `display: contents`, so the bar still sticks for the whole page.
 */
export function CatalogNav({ current }: { current?: string }) {
  return (
    <div className="contents lg:max-xl:[&_nav_ul]:gap-5 md:max-lg:[&_nav_ul>li:nth-child(n+5)]:hidden">
      <LocalNav
        title="Wallpapers"
        titleHref={wallpapersGalleryPath()}
        links={LINKS}
        current={current}
        label="Wallpaper catalog"
      />
    </div>
  )
}
