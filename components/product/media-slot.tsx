import { cva, type VariantProps } from "class-variance-authority"

import { Film } from "@/components/product/film.client"
import { cn } from "@/lib/utils"

/**
 * A reserved space for a picture or film. Until the real asset exists it
 * renders a calm placeholder that names what belongs there and at what size,
 * so the layout is final and swapping in media never shifts the page.
 *
 * Pass `src` (image) or `video` (+ `poster`) to show the real thing. A video
 * plays through `Film` (components/product/film.client.tsx): source attached
 * only near the viewport, plays only while on screen, a play/pause button,
 * reduced motion shows `endFrame` (or the poster).
 */
const slotVariants = cva("relative isolate overflow-hidden", {
  variants: {
    tone: {
      light: "bg-paper-sunk text-ink-soft",
      alt: "bg-paper text-ink-soft",
      dark: "bg-night-tile text-night-soft",
    },
    shape: {
      none: "",
      media: "squircle rounded-media",
      tile: "squircle rounded-tile",
    },
  },
  defaultVariants: { tone: "light", shape: "media" },
})

export type MediaSlotProps = VariantProps<typeof slotVariants> & {
  /** What should go here, written for whoever makes the asset. */
  label: string
  /** CSS aspect ratio, e.g. "16 / 9". */
  ratio: string
  /** Recommended export size, shown on the placeholder, e.g. "2560×1440". */
  size?: string
  src?: string
  video?: string
  /** Start frame of the video: painted first, before any script. */
  poster?: string
  /** Phone (under 768px) film and start frame, art-directed. */
  videoPhone?: string
  posterPhone?: string
  /** The still shown under reduced motion (defaults to `poster`). */
  endFrame?: string
  /** Loop (default) or play once and rest on the last frame. */
  loop?: boolean
  /** The video's play/pause button: "overlay" (default) or "none" (only
   *  for a film of 5s or less that plays once). */
  controls?: "overlay" | "none"
  alt?: string
  /** First image on the page: load eagerly at high priority. */
  priority?: boolean
  className?: string
  mediaClassName?: string
}

export function MediaSlot({
  label,
  ratio,
  size,
  src,
  video,
  poster,
  videoPhone,
  posterPhone,
  endFrame,
  loop,
  controls = "overlay",
  alt,
  priority,
  tone,
  shape,
  className,
  mediaClassName,
}: MediaSlotProps) {
  const mediaClass = cn("absolute inset-0 size-full object-cover", mediaClassName)
  return (
    <div
      className={cn(slotVariants({ tone, shape }), className)}
      style={{ aspectRatio: ratio }}
      data-media-slot={src || video ? "filled" : "empty"}
    >
      {video ? (
        <Film
          fill
          src={video}
          srcPhone={videoPhone}
          poster={poster}
          posterPhone={posterPhone}
          endFrame={endFrame}
          loop={loop}
          label={alt ?? label}
          tone={tone === "dark" ? "dark" : "light"}
          controls={controls}
          priority={priority}
          mediaClassName={mediaClassName}
        />
      ) : src ? (
        // eslint-disable-next-line @next/next/no-img-element -- art-directed media, sized by the slot
        <img
          className={mediaClass}
          src={src}
          alt={alt ?? label}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
        />
      ) : (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-6 text-center"
          role="img"
          aria-label={label}
        >
          <svg
            viewBox="0 0 24 24"
            className="size-7 opacity-50"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            aria-hidden
          >
            <rect x="3" y="4.5" width="18" height="15" rx="3" />
            <circle cx="9" cy="10" r="1.6" />
            <path d="m4 17 5-4.5 4 3.5 3-2.5 4 3.5" />
          </svg>
          <p className="max-w-[28ch] font-system text-[13px] leading-[1.35] font-medium text-balance">
            {label}
          </p>
          {size ? (
            <p className="font-system text-fine tabular-nums opacity-70">
              {size}
            </p>
          ) : null}
        </div>
      )}
    </div>
  )
}
