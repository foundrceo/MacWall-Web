import type { ReactNode } from "react"

import { Action } from "@/components/product/action"
import type { PublicWallpaper } from "@/lib/public-catalog/types"
import { cn } from "@/lib/utils"

import { WALLPAPER_GRID_SIZES, WallpaperCard } from "./wallpaper-card"

/**
 * A responsive grid of WallpaperCards: 1 column on phones, 2 from 640px,
 * 3 from 1024px, 4 from 1280px (or at most 3 with columns={3}). It has no
 * width of its own: put it in <Container width="wide"> for the 1260 column.
 * An empty list renders a calm empty state instead of nothing, so pages
 * still read well when the catalog can't be reached.
 *
 * Props:
 *   wallpapers     PublicWallpaper[]
 *   label          accessible name for the list (e.g. "Nature wallpapers")
 *   columns        4 (default) | 3
 *   priorityCount  how many leading cards load eagerly (default 0; use 4 for
 *                  a grid at the top of the page)
 *   badgesFor      (wallpaper) => extra badges, e.g. ["Sound"]
 *   headingAs      card name element, "h3" (default) | "h2" | "p"
 *   empty          replaces the default empty state
 *   className      extra classes on the <ul>
 */
export function WallpaperGrid({
  wallpapers,
  label,
  columns = 4,
  priorityCount = 0,
  badgesFor,
  headingAs,
  empty,
  className,
}: {
  wallpapers: readonly PublicWallpaper[]
  label?: string
  columns?: 3 | 4
  priorityCount?: number
  badgesFor?: (wallpaper: PublicWallpaper) => readonly string[]
  headingAs?: "h2" | "h3" | "p"
  empty?: ReactNode
  className?: string
}) {
  if (wallpapers.length === 0) {
    return (
      empty ?? (
        <div className="rounded-tile bg-paper-alt px-6 py-16 text-center font-system squircle on-dark:bg-night-tile">
          <p className="text-[21px] leading-[1.19] font-semibold tracking-[0.011em] text-ink-strong on-dark:text-night-ink">
            No wallpapers to show here right now.
          </p>
          <p className="mt-3 text-[17px] tracking-[-0.022em] text-ink-soft on-dark:text-night-soft">
            <Action href="/wallpapers" variant="link" chevron className="on-dark:text-link-night">
              Browse all wallpapers
            </Action>
          </p>
        </div>
      )
    )
  }

  const sizes =
    columns === 3
      ? "(max-width: 639px) 88vw, (max-width: 1023px) 44vw, 410px"
      : WALLPAPER_GRID_SIZES

  return (
    <ul
      aria-label={label}
      className={cn(
        "grid grid-cols-1 gap-x-5 gap-y-9 sm:grid-cols-2 md:gap-y-10 lg:grid-cols-3 lg:gap-x-6 lg:gap-y-12",
        columns === 4 && "xl:grid-cols-4",
        className
      )}
    >
      {wallpapers.map((wallpaper, index) => (
        <li key={wallpaper.id} className="min-w-0">
          <WallpaperCard
            wallpaper={wallpaper}
            priority={index < priorityCount}
            leading={index === 0}
            sizes={sizes}
            badges={badgesFor?.(wallpaper)}
            headingAs={headingAs}
          />
        </li>
      ))}
    </ul>
  )
}
