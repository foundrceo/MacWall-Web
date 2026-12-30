"use client"

import Link from "next/link"
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
} from "react"

import { GetMacWall } from "@/components/product/get-macwall"
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/product/icons"
import { cn } from "@/lib/utils"

import type { GlobalNavItem, GlobalNavLink } from "./global-nav.client"
import { NavBadge } from "./nav-badge"

const FOCUSABLE =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"

const bigLink =
  "flex w-full items-center justify-between rounded-sm py-1.5 text-left text-title text-ink-strong on-dark:text-night-ink"
const smallLink =
  "inline-block rounded-sm py-1.5 text-lede leading-[1.24] font-semibold text-ink-strong on-dark:text-night-ink"
const groupLabel = "mb-2 text-lede leading-[1.24] text-ink-soft on-dark:text-night-soft"

/**
 * The menu sheet under 768px: fills the window below the bar with big 28px
 * links, like Apple's. Sections with a flyout drill into a sub-view with a
 * back button. While open it owns the page: the body can't scroll, Tab
 * cycles between the sheet and the menu button, and Esc closes it.
 */
export function GlobalNavSheet({
  id,
  items,
  open,
  onClose,
  menuButtonRef,
}: {
  id: string
  items: GlobalNavItem[]
  open: boolean
  onClose: () => void
  menuButtonRef: RefObject<HTMLButtonElement | null>
}) {
  const sheetRef = useRef<HTMLDivElement>(null)
  const [submenu, setSubmenu] = useState<string | null>(null)
  /** Where focus goes after the view changes: "first" or an item id. */
  const pendingFocus = useRef<string | null>(null)

  const [wasOpen, setWasOpen] = useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (!open) setSubmenu(null)
  }

  // Lock the page, trap Tab, close on Esc or when the window grows past mobile.
  useEffect(() => {
    if (!open) return
    const root = document.documentElement
    const previousOverflow = root.style.overflow
    root.style.overflow = "hidden"

    const focusables = () =>
      [
        menuButtonRef.current,
        ...(sheetRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []),
      ].filter((el): el is HTMLElement => Boolean(el && el.offsetParent))

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault()
        onClose()
        // No scroll: opened from the floating bar, the button is far above.
        menuButtonRef.current?.focus({ preventScroll: true })
        return
      }
      if (event.key !== "Tab") return
      const nodes = focusables()
      if (!nodes.length) return
      const first = nodes[0]
      const last = nodes[nodes.length - 1]
      const active = document.activeElement as HTMLElement | null
      if (!active || !nodes.includes(active)) {
        event.preventDefault()
        first.focus()
      } else if (event.shiftKey && active === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && active === last) {
        event.preventDefault()
        first.focus()
      }
    }

    const desktop = window.matchMedia("(min-width: 768px)")
    const onResize = () => {
      if (desktop.matches) onClose()
    }

    document.addEventListener("keydown", onKey)
    desktop.addEventListener("change", onResize)
    pendingFocus.current = "first"
    return () => {
      root.style.overflow = previousOverflow
      document.removeEventListener("keydown", onKey)
      desktop.removeEventListener("change", onResize)
    }
  }, [open, onClose, menuButtonRef])

  // Move focus into the sheet on open, and to the right control after a drill in or out.
  useEffect(() => {
    if (!open || !pendingFocus.current) return
    const target = pendingFocus.current
    pendingFocus.current = null
    const frame = requestAnimationFrame(() => {
      const sheet = sheetRef.current
      if (!sheet) return
      const el =
        target === "first"
          ? sheet.querySelector<HTMLElement>(FOCUSABLE)
          : sheet.querySelector<HTMLElement>(
              `[data-submenu-toggle="${target}"]`
            )
      el?.focus()
    })
    return () => cancelAnimationFrame(frame)
  }, [open, submenu])

  const active = submenu ? items.find((item) => item.id === submenu) : undefined

  return (
    <div
      ref={sheetRef}
      id={id}
      role="dialog"
      aria-modal="true"
      aria-label={active ? `${active.label} menu` : "Menu"}
      inert={!open}
      onClick={(event) => {
        if ((event.target as Element).closest("a")) onClose()
      }}
      className={cn(
        "fixed inset-x-0 top-11 bottom-0 overflow-y-auto overscroll-contain bg-paper duration-300 ease-apple motion-reduce:transition-none md:hidden on-dark:bg-night",
        // Visibility flips at once on open (so focus can land) and waits out the fade on close.
        open
          ? "visible opacity-100 transition-opacity"
          : "invisible opacity-0 transition-[opacity,visibility]"
      )}
    >
      {active?.groups ? (
        <div className="px-8 pb-16 sm:px-12">
          <button
            type="button"
            onClick={() => {
              pendingFocus.current = active.id
              setSubmenu(null)
            }}
            className={cn(
              "mb-3 -ml-3 flex h-11 w-11 items-center justify-center rounded-full text-ink-soft hover:text-ink-strong on-dark:text-night-soft on-dark:hover:text-night-ink",
              focusRing
            )}
          >
            <ChevronLeftIcon className="size-[18px] stroke-[1.75]" />
            <span className="sr-only">Back to menu</span>
          </button>
          {active.groups.map((group, index) => {
            const headingId = `${id}-${active.id}-${index}`
            const big = index === 0
            return (
              <div key={group.title} className={cn(index > 0 && "mt-10")}>
                <p id={headingId} className={groupLabel}>
                  {group.title}
                </p>
                <ul aria-labelledby={headingId}>
                  {group.links.map((link) => (
                    <li key={link.href + link.label}>
                      <SheetLink
                        link={link}
                        className={big ? bigLink : smallLink}
                      />
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="px-8 pt-4 pb-16 sm:px-12">
          <ul>
            {items.map((item, index) => (
              <li
                key={item.id}
                style={{ "--i": index } as CSSProperties}
                className={cn(
                  "transition-[opacity,translate] duration-300 ease-apple motion-reduce:transition-none",
                  open
                    ? "translate-y-0 opacity-100 delay-[calc(var(--i)*20ms)]"
                    : "-translate-y-2 opacity-0"
                )}
              >
                {item.groups ? (
                  <button
                    type="button"
                    data-submenu-toggle={item.id}
                    onClick={() => {
                      pendingFocus.current = "first"
                      setSubmenu(item.id)
                    }}
                    className={cn(bigLink, "group", focusRing)}
                  >
                    {item.label}
                    <ChevronRightIcon className="size-5 stroke-[1.75] text-ink-faint group-hover:text-ink-strong on-dark:text-night-faint on-dark:group-hover:text-night-ink" />
                  </button>
                ) : (
                  <SheetLink
                    link={item}
                    badge={item.badge}
                    className={bigLink}
                  />
                )}
              </li>
            ))}
          </ul>

          <p id={`${id}-quick-links`} className={cn(groupLabel, "mt-10")}>
            Quick links
          </p>
          <ul aria-labelledby={`${id}-quick-links`}>
            <li>
              <GetMacWall
                location="global_nav_menu"
                variant="link"
                size="text"
                className={cn(smallLink, "hover:no-underline")}
              >
                Download MacWall
              </GetMacWall>
            </li>
            <li>
              <SheetLink
                link={{ label: "What’s new", href: "/changelog" }}
                className={smallLink}
              />
            </li>
            <li>
              <SheetLink
                link={{ label: "Contact support", href: "/contact" }}
                className={smallLink}
              />
            </li>
          </ul>
        </div>
      )}
    </div>
  )
}

function SheetLink({
  link,
  badge,
  className,
}: {
  link: GlobalNavLink
  badge?: string
  className: string
}) {
  if (link.external) {
    return (
      <a href={link.href} className={cn(className, focusRing)}>
        {link.label}
      </a>
    )
  }
  return (
    <Link
      href={link.href}
      prefetch={false}
      className={cn(className, focusRing)}
    >
      {link.label}
      {badge ? (
        <NavBadge className="mr-auto ml-3 px-2.5 py-1.5 text-[13px]">
          {badge}
        </NavBadge>
      ) : null}
    </Link>
  )
}
