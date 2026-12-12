import Image from "next/image"
import Link from "next/link"
import type { ReactNode } from "react"

import { macwall, macwallAppIconPath } from "@/lib/macwall-site"

/**
 * The frame for the root 404 and error pages. They render under the root
 * layout only (outside app/(product)), so they bring a slim bar of their
 * own rather than the full global nav and footer: the root not-found element
 * rides along in every page's RSC payload, so it stays small.
 *
 * No hooks, so the client error boundary can use it too.
 */
export function StatusPage({
  eyebrow,
  title,
  intro,
  actions,
  children,
}: Readonly<{
  eyebrow?: string
  title: string
  intro: ReactNode
  actions: ReactNode
  children?: ReactNode
}>) {
  return (
    <div className="flex min-h-svh flex-col bg-paper font-system text-ink-strong">
      <header className="border-b border-line-soft bg-paper-alt">
        <div className="mx-auto flex h-11 w-[87.5%] max-w-page items-center">
          <Link
            href="/"
            prefetch={false}
            className="-mx-1.5 inline-flex items-center gap-2 rounded-md px-1.5 py-1 text-[14px] font-semibold tracking-[-0.016em] text-ink-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
          >
            <Image
              src={macwallAppIconPath}
              alt=""
              width={20}
              height={20}
              className="size-5 rounded-[22.37%]"
            />
            {macwall.name}
          </Link>
        </div>
      </header>

      <main id="main-content" className="flex flex-1 flex-col">
        <section
          aria-labelledby="status-title"
          className="mx-auto w-[87.5%] max-w-copy pt-20 pb-14 text-center md:pt-28 md:pb-20"
        >
          {eyebrow ? (
            <p className="text-eyebrow text-ink-faint">{eyebrow}</p>
          ) : null}
          <h1
            id="status-title"
            className="mt-2 text-[32px] leading-[1.125] font-semibold tracking-[0.004em] text-balance md:text-headline"
          >
            {title}
          </h1>
          <p className="mx-auto mt-4 max-w-[34rem] text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-soft md:text-intro md:font-normal">
            {intro}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-4">
            {actions}
          </div>
        </section>
        {children}
      </main>
    </div>
  )
}

/** One column of plain links under a status page, Apple-footer style. */
export function StatusLinkGroup({
  title,
  links,
}: Readonly<{
  title: string
  links: readonly { href: string; label: string }[]
}>) {
  return (
    <nav aria-label={title}>
      <h2 className="text-[12px] leading-[1.34] font-semibold tracking-[-0.01em] text-ink-strong">
        {title}
      </h2>
      <ul className="mt-3 space-y-2.5">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              prefetch={false}
              className="rounded-sm text-[14px] leading-[1.43] tracking-[-0.016em] text-ink-soft transition-colors duration-200 ease-apple hover:text-ink-strong hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action motion-reduce:transition-none"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
