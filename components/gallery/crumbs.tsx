import Link from "next/link"
import { Fragment } from "react"

import { ChevronRightIcon } from "@/components/product/icons"
import { Container } from "@/components/product/layout"

export type Crumb = { href: string; label: string }

/**
 * Apple's breadcrumb row at the foot of a page ("Wallpapers › Collections ›
 * Gojo"): 12px links on the 1260 column, separated by small chevrons, the
 * last crumb is the current page. Same trail (and the same links) the legacy
 * catalog pages showed above their H1; the BreadcrumbList JSON-LD is
 * unchanged and emitted by each page. Named "Catalog breadcrumb" so it
 * doesn't share a landmark name with the site footer's own "Breadcrumb".
 */
export function Crumbs({ crumbs }: { crumbs: readonly Crumb[] }) {
  if (crumbs.length === 0) return null
  return (
    <div className="border-t border-line-soft bg-paper">
      <Container width="wide">
        <nav aria-label="Catalog breadcrumb" className="py-4 font-system">
          <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[12px] leading-[1.34] tracking-[-0.01em]">
            {crumbs.map((crumb, index) => {
              const last = index === crumbs.length - 1
              return (
                <Fragment key={crumb.href}>
                  <li className="min-w-0">
                    {last ? (
                      <span aria-current="page" className="text-ink-soft">
                        {crumb.label}
                      </span>
                    ) : (
                      <Link
                        href={crumb.href}
                        prefetch={false}
                        className="rounded-sm text-ink-strong/80 hover:text-ink-strong hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
                      >
                        {crumb.label}
                      </Link>
                    )}
                  </li>
                  {last ? null : (
                    <li aria-hidden className="text-ink-faint">
                      <ChevronRightIcon className="size-2.5" />
                    </li>
                  )}
                </Fragment>
              )
            })}
          </ol>
        </nav>
      </Container>
    </div>
  )
}
