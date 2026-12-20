"use client"

import Link from "next/link"
import { useEffect, useState } from "react"

import { TrackedLink } from "@/components/analytics/tracked-link"
import { MacWallAppIcon } from "@/components/brand/app-icon"
import { actionVariants } from "@/components/product/action"
import { GetMacWall } from "@/components/product/get-macwall"
import { cn } from "@/lib/utils"

import { darkBandUnder } from "./band-under-bar"

/**
 * The floating product bar: once the visitor scrolls past the hero it slides
 * in under the top of the window: the app icon and name, Download and Get
 * Pro one click away (owner, 2026-12-09: Explore removed). It is rendered in the HTML (so links are crawlable)
 * and only its visibility is client state.
 *
 * Over a dark band (`Section tone="dark"` or `"dark-alt"`, which carry
 * `data-tone="dark…"`) the frosted bar turns night, so it never reads as a
 * grey slab over black. The band under the bar is measured from the space
 * the page reserved, so a section that has not drawn yet cannot paint the
 * bar black over the white band below it. The tagline is for laptops only (it crowds the two
 * pills at tablet width). On phones the pills keep their 28-32px look but
 * take 14px labels and an invisible 48px-tall tap area.
 */

/** The bar's middle, from the top of the window (top-2 + 52px / 2). */
const BAR_MIDDLE = 34

/** Phone tap area round a small pill, without changing how it looks. */
const TAP_AREA =
  "relative after:absolute after:-inset-x-1 after:-inset-y-2 after:content-[''] max-md:h-8 max-md:px-3.5 max-md:text-[14px]"
export function ProductNav({
  name = "MacWall",
  /** How far the page scrolls before the bar appears. */
  threshold = 560,
}: {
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
      className={cn(
        // The strip spans the window, but only the pill takes clicks.
        "pointer-events-none fixed inset-x-0 top-2 z-40 px-3 transition-[opacity,translate] duration-300 ease-apple motion-reduce:transition-none sm:top-3",
        shown ? "translate-y-0 opacity-100" : "-translate-y-3 opacity-0"
      )}
    >
      <div
        className={cn(
          "mx-auto flex h-[52px] max-w-wide items-center justify-between gap-3 rounded-[24px] pr-2.5 pl-4 font-system backdrop-blur-2xl backdrop-saturate-[1.8] transition-[background-color,box-shadow] duration-300 ease-apple squircle motion-reduce:transition-none sm:gap-4 sm:pl-5",
          overDark
            ? "bg-night-alt/80 shadow-[0_0_0_1px_rgb(255_255_255/0.1),0_8px_28px_-8px_rgb(0_0_0/0.5)]"
            : "bg-paper/80 shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_8px_28px_-8px_rgb(0_0_0/0.18)]",
          shown && "pointer-events-auto"
        )}
      >
        <Link
          href="/"
          prefetch={false}
          className="flex min-w-0 items-center gap-2.5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
        >
          <MacWallAppIcon size={28} alt="" />
          <span
            className={cn(
              "truncate text-lede leading-[1.24] font-semibold max-[374px]:sr-only transition-colors duration-300 ease-apple motion-reduce:transition-none",
              overDark ? "text-night-ink" : "text-ink-strong"
            )}
          >
            {name}
          </span>
          <span
            className={cn(
              "hidden truncate text-[14px] tracking-[-0.016em] lg:inline",
              overDark ? "text-night-soft" : "text-ink-soft"
            )}
          >
            Live wallpapers for Mac
          </span>
        </Link>
        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          {/* Download as the outline pill, Get Pro filled (owner, 2026-12-09). */}
          <GetMacWall
            location="product_nav"
            sendLabel="Send to Mac"
            variant="secondary"
            size="sm"
            className={cn(
              TAP_AREA,
              overDark
                ? "border-night-ink/40 text-night-ink hover:border-night-ink/70 hover:bg-transparent hover:text-night-ink"
                : "border-ink-strong/25 text-ink-strong hover:border-ink-strong/60 hover:bg-transparent hover:text-ink-strong"
            )}
          >
            Download
          </GetMacWall>
          <TrackedLink
            href="/api/checkout/create-session?offer=permanent"
            eventName="pricing_click"
            metadata={{ location: "product_nav_buy" }}
            external
            className={cn(actionVariants({ variant: "primary", size: "sm" }), TAP_AREA)}
          >
            Get Pro
          </TrackedLink>
        </div>
      </div>
    </nav>
  )
}
