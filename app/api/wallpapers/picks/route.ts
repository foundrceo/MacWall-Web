import { macwall } from "@/lib/macwall-site"
import { MARKETING_CATALOG_API_CDN_SECONDS } from "@/lib/marketing-cache"
import { listPublicWallpapersForCollections } from "@/lib/public-catalog/fetch"
import type { PublicWallpaper } from "@/lib/public-catalog/types"
import { wallpaperDetailPath } from "@/lib/public-catalog/urls"
import {
  categorySlugFromName,
  LEGACY_CATEGORY_SLUG_REDIRECTS,
} from "@/lib/seo/category-slugs"
import { isIndexableWallpaper } from "@/lib/seo/wallpaper-detail-content"
import { NextResponse, type NextRequest } from "next/server"

export const runtime = "nodejs"

const PICKS_PER_LIST = 12

/** The first indexable ones, so a review hold never shows here either. */
function firstPicks(wallpapers: readonly PublicWallpaper[]) {
  const picks: { href: string; name: string; thumbUrl: string }[] = []
  for (const wallpaper of wallpapers) {
    if (picks.length === PICKS_PER_LIST) break
    if (!isIndexableWallpaper(wallpaper)) continue
    picks.push({
      href: wallpaperDetailPath(wallpaper),
      name: wallpaper.name,
      thumbUrl: wallpaper.thumbUrl,
    })
  }
  return picks
}

/**
 * The most-liked wallpapers of a category (retired slugs resolve to their
 * current one), or of the whole catalog when the slug is unknown or its
 * category is empty. `wallpapers` is most-liked first.
 */
function picksForCategory(
  wallpapers: readonly PublicWallpaper[],
  requested: string
) {
  const wanted = requested.toLowerCase()
  const slug = LEGACY_CATEGORY_SLUG_REDIRECTS[wanted] ?? wanted
  const name = macwall.categories.find(
    (category) => categorySlugFromName(category) === slug
  )
  const picks = name
    ? firstPicks(
        wallpapers.filter(
          (wallpaper) => categorySlugFromName(wallpaper.category) === slug
        )
      )
    : []
  return picks.length > 0
    ? { slug, name, picks }
    : { slug: null, name: null, picks: firstPicks(wallpapers) }
}

/** Picks for a missing wallpaper page (components/detail/not-found-picks). */
export async function GET(request: NextRequest) {
  try {
    const wallpapers = await listPublicWallpapersForCollections()
    return NextResponse.json(
      picksForCategory(
        wallpapers,
        request.nextUrl.searchParams.get("category") ?? ""
      ),
      {
        headers: {
          "Cache-Control": `public, s-maxage=${MARKETING_CATALOG_API_CDN_SECONDS}, stale-while-revalidate=86400`,
        },
      }
    )
  } catch {
    return NextResponse.json(
      { error: "Failed to load wallpapers" },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    )
  }
}
