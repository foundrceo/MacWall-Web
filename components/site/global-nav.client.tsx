"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react"

import { ChevronDownIcon } from "@/components/product/icons"
import { DownloadAction } from "@/components/product/tracked-action"
import { actionVariants } from "@/components/product/action"
import { TrackedLink } from "@/components/analytics/tracked-link"
import { cn } from "@/lib/utils"

import { GlobalNavSheet } from "./global-nav-sheet.client"

export type GlobalNavLink = { label: string; href: string; external?: boolean }
export type GlobalNavGroup = { title: string; links: GlobalNavLink[] }
export type GlobalNavItem = {
  id: string
  label: string
  href: string
  /** Flyout columns. The first one is the "Explore" column with big links. */
  groups?: GlobalNavGroup[]
}

/** Hover intent: a pointer crossing the bar shouldn't flash a panel open. */
const OPEN_DELAY_MS = 140
const CLOSE_DELAY_MS = 200

const isMouse = (event: ReactPointerEvent<HTMLElement>) =>
  event.pointerType === "mouse"

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"

/**
 * Pages whose first band is dark: the nav takes the night colours there
 * (`data-tone="dark"`, the same `on-dark:` system the page bands use), so it
 * reads as one piece with the hero under it. The bar scrolls away with the
 * page, so it is only ever seen above that band.
 */
const DARK_TOP_PATHS = new Set(["/", "/tiktok"])

export function GlobalNavBar({ items }: { items: GlobalNavItem[] }) {
  const pathname = usePathname()
  const darkTop = DARK_TOP_PATHS.has(pathname)

  const [openId, setOpenId] = useState<string | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)

  // Close everything after a navigation (state reset during render, not in an effect).
  const [lastPath, setLastPath] = useState(pathname)
  if (pathname !== lastPath) {
    setLastPath(pathname)
    setOpenId(null)
    setSheetOpen(false)
  }

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const navRef = useRef<HTMLElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)

  const clearTimer = useCallback(() => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
  }, [])

  useEffect(() => clearTimer, [clearTimer])

  const hoverTo = (id: string | null) => {
    clearTimer()
    // Swapping between open panels is immediate; the first open waits a beat.
    if (openId && id) {
      setOpenId(id)
      return
    }
    timer.current = setTimeout(
      () => setOpenId(id),
      id ? OPEN_DELAY_MS : CLOSE_DELAY_MS
    )
  }

  const closeFlyout = useCallback(() => {
    clearTimer()
    setOpenId(null)
  }, [clearTimer])

  // Esc closes an open flyout and hands focus back to its toggle.
  useEffect(() => {
    if (!openId) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      clearTimer()
      setOpenId(null)
      document
        .querySelector<HTMLButtonElement>(`[data-flyout-toggle="${openId}"]`)
        ?.focus()
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [openId, clearTimer])

  const closeSheet = useCallback(() => setSheetOpen(false), [])

  const flyoutOpen = openId !== null
  const solidBar = flyoutOpen || sheetOpen

  return (
    <header
      data-tone={darkTop ? "dark" : undefined}
      className="relative z-50 h-11 font-system"
    >
      {/* Dims and blurs the page behind an open flyout; pointing at it closes. */}
      <div
        aria-hidden
        onPointerEnter={(event) => {
          if (isMouse(event)) hoverTo(null)
        }}
        onClick={() => closeFlyout()}
        className={cn(
          "fixed inset-0 hidden bg-paper-sunk/40 backdrop-blur-[20px] duration-300 on-dark:bg-night/40 ease-apple motion-reduce:transition-none md:block",
          flyoutOpen
            ? "visible opacity-100 transition-opacity"
            : "invisible opacity-0 transition-[opacity,visibility]"
        )}
      />

      <nav
        ref={navRef}
        aria-label="Global"
        onPointerEnter={(event) => {
          if (isMouse(event)) clearTimer()
        }}
        onPointerLeave={(event) => {
          if (isMouse(event)) hoverTo(null)
        }}
        onBlur={(event) => {
          if (!navRef.current?.contains(event.relatedTarget as Node | null)) {
            closeFlyout()
          }
        }}
        className={cn(
          "relative isolate h-11",
          // The bar scrolls away with the page, so while the sheet is open it
          // pins to the top of the window, keeping the close button above the sheet.
          sheetOpen && "max-md:fixed max-md:inset-x-0 max-md:top-0"
        )}
      >
        <div
          aria-hidden
          className={cn(
            "absolute inset-0 -z-10 backdrop-blur-xl backdrop-saturate-[1.8] transition-colors duration-300 ease-apple motion-reduce:transition-none",
            // Over the page's white, so the dark bar is solid at rest too.
            solidBar ? "bg-paper on-dark:bg-night" : "bg-paper/80 on-dark:bg-night"
          )}
        />

        <div className="mx-auto box-content max-w-page px-4 md:px-[22px]">
          <ul className="flex h-11 items-center md:justify-between">
            <li className={cn(sheetOpen && "max-md:invisible")}>
              <Link
                href="/"
                prefetch={false}
                aria-label="MacWall home"
                onPointerEnter={(event) => {
                  if (isMouse(event)) hoverTo(null)
                }}
                onFocus={() => closeFlyout()}
                className={cn(
                  "flex h-11 items-center px-2 opacity-90 transition-opacity hover:opacity-100",
                  focusRing
                )}
              >
                <Image
                  src="/MacWall.png"
                  alt=""
                  width={18}
                  height={18}
                  // No priority: an 18px icon must not take a preload slot
                  // from the page's hero image.
                  className="size-[18px] rounded-[22.37%] squircle"
                />
              </Link>
            </li>

            {items.map((item) => {
              const isOpen = openId === item.id
              const panelId = `globalnav-flyout-${item.id}`
              return (
                <li key={item.id} className="hidden md:block">
                  <span className="relative flex">
                    <Link
                      href={item.href}
                      prefetch={false}
                      aria-current={pathname === item.href ? "page" : undefined}
                      onPointerEnter={(event) => {
                        if (isMouse(event))
                          hoverTo(item.groups ? item.id : null)
                      }}
                      onFocus={() => {
                        if (openId && openId !== item.id) closeFlyout()
                      }}
                      className={cn(
                        "flex h-11 items-center px-2 text-nav text-ink-strong/80 transition-colors duration-200 hover:text-ink-strong aria-[current=page]:text-ink-strong on-dark:text-night-ink/80 on-dark:hover:text-night-ink on-dark:aria-[current=page]:text-night-ink",
                        isOpen && "text-ink-strong on-dark:text-night-ink",
                        focusRing
                      )}
                    >
                      {item.label}
                    </Link>
                    {item.groups ? (
                      <button
                        type="button"
                        data-flyout-toggle={item.id}
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => {
                          clearTimer()
                          setOpenId(isOpen ? null : item.id)
                        }}
                        className={cn(
                          "absolute top-[29px] left-1/2 flex size-3.5 -translate-x-1/2 items-center justify-center rounded-full text-ink-strong/80 opacity-0 focus-visible:opacity-100 on-dark:text-night-ink/80",
                          focusRing
                        )}
                      >
                        <ChevronDownIcon
                          className={cn(
                            "size-2.5 transition-transform duration-200 motion-reduce:transition-none",
                            isOpen && "rotate-180"
                          )}
                        />
                        <span className="sr-only">{`${item.label} menu`}</span>
                      </button>
                    ) : null}
                  </span>

                  {item.groups ? (
                    <FlyoutPanel
                      id={panelId}
                      item={item}
                      open={isOpen}
                      onLinkClick={() => closeFlyout()}
                    />
                  ) : null}
                </li>
              )
            })}

            <li
              className={cn("max-md:ml-auto", sheetOpen && "max-md:invisible")}
            >
              <DownloadAction
                location="global_nav"
                variant="link"
                size="sm"
                className="h-11 px-2 text-nav text-ink-strong/80 hover:text-ink-strong hover:no-underline on-dark:text-night-ink/80 on-dark:hover:text-night-ink"
              >
                {/* A word, not an icon (owner, 2026-12-09). */}
                Download
              </DownloadAction>
            </li>

            {/* Buy Pro straight to checkout (owner, 2026-12-09). */}
            <li
              className={cn(
                "flex items-center",
                sheetOpen && "max-md:invisible"
              )}
            >
              <TrackedLink
                href="/api/checkout/create-session?offer=permanent"
                eventName="pricing_click"
                metadata={{ location: "global_nav_buy" }}
                external
                className={cn(
                  actionVariants({ variant: "primary", size: "sm" }),
                  "ml-1 md:ml-2"
                )}
              >
                Buy Pro
              </TrackedLink>
            </li>

            <li className="md:hidden">
              <button
                ref={menuButtonRef}
                type="button"
                aria-expanded={sheetOpen}
                aria-controls="globalnav-sheet"
                onClick={() => setSheetOpen((open) => !open)}
                className={cn(
                  "-mr-2 flex h-11 w-11 items-center justify-center text-ink-strong/80 hover:text-ink-strong on-dark:text-night-ink/80 on-dark:hover:text-night-ink",
                  focusRing
                )}
              >
                <MenuGlyph open={sheetOpen} />
                <span className="sr-only">
                  {sheetOpen ? "Close menu" : "Menu"}
                </span>
              </button>
            </li>
          </ul>
        </div>
      </nav>

      <GlobalNavSheet
        id="globalnav-sheet"
        items={items}
        open={sheetOpen}
        onClose={closeSheet}
        menuButtonRef={menuButtonRef}
      />
    </header>
  )
}

/** Apple's two-line menu glyph; the lines fold into an X while the sheet is open. */
function MenuGlyph({ open }: { open: boolean }) {
  const line =
    "absolute left-0 h-[1.5px] w-[17px] rounded-full bg-current transition-transform duration-300 ease-apple motion-reduce:transition-none"
  return (
    <span aria-hidden className="relative block h-3 w-[17px]">
      <span
        className={cn(
          line,
          "top-[2px]",
          open && "translate-y-[3.75px] rotate-45"
        )}
      />
      <span
        className={cn(
          line,
          "top-[9.5px]",
          open && "-translate-y-[3.75px] -rotate-45"
        )}
      />
    </span>
  )
}

function FlyoutPanel({
  id,
  item,
  open,
  onLinkClick,
}: {
  id: string
  item: GlobalNavItem
  open: boolean
  onLinkClick: () => void
}) {
  return (
    <div
      id={id}
      inert={!open}
      onClick={(event) => {
        if ((event.target as Element).closest("a")) onLinkClick()
      }}
      className={cn(
        "absolute inset-x-0 top-11 bg-paper duration-300 ease-apple motion-reduce:transition-none on-dark:bg-night",
        // Visibility flips at once on open (so focus can land) and waits out the fade on close.
        open
          ? "visible opacity-100 transition-opacity"
          : "invisible opacity-0 transition-[opacity,visibility]"
      )}
    >
      <div
        className={cn(
          "mx-auto box-content flex max-w-page gap-x-11 px-[22px] pt-10 pb-[84px] transition-transform duration-300 ease-apple motion-reduce:transition-none lg:gap-x-[88px]",
          open ? "translate-y-0" : "-translate-y-2"
        )}
      >
        {item.groups?.map((group, index) => {
          const headingId = `${id}-group-${index}`
          const big = index === 0
          return (
            <div key={group.title} className={cn(big && "min-w-[220px]")}>
              <p id={headingId} className="mb-3.5 text-fine text-ink-soft on-dark:text-night-soft">
                {group.title}
              </p>
              <ul aria-labelledby={headingId}>
                {group.links.map((link) => (
                  <li key={link.href + link.label}>
                    <FlyoutLink link={link} big={big} />
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function FlyoutLink({ link, big }: { link: GlobalNavLink; big: boolean }) {
  const className = cn(
    "inline-block rounded-sm text-ink-strong hover:underline on-dark:text-night-ink",
    big
      ? "py-1.5 text-[24px] leading-[1.17] font-semibold tracking-[0.009em]"
      : "py-[5px] text-fine font-semibold",
    focusRing
  )
  if (link.external) {
    return (
      <a href={link.href} className={className}>
        {link.label}
      </a>
    )
  }
  return (
    <Link href={link.href} prefetch={false} className={className}>
      {link.label}
    </Link>
  )
}
