"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useSyncExternalStore, type ReactNode } from "react"

import { ChevronDownIcon } from "@/components/product/icons"
import { cn } from "@/lib/utils"

const DESKTOP = "(min-width: 768px)"

export type FooterLink = { label: string; href: string; external?: boolean }

const linkClass =
  "rounded-sm hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"

export function FooterLinkItem({
  link,
  className,
}: {
  link: FooterLink
  className?: string
}) {
  if (link.external) {
    return (
      <a href={link.href} className={cn(linkClass, className)}>
        {link.label}
      </a>
    )
  }
  return (
    <Link
      href={link.href}
      prefetch={false}
      className={cn(linkClass, className)}
    >
      {link.label}
    </Link>
  )
}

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
 * are always in the HTML. It takes the links as data: written out as elements
 * they would travel in every page's payload with their classes.
 */
export function SiteFooterSection({
  title,
  links,
}: {
  title: string
  links: FooterLink[]
}) {
  const desktop = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(DESKTOP).matches,
    () => true
  )

  const list = (
    <ul>
      {links.map((link) => (
        <li key={link.href + link.label}>
          <FooterLinkItem
            link={link}
            className="inline-block py-1.5 text-ink-soft hover:text-ink-strong md:py-[3px]"
          />
        </li>
      ))}
    </ul>
  )

  if (desktop) {
    return (
      <div className="mb-6">
        <h3 className="mb-2 text-fine font-semibold text-ink-strong">
          {title}
        </h3>
        {list}
      </div>
    )
  }

  return (
    <details className="group border-b border-line">
      <summary className="flex cursor-pointer list-none items-center justify-between py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action [&::-webkit-details-marker]:hidden">
        <h3 className="text-fine font-semibold text-ink-strong">{title}</h3>
        <ChevronDownIcon className="size-3 stroke-[1.75] text-ink-soft transition-transform duration-200 ease-apple group-open:rotate-180 motion-reduce:transition-none" />
      </summary>
      <div className="pb-3 pl-3.5">{list}</div>
    </details>
  )
}
