"use client"

import Link from "next/link"
import { useEffect, useId, useRef, useState, type ReactNode } from "react"

import { cn } from "@/lib/utils"

import { ChevronDownIcon } from "./icons"

/**
 * Apple's local nav for one section of the site ("Wallpapers", "Help",
 * "Pricing"): a 52px bar, grey (`paper-alt`, as the home ribbon) at rest and
 * frosted white once stuck, that sticks to the top of the window
 * once the global nav scrolls away, with the section title on the left and
 * its pages on the right (12px), plus an optional primary pill. A hairline
 * appears under it once it is stuck, and over a dark band (the closing CTA)
 * it turns night, as the home product bar does. Under 768px the links fold behind a
 * chevron next to the title and drop down as a list.
 *
 * Every link is in the server HTML (only the open state is client state).
 * Render it as the first child of the page (directly in <main>, above the
 * PageHeader), so it can stick for the whole page.
 *
 * Props:
 *   title      section name, e.g. "Wallpapers"
 *   titleHref  where the title links (the section's overview)
 *   links      { label, href }[], in order
 *   current    href of the page being shown: that link gets
 *              aria-current="page", full ink and semibold
 *   action     optional pill, e.g. <DownloadAction location="…" size="sm">
 *              or <GetMacWall location="…" size="sm">
 *   tone       "light" (default) | "dark"
 *   label      nav landmark name (default `${title} pages`)
 */
export type LocalNavLink = { label: string; href: string }

/** The bar's middle once stuck, from the top of the window (52px / 2). */
const BAR_MIDDLE = 26

export function LocalNav({
  title,
  titleHref,
  links,
  current,
  action,
  tone = "light",
  label,
}: {
  title: string
  titleHref: string
  links: readonly LocalNavLink[]
  current?: string
  action?: ReactNode
  tone?: "light" | "dark"
  label?: string
}) {
  const [open, setOpen] = useState(false)
  const [stuck, setStuck] = useState(false)
  const sentinel = useRef<HTMLDivElement>(null)
  const nav = useRef<HTMLElement>(null)
  const listId = useId()
  const [overDark, setOverDark] = useState(false)
  const dark = tone === "dark" || (stuck && overDark && !open)

  // Stuck = the spot the bar started from has scrolled above the window.
  useEffect(() => {
    const el = sentinel.current
    if (!el) return
    const observer = new IntersectionObserver(([entry]) => {
      setStuck(!entry.isIntersecting && entry.boundingClientRect.top < 0)
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // Over a dark band a frosted white bar reads as grey, so it goes night.
  useEffect(() => {
    if (!stuck) return
    let frame = 0
    const update = () => {
      frame = 0
      const bands = document.querySelectorAll<HTMLElement>(
        'section[data-tone^="dark"]'
      )
      setOverDark(
        Array.from(bands).some((band) => {
          const { top, bottom } = band.getBoundingClientRect()
          return top <= BAR_MIDDLE && bottom >= BAR_MIDDLE
        })
      )
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll, { passive: true })
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [stuck])

  // Esc closes the menu; so does growing past the phone layout.
  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false)
        nav.current?.querySelector<HTMLButtonElement>("[aria-controls]")?.focus()
      }
    }
    const wide = window.matchMedia("(min-width: 768px)")
    const onWide = () => wide.matches && setOpen(false)
    window.addEventListener("keydown", onKey)
    wide.addEventListener("change", onWide)
    return () => {
      window.removeEventListener("keydown", onKey)
      wide.removeEventListener("change", onWide)
    }
  }, [open])

  const focusRing = dark
    ? "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link-night"
    : "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"

  return (
    <>
      <div ref={sentinel} aria-hidden className="h-px -mb-px" />
      <nav
        ref={nav}
        aria-label={label ?? `${title} pages`}
        data-tone={dark ? "dark" : undefined}
        className={cn(
          "sticky top-0 z-30 w-full font-system backdrop-blur-xl backdrop-saturate-[1.8] transition-[background-color,box-shadow] duration-300 ease-apple motion-reduce:transition-none",
          // Light: the home ribbon's grey while it rests under the global
          // nav, frosted white once it sticks (owner, 2026-12-09).
          dark
            ? "bg-night-alt/80 text-night-ink"
            : cn("text-ink-strong", stuck ? "bg-paper/80" : "bg-paper-alt"),
          open && (dark ? "bg-night-alt" : "bg-paper"),
          stuck || open
            ? dark
              ? "shadow-[inset_0_-1px_0_rgb(255_255_255/0.16)]"
              : "shadow-[inset_0_-1px_0_rgb(0_0_0/0.16)]"
            : null
        )}
      >
        <div className="relative mx-auto flex h-[52px] w-full max-w-[calc(980px+44px)] items-center justify-between gap-4 px-4 sm:px-[22px]">
          <div className="flex min-w-0 items-center gap-1">
            <Link
              href={titleHref}
              prefetch={false}
              aria-current={current === titleHref ? "page" : undefined}
              className={cn(
                "min-w-0 truncate rounded-sm text-[19px] leading-[1.21] font-semibold tracking-[0.012em] md:text-eyebrow",
                focusRing
              )}
            >
              {title}
            </Link>
            <button
              type="button"
              aria-expanded={open}
              aria-controls={listId}
              aria-label={open ? `Hide ${title} pages` : `Show ${title} pages`}
              onClick={() => setOpen((value) => !value)}
              className={cn(
                "flex size-8 shrink-0 items-center justify-center rounded-full md:hidden",
                dark ? "text-night-soft" : "text-ink-soft",
                focusRing
              )}
            >
              <ChevronDownIcon
                className={cn(
                  "size-4 transition-transform duration-300 ease-apple motion-reduce:transition-none",
                  open && "rotate-180"
                )}
              />
            </button>
          </div>

          <div className="flex shrink-0 items-center gap-6">
            <ul
              id={listId}
              className={cn(
                "md:flex md:items-center md:gap-6",
                open
                  ? cn(
                      "max-md:absolute max-md:inset-x-0 max-md:top-full max-md:flex max-md:flex-col max-md:px-[6.25%] max-md:pt-2 max-md:pb-6",
                      dark
                        ? "max-md:bg-night-alt max-md:shadow-[inset_0_-1px_0_rgb(255_255_255/0.16)]"
                        : "max-md:bg-paper max-md:shadow-[inset_0_-1px_0_rgb(0_0_0/0.16)]"
                    )
                  : "max-md:hidden"
              )}
            >
              {links.map((link) => {
                const isCurrent = current === link.href
                return (
                  <li
                    key={link.href}
                    className={cn(
                      "max-md:border-b max-md:last:border-b-0",
                      dark ? "max-md:border-night-line" : "max-md:border-line"
                    )}
                  >
                    <Link
                      href={link.href}
                      prefetch={false}
                      aria-current={isCurrent ? "page" : undefined}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "block rounded-sm py-3 text-[17px] leading-[1.24] tracking-[-0.022em] transition-colors duration-200 ease-apple md:py-0 md:text-nav motion-reduce:transition-none",
                        isCurrent
                          ? cn(
                              "font-semibold",
                              dark ? "text-night-ink" : "text-ink-strong"
                            )
                          : dark
                            ? "text-night-ink/80 hover:text-link-night"
                            : "text-ink-strong/80 hover:text-link",
                        focusRing
                      )}
                    >
                      {link.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
            {action ? <div className="shrink-0">{action}</div> : null}
          </div>
        </div>
      </nav>
      {open ? (
        <div
          aria-hidden
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-20 bg-black/25 md:hidden"
        />
      ) : null}
    </>
  )
}
