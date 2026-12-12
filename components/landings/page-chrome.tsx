import Link from "next/link"

import { ChevronRightIcon } from "@/components/product/icons"
import { Container } from "@/components/product/layout"
import { macwall } from "@/lib/macwall-site"
import { cn } from "@/lib/utils"

/**
 * Small pieces every landing page shares: the visible breadcrumb trail
 * (the legacy pages showed one above the h1) and the "Last checked" line.
 */

export type Crumb = { label: string; href: string }

/**
 * A 12px trail on the 1260 column, above the PageHeader. The last crumb is
 * the current page (not a link).
 */
export function Breadcrumbs({
  items,
  tone = "light",
  className,
}: {
  items: readonly Crumb[]
  /** "dark" over a night band (put it on that band's background). */
  tone?: "light" | "dark"
  className?: string
}) {
  if (items.length === 0) return null
  const dark = tone === "dark"
  return (
    <Container width="wide" className={cn("pt-5 font-system md:pt-6", className)}>
      <nav aria-label="Breadcrumb">
        <ol
          className={cn(
            "flex flex-wrap items-center gap-x-1.5 gap-y-1 text-fine",
            dark ? "text-night-soft" : "text-ink-soft"
          )}
        >
          {items.map((crumb, index) => {
            const current = index === items.length - 1
            return (
              <li key={crumb.href} className="flex items-center gap-1.5">
                {index > 0 ? (
                  <ChevronRightIcon
                    className={cn(
                      "size-2.5",
                      dark ? "text-night-faint" : "text-ink-faint"
                    )}
                  />
                ) : null}
                {current ? (
                  <span
                    aria-current="page"
                    className={dark ? "text-night-ink" : "text-ink-strong"}
                  >
                    {crumb.label}
                  </span>
                ) : (
                  <Link
                    href={crumb.href}
                    prefetch={false}
                    className={cn(
                      "rounded-sm hover:underline focus-visible:outline-2 focus-visible:outline-offset-2",
                      dark
                        ? "hover:text-night-ink focus-visible:outline-link-night"
                        : "hover:text-ink-strong focus-visible:outline-action"
                    )}
                  >
                    {crumb.label}
                  </Link>
                )}
              </li>
            )
          })}
        </ol>
      </nav>
    </Container>
  )
}

/** "November 6, 2026", the date style the legacy pages showed. */
export function checkedDateLabel(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  })
}

/** "Last checked November 6, 2026 by the MacWall team". */
export function CheckedMeta({ iso }: { iso: string }) {
  return (
    <>
      Last checked <time dateTime={iso}>{checkedDateLabel(iso)}</time> by the{" "}
      {macwall.name} team
    </>
  )
}

/** PageHeader top padding when Breadcrumbs sit above it. */
export const headerAfterCrumbs = "pt-8 md:pt-12 lg:pt-14"
