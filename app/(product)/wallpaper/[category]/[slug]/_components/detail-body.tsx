import { Breadcrumbs } from "@/components/detail/breadcrumbs"
import { TechSpecs } from "@/components/detail/tech-specs"
import { CtaBand } from "@/components/product/cta-band"
import { Faq } from "@/components/product/faq"
import { GetMacWall } from "@/components/product/get-macwall"
import { LocalNav } from "@/components/product/local-nav.client"
import { Em } from "@/components/product/story-header"
import { macwall, macwallCatalog } from "@/lib/macwall-site"
import { wallpaperSourceLabel } from "@/lib/public-catalog/attribution"
import type { PublicWallpaper } from "@/lib/public-catalog/types"
import {
  wallpaperCategorySlugOrFallback,
  wallpaperShareUrl,
  wallpapersGalleryHref,
  wallpapersGalleryPath,
} from "@/lib/public-catalog/urls"
import { categoryDisplayLabel } from "@/lib/seo/category-seo"
import { WALLPAPER_COLLECTIONS_HUB_PATH } from "@/lib/seo/wallpaper-collections"
import type { WallpaperDetailContent } from "@/lib/seo/wallpaper-detail-content"
import type { WallpaperDetailLinks } from "@/lib/seo/wallpaper-detail-links"

import { DetailHero } from "./detail-hero"
import { RelatedRow } from "./related"
import { SetupGuides } from "./setup-guides"

/**
 * The wallpaper page below its structured data, as an Apple product page:
 * the Wallpapers local nav, the hero with the film, tech specs, related
 * rows, setup guides, the FAQ, the closing call to action and breadcrumbs.
 * The page fetches; this only lays out.
 */
export function DetailBody({
  wallpaper,
  content,
  links,
  similar,
  origin,
}: {
  wallpaper: PublicWallpaper
  content: WallpaperDetailContent
  links: WallpaperDetailLinks
  similar: readonly PublicWallpaper[]
  origin: string
}) {
  const categorySlug = wallpaperCategorySlugOrFallback(wallpaper.category)
  // The hub's own name ("More" for Others), as its breadcrumb and JSON-LD use.
  const categoryLabel = categoryDisplayLabel(wallpaper.category)
  const categoryHref = wallpapersGalleryHref(categorySlug)
  const shareUrl = wallpaperShareUrl(wallpaper, origin)
  // The recorded author, or "Community upload": never a "Community" byline,
  // and never MacWall.
  const source = wallpaperSourceLabel(wallpaper)

  return (
    <>
      <LocalNav
        title="Wallpapers"
        titleHref={wallpapersGalleryPath()}
        links={[
          { label: "Browse all", href: wallpapersGalleryPath() },
          { label: categoryLabel, href: categoryHref },
          { label: "Collections", href: WALLPAPER_COLLECTIONS_HUB_PATH },
          { label: "MacBook", href: "/wallpapers/macbook" },
          { label: "By display", href: "/wallpapers/display" },
        ]}
        action={
          <GetMacWall location="wallpaper_detail_local_nav" size="sm" />
        }
      />

      <DetailHero
        wallpaper={wallpaper}
        content={content}
        categoryLabel={categoryLabel}
        categoryHref={categoryHref}
        shareUrl={shareUrl}
      />

      <TechSpecs
        wallpaper={wallpaper}
        content={content}
        links={links}
        categoryLabel={categoryLabel}
        categoryHref={categoryHref}
        source={source}
      />

      <RelatedRow
        id="more-like-this"
        title="More like this"
        link={{ label: `Browse ${categoryLabel}`, href: categoryHref }}
        wallpapers={similar}
      />

      {links.alsoIn ? (
        <RelatedRow
          id="also-in"
          title={`Also in ${links.alsoIn.collection.name}`}
          link={{
            label: `All ${links.alsoIn.collection.name} wallpapers`,
            href: links.alsoIn.href,
          }}
          wallpapers={links.alsoIn.wallpapers}
          joined={similar.length > 0}
        />
      ) : null}

      <SetupGuides setup={content.setup} />

      <Faq
        id="wallpaper-faq"
        title={`${wallpaper.name} FAQ`}
        tone="alt"
        items={content.faq.map((item) => ({ q: item.question, a: item.answer }))}
        more={{
          lead: "Still wondering about something?",
          label: "Read the full FAQ",
          href: "/faq",
        }}
      />

      <CtaBand
        tone="light"
        title={`Put ${wallpaper.name} on your desktop.`}
        intro={
          <>
            <Em>
              Catalog of {macwallCatalog.liveCountLabel} live wallpaper entries, most labeled 4K
            </Em>
            , for your Mac desktop and Lock Screen. Try {macwall.name} free,
            then pay once.
          </>
        }
        location="wallpaper_detail_cta"
      />

      <Breadcrumbs
        items={[
          { label: macwall.name, href: "/" },
          { label: "Wallpapers", href: wallpapersGalleryPath() },
          { label: categoryLabel, href: categoryHref },
          { label: wallpaper.name },
        ]}
      />
    </>
  )
}
