"use client"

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
import { GetMacWall } from "@/components/product/get-macwall"
import { MacWallAppIcon } from "@/components/brand/app-icon"
import { AppleLogo } from "@/components/brand/apple-logo"
import { cn } from "@/lib/utils"

import { GlobalNavSheet } from "./global-nav-sheet.client"
import { NavBadge } from "./nav-badge"
import { OPEN_MENU_EVENT } from "./open-menu-event"

export type GlobalNavLink = { label: string; href: string; external?: boolean }
export type GlobalNavGroup = { title: string; links: GlobalNavLink[] }
export type GlobalNavItem = {
  id: string
  label: string
  href: string
  /** Flyout columns. The first one is the "Explore" column with big links. */
  groups?: GlobalNavGroup[]
  /** Small tinted pill after the label, e.g. "Earn 35%". */
  badge?: string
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

  // The floating bar's menu button opens the same sheet, wherever the page is.
  useEffect(() => {
    const onOpenMenu = () => setSheetOpen(true)
    window.addEventListener(OPEN_MENU_EVENT, onOpenMenu)
    return () => window.removeEventListener(OPEN_MENU_EVENT, onOpenMenu)
  }, [])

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
      // The page behind is white: on a scaled display it shows as a hairline
      // where the dark bar meets its neighbours, so the black runs 1px past.
      className="relative z-50 h-11 font-system data-[tone=dark]:bg-night data-[tone=dark]:shadow-[0_1px_0_var(--color-night),0_-1px_0_var(--color-night)]"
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
            "absolute inset-0 -z-10 backdrop-blur-xl backdrop-saturate-[1.8] on-dark:backdrop-filter-none transition-colors duration-300 ease-apple motion-reduce:transition-none",
            // Over the page's white, so the dark bar is solid at rest too.
            solidBar ? "bg-paper on-dark:bg-night" : "bg-paper/80 on-dark:bg-night"
          )}
        />

        <div className="mx-auto box-content max-w-page px-4 md:px-[22px]">
          <ul className="flex h-11 items-center md:gap-3 lg:gap-6">
            {/* Equal sides, so the links sit in the true middle. */}
            <li className={cn("md:flex-1", sheetOpen && "max-md:invisible")}>
              <Link
                href="/"
                prefetch={false}
                aria-label="MacWall home"
                onPointerEnter={(event) => {
                  if (isMouse(event)) hoverTo(null)
                }}
                onFocus={() => closeFlyout()}
                className={cn(
                  "flex h-11 w-fit items-center px-2 opacity-90 transition-opacity hover:opacity-100",
                  focusRing
                )}
              >
                <MacWallAppIcon size={18} />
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
                      // A link into the page it is on changes no path.
                      onClick={() => closeFlyout()}
                      onFocus={() => {
                        if (openId && openId !== item.id) closeFlyout()
                      }}
                      className={cn(
                        "flex h-11 items-center gap-1.5 px-2 text-nav md:text-[13px] text-ink-strong/80 transition-colors duration-200 hover:text-ink-strong aria-[current=page]:text-ink-strong on-dark:text-night-ink/80 on-dark:hover:text-night-ink on-dark:aria-[current=page]:text-night-ink",
                        isOpen && "text-ink-strong on-dark:text-night-ink",
                        focusRing
                      )}
                    >
                      {item.label}
                      {item.badge ? <NavBadge>{item.badge}</NavBadge> : null}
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

            {/* Download is the one button here; buying lives on the page and
                in Pricing (owner, 2026-12-30). */}
            <li
              className={cn(
                "flex items-center max-md:ml-auto md:flex-1 md:justify-end",
                sheetOpen && "max-md:invisible"
              )}
            >
              {/* The ::after makes the whole bar height tappable. */}
              <GetMacWall
                location="global_nav"
                variant="solid"
                size="sm"
                className="relative ml-1 h-8 px-3.5 text-[13px] after:absolute after:inset-x-0 after:-inset-y-1.5 md:ml-2"
              >
                <AppleLogo className="h-3.5 shrink-0 -translate-y-px" />
                Download
              </GetMacWall>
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
