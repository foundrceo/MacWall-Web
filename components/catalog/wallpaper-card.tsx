import Link from "next/link"

import { parseResolution } from "@/lib/public-catalog/format"
import type { PublicWallpaper } from "@/lib/public-catalog/types"
import { wallpaperDetailPath } from "@/lib/public-catalog/urls"
import { wallpaperImageAlt } from "@/lib/public-catalog/wallpaper-alt"
import { cn } from "@/lib/utils"

import { CatalogImage } from "./catalog-image"
import { WallpaperCardVideo } from "./wallpaper-card-video.client"

/**
 * A catalog wallpaper in Apple's style: a 16:9 poster in a 20px squircle
 * with a hairline edge (a hair over size, which also hides stray edge lines
 * some thumbs were cut with),
 * the name (17px 600) and category (14px, muted) under it, and optional
 * small badges. The whole card links to the wallpaper's page
 * (wallpaperDetailPath). Server component; the hover preview is a small
 * island (wallpaper-card-video.client.tsx): mouse hover only, motion-safe,
 * lazy, the preview file never the master.
 *
 * The root carries id `wallpaper-card-<id>` and `data-wallpaper-id`, which
 * the gallery's return-to-card scroll (lib/public-catalog/gallery-return-state)
 * looks for.
 *
 * Props:
 *   wallpaper   PublicWallpaper (lib/public-catalog/types)
 *   priority    first row above the fold: eager, high-priority poster
 *   sizes       <img sizes>, default matches WallpaperGrid's 1/2/3/4 columns
 *   badges      extra badges, e.g. ["Sound"] (the catalog has no sound flag;
 *               pass it when you know)
 *   auto4k      add a "4K" badge when the resolution is 3840 wide or more
 *               (default true)
 *   preview     hover video preview (default true)
 *   headingAs   element for the name: "h3" (default) | "h2" | "p"
 *   className   extra classes on the root
 */

/** Card labels that differ from the catalog name; the chips and crumbs say "More". */
const CATEGORY_LABELS: Readonly<Record<string, string>> = {
  Others: "More",
}

export const WALLPAPER_GRID_SIZES =
  "(max-width: 639px) 88vw, (max-width: 1023px) 44vw, (max-width: 1279px) 29vw, 300px"

export function is4kWallpaper(resolution: string): boolean {
  const dims = parseResolution(resolution)
  return dims ? Math.max(dims.width, dims.height) >= 3840 : false
}

export function WallpaperCard({
  wallpaper,
  priority = false,
  leading = priority,
  sizes = WALLPAPER_GRID_SIZES,
  badges = [],
  auto4k = true,
  preview = true,
  headingAs: Name = "h3",
  className,
}: {
  wallpaper: PublicWallpaper
  priority?: boolean
  /** The one card that should win the bandwidth race (high fetch priority).
   * Other priority cards still load eagerly, at normal priority: on a phone
   * only the first is on screen, and four "high" images slow it down. */
  leading?: boolean
  sizes?: string
  badges?: readonly string[]
  auto4k?: boolean
  preview?: boolean
  headingAs?: "h2" | "h3" | "p"
  className?: string
}) {
  const allBadges = [
    ...(auto4k && is4kWallpaper(wallpaper.resolution) ? ["4K"] : []),
    ...badges.filter((badge) => !(auto4k && badge === "4K")),
  ]
  const category = CATEGORY_LABELS[wallpaper.category] ?? wallpaper.category

  return (
    <div
      id={`wallpaper-card-${wallpaper.id}`}
      data-wallpaper-id={wallpaper.id}
      className={cn("min-w-0 font-system", className)}
    >
      <Link
        href={wallpaperDetailPath(wallpaper)}
        // A grid shows 24+ cards: viewport prefetch would fetch every detail
        // page's payload. Navigate on click instead.
        prefetch={false}
        className="group block rounded-media focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-action on-dark:focus-visible:outline-link-night"
      >
        <div className="relative isolate aspect-video w-full overflow-hidden rounded-media bg-paper-sunk squircle on-dark:bg-night-tile">
          <CatalogImage
            src={wallpaper.thumbUrl}
            alt={wallpaperImageAlt(wallpaper)}
            fill
            sizes={sizes}
            priority={priority}
            fetchPriority={priority ? (leading ? "high" : "auto") : undefined}
            draggable={false}
            className="scale-[1.02] object-cover transition-transform duration-500 ease-apple [-webkit-user-drag:none] motion-safe:group-hover:scale-[1.04]"
          />
          {preview && wallpaper.videoUrl ? (
            <WallpaperCardVideo
              wallpaperId={wallpaper.id}
              videoUrl={wallpaper.videoUrl}
            />
          ) : null}
          {/* Near-white wallpapers keep their edge on the white page. */}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-line-soft ring-inset squircle on-dark:hidden"
          />
        </div>
        <Name className="mt-3 truncate text-[17px] leading-[1.24] font-semibold tracking-[-0.022em] text-ink-strong transition-colors duration-200 group-hover:text-link on-dark:text-night-ink on-dark:group-hover:text-link-night">
          {wallpaper.name}
        </Name>
      </Link>
      <div className="mt-0.5 flex min-w-0 items-center gap-2">
        <p className="truncate text-[14px] leading-[1.43] tracking-[-0.016em] text-ink-soft on-dark:text-night-soft">
          {category}
        </p>
        {allBadges.length > 0 ? (
          <ul className="flex shrink-0 gap-1" aria-label="Features">
            {allBadges.map((badge) => (
              <li
                key={badge}
                className="inline-flex h-[18px] items-center rounded-[5px] border border-line px-1.5 text-[10px] leading-none font-semibold tracking-[0.02em] text-ink-soft uppercase on-dark:border-night-line on-dark:text-night-soft"
              >
                {badge}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  )
}
