import type { BlogCategory } from "@/lib/content/types"

/**
 * - `tile` / `hero` / `curated`: the 1200×800 cover (`{slug}.jpg`).
 * - `small`: its 640×427 copy for narrow tiles (`{slug}-640.jpg`).
 * - `list`: 480×480 square (`{slug}-list.jpg`).
 * - `og`: 1200×630 share card fallback (`{slug}-og.jpg`).
 * - `16x9` / `4x3` / `1x1`: crops for Article structured data (Google asks
 *   for all three, at least 1200 px wide).
 */
export type BlogTileImageVariant =
  "hero" | "tile" | "small" | "list" | "og" | "curated" | "16x9" | "4x3" | "1x1"

const VARIANT_SUFFIX: Partial<Record<BlogTileImageVariant, string>> = {
  small: "-640",
  list: "-list",
  og: "-og",
  "16x9": "-16x9",
  "4x3": "-4x3",
  "1x1": "-1x1",
}

/** Local editorial covers: generated via `npm run blog-thumbs:generate`. */
function blogThumbPath(slug: string, variant: BlogTileImageVariant): string {
  return `/blog/thumbs/${slug}${VARIANT_SUFFIX[variant] ?? ""}.jpg`
}

export function blogTilePoster(
  slug: string,
  _category: BlogCategory,
  variant: BlogTileImageVariant = "tile"
): string {
  return blogThumbPath(slug, variant)
}

/** 16x9, 4x3 and 1x1 crops of a post's cover, for `BlogPosting.image`. */
export function blogArticleImageCrops(slug: string): string[] {
  return (["16x9", "4x3", "1x1"] as const).map((variant) =>
    blogThumbPath(slug, variant)
  )
}

/** `/blog/thumbs/{slug}.jpg`, `-640.jpg` or `-list.jpg`: the on-page tiles. */
const ON_PAGE_THUMB = /^\/blog\/thumbs\/([a-z0-9-]+?)(-640|-list)?\.jpg$/

function isStructuredDataCrop(slug: string): boolean {
  return /-(?:og|16x9|4x3|1x1)$/.test(slug)
}

/** AVIF sibling of a local tile/list cover (written by the thumbs script). */
export function blogThumbAvifSrc(src: string): string | null {
  const match = src.match(ON_PAGE_THUMB)
  if (!match || isStructuredDataCrop(match[1])) return null
  return src.replace(/\.jpg$/, ".avif")
}

/**
 * `srcset` candidates for a 1200-wide cover: its 640 copy and itself, as
 * JPEG and AVIF. Null for anything else (list squares, remote images).
 */
export function blogThumbSrcSets(
  src: string
): { jpeg: string; avif: string } | null {
  const match = src.match(ON_PAGE_THUMB)
  if (!match || match[2] || isStructuredDataCrop(match[1])) return null
  const base = `/blog/thumbs/${match[1]}`
  return {
    jpeg: `${base}-640.jpg 640w, ${base}.jpg 1200w`,
    avif: `${base}-640.avif 640w, ${base}.avif 1200w`,
  }
}

export function isRemoteBlogTile(src: string): boolean {
  return src.startsWith("http://") || src.startsWith("https://")
}

export const BLOG_TILE_FALLBACK_IMAGE =
  "/blog/thumbs/how-to-set-live-wallpaper-mac.jpg"
