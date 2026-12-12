import Link from "next/link"

import { ChevronLeftIcon, ChevronRightIcon } from "@/components/product/icons"
import { galleryPageHref, galleryPageNumbers } from "@/lib/seo/gallery-pages"
import { cn } from "@/lib/utils"

/**
 * Plain links to every page of a gallery (`/page/{n}`), the crawlable path
 * past the first page ("Show more" loads pages with script). Same pages,
 * labels and rel prev/next as the legacy GalleryPagination; no viewport
 * prefetch (a pager shows a dozen links nobody follows on most visits).
 *
 * Apple-style: small grey pills, the current page in ink.
 */
const PILL =
  "inline-flex h-9 min-w-9 items-center justify-center gap-1 rounded-full px-3 font-system text-[14px] tracking-[-0.016em] tabular-nums transition-colors duration-200 ease-apple focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action motion-reduce:transition-none"

export function GalleryPagination({
  basePath,
  current,
  totalPages,
  label,
  className,
}: {
  basePath: string
  current: number
  totalPages: number
  /** Names the nav landmark, e.g. "Live wallpaper pages". */
  label: string
  className?: string
}) {
  if (totalPages <= 1) return null
  const numbers = galleryPageNumbers(current, totalPages)
  const idle = cn(PILL, "bg-paper-alt text-ink-strong hover:bg-paper-sunk")

  return (
    <nav
      aria-label={label}
      className={cn("flex flex-col items-center gap-4 font-system", className)}
    >
      <p className="text-[14px] tracking-[-0.016em] text-ink-soft">
        Page {current} of {totalPages}
      </p>
      <ul className="flex flex-wrap justify-center gap-2">
        {current > 1 ? (
          <li>
            <Link
              href={galleryPageHref(basePath, current - 1)}
              prefetch={false}
              rel="prev"
              className={cn(idle, "pr-4 pl-2.5")}
            >
              <ChevronLeftIcon className="size-3.5" />
              Previous
            </Link>
          </li>
        ) : null}
        {numbers.map((n, i) =>
          n === null ? (
            <li
              key={`gap-${i}`}
              aria-hidden
              className="flex h-9 items-center px-1 text-[14px] text-ink-faint"
            >
              …
            </li>
          ) : (
            <li key={n}>
              <Link
                href={galleryPageHref(basePath, n)}
                prefetch={false}
                aria-current={n === current ? "page" : undefined}
                aria-label={n === current ? `Page ${n}, current` : `Page ${n}`}
                className={
                  n === current
                    ? cn(PILL, "bg-ink-strong font-semibold text-white")
                    : idle
                }
              >
                {n}
              </Link>
            </li>
          )
        )}
        {current < totalPages ? (
          <li>
            <Link
              href={galleryPageHref(basePath, current + 1)}
              prefetch={false}
              rel="next"
              className={cn(idle, "pr-2.5 pl-4")}
            >
              Next
              <ChevronRightIcon className="size-3.5" />
            </Link>
          </li>
        ) : null}
      </ul>
    </nav>
  )
}
