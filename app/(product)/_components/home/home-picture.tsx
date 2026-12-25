import { cn } from "@/lib/utils"

/**
 * A still from `public/media/home`, served as AVIF with a JPEG fallback.
 * `file` is the name without extension; `<file>-half` exists alongside
 * (never `@` in a public file name: Cloudflare's static assets redirect
 * `%40` names to themselves forever, 2026-12-13)
 * unless `half` is false. Fills its positioned parent (object-cover).
 * Shared with the compare tile (`compare.tsx`).
 */
export function HomePicture({
  file,
  width,
  height,
  alt,
  sizes,
  half = true,
  priority,
  className,
  imgClassName,
}: {
  file: string
  /** The full-size file's pixel width and height. */
  width: number
  height: number
  /** Empty when the picture is decorative (the box carries the name). */
  alt: string
  /** The `sizes` hint for the browser's pick between the two widths. */
  sizes: string
  half?: boolean
  priority?: boolean
  className?: string
  /** object-position and the like, on the <img>. */
  imgClassName?: string
}) {
  // A plain <picture> (inside <picture>, Next's no-img-element rule allows
  // it): next/image would re-encode stills already exported as AVIF.
  const base = `/media/home/${file}`
  const set = (ext: string) =>
    half
      ? `${base}-half.${ext} ${Math.round(width / 2)}w, ${base}.${ext} ${width}w`
      : `${base}.${ext} ${width}w`
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={set("avif")} sizes={sizes} />
      <img
        src={`${base}.jpg`}
        srcSet={set("jpg")}
        sizes={sizes}
        width={width}
        height={height}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className={cn("size-full object-cover", imgClassName)}
      />
    </picture>
  )
}
