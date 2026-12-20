import type { ReactNode } from "react"

import { CatalogImage } from "@/components/catalog/catalog-image"
import { ChevronRightIcon } from "@/components/product/icons"
import { Tile } from "@/components/product/tile"
import { evenColumns } from "@/lib/even-columns"
import type { PublicWallpaper } from "@/lib/public-catalog/types"
import { cn } from "@/lib/utils"

export type CoverTileItem = {
  href: string
  title: string
  caption?: ReactNode
  cover: PublicWallpaper | null
  /** Alt text for the cover poster. */
  coverAlt?: string
}

/**
 * A grid of Apple tiles that each open a catalog page (a collection, a
 * display page): a 16:9 poster from the catalog across the top, then the
 * name and a grey caption. Without a cover (the catalog couldn't be read)
 * the poster area stays a calm grey field, so the grid keeps its rhythm.
 *
 * Columns: 1, 2 from 640px, 3 from 1024px, 4 from 1280px (3 when that
 * leaves no card alone on the last row). Put it in a
 * <Container width="wide">.
 */
export function CoverTiles({
  items,
  label,
  tone = "alt",
  headingAs: Heading = "h3",
  priorityCount = 0,
}: {
  items: readonly CoverTileItem[]
  label?: string
  /** Tile tone: "alt" on white bands, "paper" on grey bands. */
  tone?: "alt" | "paper"
  headingAs?: "h2" | "h3" | "p"
  priorityCount?: number
}) {
  const four = evenColumns(items.length) === 4
  return (
    <ul
      aria-label={label}
      className={cn(
        "grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-5 lg:grid-cols-3",
        four && "xl:grid-cols-4"
      )}
    >
      {items.map((item, index) => (
        <li key={item.href} className="min-w-0">
          <Tile href={item.href} tone={tone} padding="none" className="h-full">
            <div className="relative aspect-video w-full overflow-hidden bg-paper-sunk">
              {item.cover ? (
                <CatalogImage
                  src={item.cover.thumbUrl}
                  alt={item.coverAlt ?? ""}
                  fill
                  priority={index < priorityCount}
                  sizes={`(max-width: 639px) 88vw, (max-width: 1023px) 44vw, (max-width: 1439px) 29vw, ${four ? 300 : 410}px`}
                  className="object-cover transition-transform duration-500 ease-apple motion-safe:group-hover:scale-[1.03]"
                />
              ) : null}
              {/* A white picture keeps its edge on the light tile. */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-line-soft"
              />
            </div>
            <div className="flex flex-1 items-end justify-between gap-3 px-5 pt-4 pb-5 md:px-6">
              <div className="min-w-0">
                <Heading className="text-[19px] leading-[1.21] font-semibold tracking-[0.012em] text-pretty">
                  {item.title}
                </Heading>
                {item.caption ? (
                  <p className="mt-1 text-[14px] leading-[1.29] tracking-[-0.016em] text-ink-soft">
                    {item.caption}
                  </p>
                ) : null}
              </div>
              <ChevronRightIcon className="mb-0.5 size-4 shrink-0 text-ink-faint transition-colors duration-200 group-hover:text-link" />
            </div>
          </Tile>
        </li>
      ))}
    </ul>
  )
}
