/**
 * XML for the sitemap index and its sections. Pure, so tests can load it.
 *
 * `/sitemap.xml` is an index. Sections keep Search Console's indexing numbers
 * separate per page type, and the wallpaper section splits into files that
 * stay far under the protocol's 50,000 URL / 50 MB limit as the catalog grows.
 */

export type SitemapEntry = {
  url: string
  lastModified?: Date
  images?: readonly string[]
}

/** Catalog rows read for one wallpaper file (10 reads of 500). */
export const SITEMAP_WALLPAPERS_PER_FILE = 5000

/** Every page that isn't a wallpaper: home, galleries, blog, docs, tools. */
export const SITEMAP_PAGES_FILE = "pages.xml"

/** An hour at the edge, like the feeds; a stale copy covers a slow rebuild. */
export const SITEMAP_HEADERS = {
  "Content-Type": "application/xml; charset=utf-8",
  "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
}

const WALLPAPER_FILE = /^wallpapers-([1-9]\d{0,3})\.xml$/

export function sitemapFilePath(file: string): string {
  return `/sitemaps/${file}`
}

export function wallpaperSitemapFile(index: number): string {
  return `wallpapers-${index}.xml`
}

/** `wallpapers-3.xml` → 3; null for any other name. */
export function wallpaperSitemapIndex(file: string): number | null {
  const match = WALLPAPER_FILE.exec(file)
  return match ? Number(match[1]) : null
}

/** How many wallpaper files `total` catalog rows need; at least one. */
export function wallpaperSitemapCount(total: number): number {
  return Math.max(1, Math.ceil(total / SITEMAP_WALLPAPERS_PER_FILE))
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
}

function lastmod(date: Date | undefined): string {
  return date ? `<lastmod>${date.toISOString()}</lastmod>` : ""
}

export function renderSitemap(entries: readonly SitemapEntry[]): string {
  const urls = entries.map(({ url, lastModified, images = [] }) => {
    const pictures = images
      .map(
        (src) =>
          `<image:image><image:loc>${escapeXml(src)}</image:loc></image:image>`
      )
      .join("")
    return `<url><loc>${escapeXml(url)}</loc>${lastmod(lastModified)}${pictures}</url>`
  })
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.join("\n")}
</urlset>
`
}

export function renderSitemapIndex(
  files: readonly { url: string; lastModified?: Date }[]
): string {
  const items = files.map(
    ({ url, lastModified }) =>
      `<sitemap><loc>${escapeXml(url)}</loc>${lastmod(lastModified)}</sitemap>`
  )
  return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${items.join("\n")}
</sitemapindex>
`
}
