"use client"

import Link from "next/link"
import { useEffect, useState } from "react"

import { AppleLogo } from "@/components/brand/apple-logo"
import { MacWallAppIcon } from "@/components/brand/app-icon"
import { GetLicenseButton } from "@/components/product/get-license.client"
import { GetMacWall } from "@/components/product/get-macwall"
import { cn } from "@/lib/utils"

import { darkBandUnder } from "./band-under-bar"
import { NavBadge } from "./nav-badge"
import { OPEN_MENU_EVENT } from "./open-menu-event"

/**
 * The floating bar: once the visitor scrolls past the hero it slides in under
 * the top of the window and stands in for the global nav: the same links in
 * the same order (nav-items.ts), then Get License and Download, Download last
 * and lead as in the global nav (owner, 2026-12-31). No flyouts here; each
 * link goes to its section's page. It is rendered in the HTML (so links are
 * crawlable) and only its visibility is client state.
 *
 * Narrower windows drop the least needed first: the name and the badge under
 * 1024px, then the links and Get License under 768px, where the menu button
 * opens the global nav's own sheet.
 *
 * Over a dark band (`Section tone="dark"` or `"dark-alt"`, which carry
 * `data-tone="dark…"`) the frosted bar turns night, so it never reads as a
 * grey slab over black. The band under the bar is measured from the space
 * the page reserved, so a section that has not drawn yet cannot paint the
 * bar black over the white band below it.
 */

/** The bar's middle, from the top of the window (top-2 + 52px / 2). */
const BAR_MIDDLE = 34

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"

/** Taller tap area round a 32px pill, without changing how it looks. */
const pill =
  "relative h-8 px-3.5 text-[13px] after:absolute after:inset-x-0 after:-inset-y-1.5"

export type ProductNavLink = {
  id: string
  label: string
  href: string
  badge?: string
}

export function ProductNavBar({
  links,
  name = "MacWall",
  /** How far the page scrolls before the bar appears. */
  threshold = 560,
}: {
  links: ProductNavLink[]
  name?: string
  threshold?: number
}) {
  const [shown, setShown] = useState(false)
  const [overDark, setOverDark] = useState(false)

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      setShown(window.scrollY > threshold)
      setOverDark(darkBandUnder(BAR_MIDDLE))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll, { passive: true })
    // A skipped band can grow to its real height after the scroll that
    // brought it near, with no further scroll event. Recheck when that happens.
    const sizes = new ResizeObserver(onScroll)
    sizes.observe(document.body)
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
      sizes.disconnect()
      if (frame) cancelAnimationFrame(frame)
    }
  }, [threshold])

  return (
    <nav
      aria-label={`${name} product`}
      inert={!shown}
      data-tone={overDark ? "dark" : undefined}
      className={cn(
        // The strip spans the window, but only the pill takes clicks.
        "pointer-events-none fixed inset-x-0 top-2 z-40 px-3 transition-[opacity,translate] duration-300 ease-apple motion-reduce:transition-none sm:top-3",
        shown ? "translate-y-0 opacity-100" : "-translate-y-3 opacity-0"
      )}
    >
      <div
        className={cn(
          "mx-auto flex h-[52px] max-w-wide items-center gap-3 rounded-[24px] bg-paper/80 pr-2.5 pl-3.5 font-system shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_8px_28px_-8px_rgb(0_0_0/0.18)] backdrop-blur-2xl backdrop-saturate-[1.8] transition-[background-color,box-shadow] duration-300 ease-apple squircle motion-reduce:transition-none on-dark:bg-night-alt/80 on-dark:shadow-[0_0_0_1px_rgb(255_255_255/0.1),0_8px_28px_-8px_rgb(0_0_0/0.5)]",
          shown && "pointer-events-auto"
        )}
      >
        {/* Equal sides, so the links sit in the true middle. */}
        <div className="flex min-w-0 flex-1">
          <Link
            href="/"
            prefetch={false}
            aria-label={`${name} home`}
            className={cn("flex min-w-0 items-center gap-2.5 rounded-sm", focusRing)}
          >
            <MacWallAppIcon size={28} alt="" />
            <span className="truncate text-lede leading-[1.24] font-semibold text-ink-strong transition-colors duration-300 ease-apple motion-reduce:transition-none md:max-lg:hidden on-dark:text-night-ink">
              {name}
            </span>
          </Link>
        </div>

        <ul className="hidden items-center md:flex lg:gap-3">
          {links.map((link) => (
            <li key={link.id}>
              <Link
                href={link.href}
                prefetch={false}
                className={cn(
                  "flex h-11 items-center gap-1.5 rounded-sm px-2 text-[13px] leading-none tracking-[-0.01em] whitespace-nowrap text-ink-strong/80 transition-colors duration-200 hover:text-ink-strong on-dark:text-night-ink/80 on-dark:hover:text-night-ink",
                  focusRing
                )}
              >
                {link.label}
                {link.badge ? (
                  <NavBadge className="max-lg:hidden">{link.badge}</NavBadge>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex shrink-0 items-center justify-end gap-2 md:flex-1">
          <GetLicenseButton
            location="product_nav_license"
            checkoutLocation="product_nav_buy"
            variant="quiet"
            size="sm"
            // Lighter than the hero's: this one sits on the bar, not on black.
            className={cn(
              pill,
              "max-md:hidden on-dark:bg-white/[0.12] on-dark:hover:bg-white/[0.18]"
            )}
          />
          <GetMacWall
            location="product_nav"
            sendLabel="Send to Mac"
            variant="solid"
            size="sm"
            className={pill}
          >
            <AppleLogo className="h-3.5 shrink-0 -translate-y-px" />
            Download
          </GetMacWall>
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => window.dispatchEvent(new Event(OPEN_MENU_EVENT))}
            className={cn(
              "-mr-1 flex size-11 items-center justify-center rounded-full text-ink-strong/80 hover:text-ink-strong md:hidden on-dark:text-night-ink/80 on-dark:hover:text-night-ink",
              focusRing
            )}
          >
            <span aria-hidden className="flex w-[17px] flex-col gap-1.5">
              <span className="h-[1.5px] rounded-full bg-current" />
              <span className="h-[1.5px] rounded-full bg-current" />
            </span>
            <span className="sr-only">Menu</span>
          </button>
        </div>
      </div>
    </nav>
  )
}
