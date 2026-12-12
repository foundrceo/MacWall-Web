import Link from "next/link"
import type { ReactNode } from "react"

import { macwall, mailtoSupport } from "@/lib/macwall-site"
import { cn } from "@/lib/utils"

import { ArrowOut, ArrowRight } from "./contact-icons"

/*
 * Pieces of the /contact bento (owner's pick "A · Channel bento", 2026-12-09). Every fact here is on the live
 * /contact page, in lib/macwall-site.ts, the license docs or the FAQ
 * answers: no invented promises, people or channels.
 */

export const SUPPORT = macwall.supportEmail
export const MAILTO = mailtoSupport
export const REPLY_LINE =
  "We reply within 1 to 2 business days, usually sooner."
export const PAID_WITH_LINE =
  "For license or payment questions, write from the email you paid with so we can find your purchase."

/** What to put in a support email (docs: Troubleshooting, "Still stuck"). */
export const EMAIL_CHECKLIST = [
  "The email you paid with, for license or payment questions",
  "Your license key, if you have it",
  "Your macOS version, Mac model and MacWall version",
  "What you already tried",
]

/** A link that may leave the site: next/link inside, <a> for mailto and https. */
export function SmartLink({
  href,
  className,
  children,
  label,
}: {
  href: string
  className?: string
  children: ReactNode
  label?: string
}) {
  if (href.startsWith("/") || href.startsWith("#")) {
    return (
      <Link
        href={href}
        prefetch={false}
        aria-label={label}
        className={className}
      >
        {children}
      </Link>
    )
  }
  const external = href.startsWith("http")
  return (
    <a
      href={href}
      aria-label={label}
      className={className}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
    </a>
  )
}

export function isExternal(href: string) {
  return href.startsWith("http")
}

/** The /legal bento tile surface: 44px squircle on #f5f5f7, whole tile a link. */
export const bentoTile =
  "group relative isolate flex h-full w-full flex-col rounded-bento bg-paper-alt p-7 font-system text-ink-strong squircle transition-colors duration-300 ease-apple hover:bg-paper-sunk/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action motion-reduce:transition-none md:p-8"

/** Same surface for tiles that hold a form or several links (no hover). */
export const bentoPanel =
  "relative isolate flex h-full w-full flex-col rounded-bento bg-paper-alt p-7 font-system text-ink-strong squircle md:p-8"

export const tileTitle =
  "text-[21px] leading-[1.19] font-semibold tracking-[0.011em] text-balance md:text-[24px] md:leading-[1.1667] md:tracking-[0.009em]"

export const tileTitleLg =
  "text-[28px] leading-[1.143] font-semibold tracking-[0.007em] text-balance md:text-[40px] md:leading-[1.1] md:tracking-[0em]"

export const tileBody =
  "text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-soft"

export const smallText = "text-[14px] leading-[1.43] tracking-[-0.016em]"

/** The arrow line at the foot of a tile; the tile itself is the link. */
export function TileAction({
  href,
  children,
  className,
}: {
  href: string
  children: ReactNode
  className?: string
}) {
  const Arrow = isExternal(href) ? ArrowOut : ArrowRight
  return (
    <span
      aria-hidden
      className={cn(
        "mt-auto flex items-center gap-1.5 pt-8 text-[17px] leading-[1.24] font-semibold tracking-[-0.022em] text-ink-strong",
        className
      )}
    >
      {children}
      <Arrow
        className={cn(
          "size-4 transition-transform duration-300 ease-apple motion-reduce:transition-none",
          isExternal(href)
            ? "group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            : "group-hover:translate-x-1"
        )}
      />
    </span>
  )
}

/** Bullets as on the /legal Terms tile: a small label, 6px dots, no rules. */
export function Bullets({
  label,
  items,
  className,
}: {
  label: string
  items: readonly string[]
  className?: string
}) {
  return (
    <div className={className}>
      <p className={cn(smallText, "font-semibold text-ink-soft")}>{label}</p>
      <ul className="mt-4 grid gap-3.5 text-[17px] leading-[1.24] tracking-[-0.022em] text-ink-strong">
        {items.map((item) => (
          <li key={item} className="flex items-center gap-3">
            <span
              aria-hidden
              className="size-1.5 shrink-0 rounded-full bg-ink-strong/45"
            />
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}
