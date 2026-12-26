import {
  pageSitemapEntries,
  wallpaperSitemapEntries,
  wallpaperSitemapFileCount,
} from "@/lib/seo/sitemap-sections"
import {
  renderSitemap,
  SITEMAP_HEADERS,
  SITEMAP_PAGES_FILE,
  wallpaperSitemapIndex,
} from "@/lib/seo/sitemap-xml"

export const revalidate = 21600

/** Rendered on first request, then kept for the window above. */
export function generateStaticParams(): { file: string }[] {
  return []
}

/** `/sitemaps/pages.xml` and `/sitemaps/wallpapers-N.xml`. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ file: string }> }
): Promise<Response> {
  const { file } = await params
  const index = wallpaperSitemapIndex(file)
  const known =
    file === SITEMAP_PAGES_FILE ||
    (index !== null && index <= (await wallpaperSitemapFileCount()))
  if (!known) return new Response("Not found", { status: 404 })

  const entries =
    index === null
      ? await pageSitemapEntries()
      : await wallpaperSitemapEntries(index)
  return new Response(renderSitemap(entries), {
    headers: SITEMAP_HEADERS,
  })
}
