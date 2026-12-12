import type { Metadata } from "next"

import { Action } from "@/components/product/action"
import { StatusLinkGroup, StatusPage } from "@/components/site/status-page"
import { macwall } from "@/lib/macwall-site"
import { categorySlugFromName } from "@/lib/seo/category-slugs"
import {
  getWallpaperCollection,
  WALLPAPER_COLLECTIONS_HUB_PATH,
  wallpaperCollectionPath,
} from "@/lib/seo/wallpaper-collections"

/**
 * No `robots` here: the framework already adds `noindex` to every not-found
 * response, and a second robots tag only duplicated it.
 */
export const metadata: Metadata = {
  title: "Page not found",
  description: `The page you requested is not on the ${macwall.name} site.`,
}

/** Generic topics (no franchise or brand), so the list never needs a rights review. */
const POPULAR_COLLECTION_SLUGS = [
  "rain",
  "lofi",
  "mountain",
  "sunset",
  "galaxy",
  "ocean",
  "forest",
  "city",
] as const

const popularCollections = POPULAR_COLLECTION_SLUGS.flatMap((slug) => {
  const entry = getWallpaperCollection(slug)
  return entry?.rights === "generic"
    ? [{ href: wallpaperCollectionPath(slug), label: entry.name }]
    : []
})

/** The browsable categories; "Others" is a catch-all, not a destination. */
const categoryLinks = macwall.categories.flatMap((name) => {
  const slug = categorySlugFromName(name)
  if (!slug || name === "Others") return []
  return [{ href: `/wallpapers/${slug}`, label: `${name} wallpapers` }]
})

const siteLinks = [
  { href: "/", label: "Home" },
  { href: "/download", label: `Download ${macwall.name}` },
  { href: "/pricing", label: "Pricing" },
  { href: "/docs", label: "Help center" },
]

export default function NotFound() {
  return (
    <>
      {/* CrispStats `data-404` reads this marker (React hoists it to <head>). */}
      <meta name="crispstats:404" content="" />
      <StatusPage
        eyebrow="404"
        title="This page can’t be found."
        intro="It doesn’t exist or has moved. Browse the wallpapers, or pick up from one of these."
        actions={
          <>
            <Action href="/wallpapers" size="lg">
              Browse wallpapers
            </Action>
            <Action href="/" variant="link" chevron>
              Go to the home page
            </Action>
          </>
        }
      >
        <div className="flex-1 border-t border-line-soft bg-paper-alt">
          <div className="mx-auto grid w-[87.5%] max-w-page grid-cols-1 gap-10 py-14 min-[480px]:grid-cols-2 md:grid-cols-3 md:py-16">
            <StatusLinkGroup title="Categories" links={categoryLinks} />
            <StatusLinkGroup
              title="Popular collections"
              links={[
                ...popularCollections,
                {
                  href: WALLPAPER_COLLECTIONS_HUB_PATH,
                  label: "All collections",
                },
              ]}
            />
            <StatusLinkGroup title={macwall.name} links={siteLinks} />
          </div>
        </div>
      </StatusPage>
    </>
  )
}
