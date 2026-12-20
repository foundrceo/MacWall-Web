"use client"

import { usePathname } from "next/navigation"
import { useSyncExternalStore, type ReactNode } from "react"

import { ChevronDownIcon } from "@/components/product/icons"

const DESKTOP = "(min-width: 768px)"

/** The landing pages go directly from their closing actions to the directory. */
export function SiteFooterNotes({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  if (pathname === "/" || pathname === "/tiktok") return null

  return (
    <section
      aria-label="Footnotes"
      className="border-b border-line pt-[17px] pb-[11px]"
    >
      {children}
    </section>
  )
}

function subscribe(onChange: () => void) {
  const query = window.matchMedia(DESKTOP)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

/**
 * One footer directory section. From 768px up it's a heading over an open
 * list, like Apple's columns; below that it becomes a collapsed accordion
 * (details/summary). The server renders the open, desktop form, so the links
 * are always in the HTML.
 */
export function SiteFooterSection({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  const desktop = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(DESKTOP).matches,
    () => true
  )

  if (desktop) {
    return (
      <div className="mb-6">
        <h3 className="mb-2 text-fine font-semibold text-ink-strong">
          {title}
        </h3>
        {children}
      </div>
    )
  }

  return (
    <details className="group border-b border-line">
      <summary className="flex cursor-pointer list-none items-center justify-between py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action [&::-webkit-details-marker]:hidden">
        <h3 className="text-fine font-semibold text-ink-strong">{title}</h3>
        <ChevronDownIcon className="size-3 stroke-[1.75] text-ink-soft transition-transform duration-200 ease-apple group-open:rotate-180 motion-reduce:transition-none" />
      </summary>
      <div className="pb-3 pl-3.5">{children}</div>
    </details>
  )
}
