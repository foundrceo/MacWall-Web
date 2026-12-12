import Link from "next/link"

import { ChevronRightIcon } from "@/components/product/icons"
import { cn } from "@/lib/utils"

export type Crumb = { label: string; href: string }

/**
 * The visible breadcrumb trail above an article (the BreadcrumbList in the
 * page's JSON-LD is built separately by lib/seo). The last crumb is shown
 * as text, not a link.
 */
export function Breadcrumbs({
  items,
  className,
}: {
  items: readonly Crumb[]
  className?: string
}) {
  if (items.length === 0) return null

  return (
    <nav aria-label="Breadcrumb" className={cn("font-system", className)}>
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[12px] leading-[1.34] tracking-[-0.01em] text-ink-soft">
        {items.map((crumb, index) => {
          const last = index === items.length - 1
          return (
            <li key={crumb.href} className="flex min-w-0 items-center gap-1.5">
              {index > 0 ? (
                <ChevronRightIcon className="size-2 shrink-0 text-ink-faint" />
              ) : null}
              {last ? (
                <span className="truncate text-ink-strong">
                  {crumb.label}
                </span>
              ) : (
                <Link
                  href={crumb.href}
                  prefetch={false}
                  className="rounded-sm text-ink-soft transition-colors duration-200 ease-apple hover:text-ink-strong hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action motion-reduce:transition-none"
                >
                  {crumb.label}
                </Link>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
