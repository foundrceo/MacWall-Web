import { blogThumbAvifSrc, blogThumbSrcSets } from "@/lib/blog/tile-media"
import { cn } from "@/lib/utils"

/** The mockups are 1200×800 (3:2); the 640 copy has the same shape. */
const MOCKUP_WIDTH = 1200
const MOCKUP_HEIGHT = 800

/**
 * A blog post's MacBook mockup (public/blog/thumbs, from
 * `npm run blog-thumbs:generate`) as a <picture>: AVIF first, JPEG
 * fallback, each with the 640 and 1200 widths so small tiles download the
 * small copy. Same files and srcsets as the legacy BlogTilePicture; it fills
 * a 3:2 frame whose grey shows while it loads (or if a file is missing).
 * Only the article cover and the first index tiles are `priority`.
 */
export function BlogThumb({
  src,
  alt = "",
  sizes,
  priority = false,
  className,
}: {
  src: string
  alt?: string
  sizes: string
  priority?: boolean
  className?: string
}) {
  const srcSets = blogThumbSrcSets(src)
  const avif = srcSets ? null : blogThumbAvifSrc(src)

  return (
    <div
      className={cn(
        "relative aspect-[3/2] w-full overflow-hidden bg-paper-sunk",
        className
      )}
    >
      <picture>
        {srcSets ? (
          <source srcSet={srcSets.avif} sizes={sizes} type="image/avif" />
        ) : avif ? (
          <source srcSet={avif} type="image/avif" />
        ) : null}
        <img
          src={src}
          srcSet={srcSets?.jpeg}
          sizes={srcSets ? sizes : undefined}
          alt={alt}
          width={MOCKUP_WIDTH}
          height={MOCKUP_HEIGHT}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          decoding={priority ? "sync" : "async"}
          className="absolute inset-0 size-full object-cover"
        />
      </picture>
    </div>
  )
}
