import Link from "next/link"
import { Fragment } from "react"

import { ChevronRightIcon } from "@/components/product/icons"
import { cn } from "@/lib/utils"

/**
 * Apple's breadcrumb row, placed directly above the site footer on the same
 * grey band:
 * 12px links split by small chevrons, the current page last and unlinked.
 * Matches the BreadcrumbList in the page's JSON-LD.
 */
export function Breadcrumbs({
  items,
  className,
}: {
  items: readonly { label: string; href?: string }[]
  className?: string
}) {
  return (
    <div className={cn("bg-paper-alt", className)}>
      {/* The footer's own column, so the row lines up with it. */}
      <div className="mx-auto box-content max-w-page px-4 sm:px-[22px]">
        <nav aria-label="Breadcrumb" className="border-b border-line py-4 font-system">
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] leading-[1.34] tracking-[-0.01em] text-ink-soft">
            {items.map((item, index) => (
              <Fragment key={`${index}-${item.label}`}>
                {index > 0 ? (
                  <li aria-hidden className="flex items-center">
                    <ChevronRightIcon className="size-2.5 text-ink-faint" />
                  </li>
                ) : null}
                <li className="min-w-0">
                  {item.href ? (
                    <Link
                      href={item.href}
                      prefetch={false}
                      className="rounded-sm hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <span
                      aria-current="page"
                      className="block max-w-[16rem] truncate text-ink-strong sm:max-w-xs"
                    >
                      {item.label}
                    </span>
                  )}
                </li>
              </Fragment>
            ))}
          </ol>
        </nav>
      </div>
    </div>
  )
}
