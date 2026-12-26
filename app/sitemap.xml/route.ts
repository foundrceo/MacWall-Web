import {
  pageSitemapEntries,
  wallpaperSitemapEntries,
  wallpaperSitemapFileCount,
} from "@/lib/seo/sitemap-sections"
import { newestDate } from "@/lib/seo/sitemap-helpers"
import {
  renderSitemapIndex,
  SITEMAP_HEADERS,
  SITEMAP_PAGES_FILE,
  sitemapFilePath,
  wallpaperSitemapFile,
  type SitemapEntry,
} from "@/lib/seo/sitemap-xml"
import { canonicalSiteOrigin } from "@/lib/site-url"

export const dynamic = "force-static"
// Same window as the catalog reads (MARKETING_CATALOG_REVALIDATE_SECONDS).
export const revalidate = 21600

const newest = (entries: readonly SitemapEntry[]) =>
  newestDate(entries.map((entry) => entry.lastModified))

/** The sitemap index: robots.txt and Search Console point here. */
export async function GET(): Promise<Response> {
  const origin = canonicalSiteOrigin()
  // Throw on transient failures so ISR retains the last good copy.
  const [pages, count] = await Promise.all([
    pageSitemapEntries(),
    wallpaperSitemapFileCount(),
  ])
  const wallpapers = await Promise.all(
    Array.from({ length: count }, (_, index) =>
      wallpaperSitemapEntries(index + 1)
    )
  )
  const xml = renderSitemapIndex([
    {
      url: `${origin}${sitemapFilePath(SITEMAP_PAGES_FILE)}`,
      lastModified: newest(pages),
    },
    ...wallpapers.map((entries, index) => ({
      url: `${origin}${sitemapFilePath(wallpaperSitemapFile(index + 1))}`,
      lastModified: newest(entries),
    })),
  ])
  return new Response(xml, {
    headers: SITEMAP_HEADERS,
  })
}
