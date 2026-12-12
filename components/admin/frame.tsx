"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  ArrowUpRight,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react"
import {
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react"

import { ADMIN_NAV, isAdminNavActive } from "@/components/admin/nav"
import { MacWallAppIcon } from "@/components/brand/app-icon"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

/* ----------------------------------------------------------------------------
 * Sidebar collapse, remembered per browser.
 * -------------------------------------------------------------------------- */

const SIDEBAR_KEY = "macwall-admin-sidebar"
const sidebarListeners = new Set<() => void>()

function subscribeSidebar(listener: () => void) {
  sidebarListeners.add(listener)
  window.addEventListener("storage", listener)
  return () => {
    sidebarListeners.delete(listener)
    window.removeEventListener("storage", listener)
  }
}

function readSidebarCollapsed() {
  try {
    return window.localStorage.getItem(SIDEBAR_KEY) === "collapsed"
  } catch {
    return false
  }
}

function writeSidebarCollapsed(collapsed: boolean) {
  try {
    window.localStorage.setItem(
      SIDEBAR_KEY,
      collapsed ? "collapsed" : "expanded"
    )
  } catch {
    // Private mode: the choice just won't survive a reload.
  }
  sidebarListeners.forEach((listener) => listener())
}

/* ----------------------------------------------------------------------------
 * Tickets waiting on a reply, shown on the Live support nav item.
 * -------------------------------------------------------------------------- */

function useAwaitingReplyCount() {
  const [count, setCount] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function load() {
      // Hidden tabs don't poll; the inbox stream owns liveness when visible.
      if (document.hidden) return
      try {
        const res = await fetch("/api/admin/feedback?totals=1", {
          credentials: "same-origin",
        })
        if (!res.ok) return
        const json = (await res.json()) as {
          totals?: { awaitingReply?: number }
        }
        if (!cancelled) setCount(json.totals?.awaitingReply ?? 0)
      } catch {
        // Keep the last known count; the inbox itself surfaces errors.
      }
    }

    void load()
    const timer = window.setInterval(() => void load(), 30_000)
    const onVisible = () => void load()
    document.addEventListener("visibilitychange", onVisible)
    return () => {
      cancelled = true
      window.clearInterval(timer)
      document.removeEventListener("visibilitychange", onVisible)
    }
  }, [])

  return count
}

/* ----------------------------------------------------------------------------
 * Frame
 * -------------------------------------------------------------------------- */

const focusRing =
  "outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-action"

/**
 * Persistent chrome for every signed-in admin page: a white sidebar (an icon
 * rail when collapsed, a drawer on phones) beside the grey canvas that scrolls.
 */
export function AdminFrame({ children }: Readonly<{ children: ReactNode }>) {
  const router = useRouter()
  const pathname = usePathname()
  const collapsed = useSyncExternalStore(
    subscribeSidebar,
    readSidebarCollapsed,
    () => false
  )
  const [drawerPath, setDrawerPath] = useState<string | null>(null)
  const [signingOut, setSigningOut] = useState(false)
  const awaitingReply = useAwaitingReplyCount()

  // The drawer is open only for the page it was opened on, so following a
  // link closes it without an effect.
  const drawerOpen = drawerPath === pathname

  const signOut = useCallback(async () => {
    if (signingOut) return
    setSigningOut(true)
    try {
      await fetch("/api/admin/logout", {
        method: "POST",
        credentials: "same-origin",
      })
      router.replace("/admin/login")
    } finally {
      setSigningOut(false)
    }
  }, [router, signingOut])

  const sidebarProps = {
    pathname,
    awaitingReply,
    signingOut,
    onSignOut: () => void signOut(),
  }

  return (
    <div className="flex h-svh overflow-hidden bg-paper-alt">
      <aside
        aria-label="Admin"
        className={cn(
          "hidden shrink-0 flex-col border-r border-line-soft bg-paper transition-[width] duration-200 ease-out-soft motion-reduce:transition-none md:flex",
          collapsed ? "w-[60px]" : "w-[232px]"
        )}
      >
        <Sidebar
          {...sidebarProps}
          collapsed={collapsed}
          onToggleCollapsed={() => writeSidebarCollapsed(!collapsed)}
        />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-12 shrink-0 items-center gap-1 border-b border-line-soft bg-paper/90 px-2 backdrop-blur-xl md:hidden">
          <button
            type="button"
            aria-label="Open navigation"
            onClick={() => setDrawerPath(pathname)}
            className={cn(
              "flex size-9 items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-ink-strong/[0.06] hover:text-ink-strong",
              focusRing
            )}
          >
            <Menu aria-hidden className="size-[18px]" />
          </button>
          <Link
            href="/admin"
            className={cn(
              "flex min-w-0 items-center gap-2 rounded-[8px] px-1.5 py-1",
              focusRing
            )}
          >
            <MacWallAppIcon size={22} />
            <span className="text-[14px] font-semibold tracking-[-0.016em] text-ink-strong">
              MacWall
            </span>
            <span className="text-[13px] text-ink-faint">Admin</span>
          </Link>
          {awaitingReply > 0 ? (
            <Link
              href="/admin/feedback"
              className={cn(
                "ml-auto flex h-7 items-center gap-1.5 rounded-full bg-action/10 px-2.5 text-[12px] font-medium text-action tabular-nums",
                focusRing
              )}
            >
              {awaitingReply > 99 ? "99+" : awaitingReply}
              <span className="max-[379px]:sr-only">awaiting reply</span>
            </Link>
          ) : null}
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          // `relative`: sr-only text and Radix's hidden inputs are absolutely
          // positioned; without a positioned scroll container they stretch
          // the document and the page scrolls behind the frame.
          className="relative min-h-0 flex-1 overflow-y-auto [scrollbar-width:thin] outline-none"
        >
          {children}
        </main>
      </div>

      <Sheet
        open={drawerOpen}
        onOpenChange={(open) => setDrawerPath(open ? pathname : null)}
      >
        <SheetContent
          side="left"
          showCloseButton={false}
          className="w-[272px]! max-w-[85vw]! gap-0 p-0"
        >
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SheetDescription className="sr-only">
            Admin pages and account actions.
          </SheetDescription>
          <Sidebar
            {...sidebarProps}
            collapsed={false}
            onNavigate={() => setDrawerPath(null)}
          />
        </SheetContent>
      </Sheet>
    </div>
  )
}

/* ----------------------------------------------------------------------------
 * Sidebar
 * -------------------------------------------------------------------------- */

const rowClass = cn(
  "group relative flex h-8 w-full items-center gap-2.5 rounded-[8px] px-2.5 text-[13px] transition-colors duration-150 [&_svg]:size-4 [&_svg]:shrink-0",
  focusRing
)
const rowIdle =
  "text-ink-soft hover:bg-ink-strong/[0.05] hover:text-ink-strong [&_svg]:text-ink-faint hover:[&_svg]:text-ink-soft"
const rowActive =
  "bg-ink-strong/[0.07] font-medium text-ink-strong [&_svg]:text-action"

/** In the collapsed rail a row is only an icon, so it gets a tooltip. */
function RailTip({
  label,
  enabled,
  children,
}: Readonly<{ label: string; enabled: boolean; children: ReactNode }>) {
  if (!enabled) return children
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side="right" sideOffset={8}>
        {label}
      </TooltipContent>
    </Tooltip>
  )
}

function Sidebar({
  pathname,
  collapsed,
  awaitingReply,
  signingOut,
  onSignOut,
  onNavigate,
  onToggleCollapsed,
}: Readonly<{
  pathname: string
  collapsed: boolean
  awaitingReply: number
  signingOut: boolean
  onSignOut: () => void
  /** Drawer only: close after following a link. */
  onNavigate?: () => void
  /** Desktop rail only. */
  onToggleCollapsed?: () => void
}>) {
  const hideLabel = collapsed ? "sr-only" : "min-w-0 flex-1 truncate text-left"

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-14 shrink-0 items-center px-3">
        <Link
          href="/admin"
          onClick={onNavigate}
          aria-label="MacWall admin home"
          className={cn(
            "flex min-w-0 items-center gap-2.5 rounded-[8px]",
            focusRing,
            collapsed ? "mx-auto p-1" : "px-1.5 py-1"
          )}
        >
          <MacWallAppIcon size={26} />
          {collapsed ? null : (
            <span className="flex min-w-0 items-baseline gap-1.5">
              <span className="text-[15px] font-semibold tracking-[-0.02em] text-ink-strong">
                MacWall
              </span>
              <span className="text-[13px] text-ink-faint">Admin</span>
            </span>
          )}
        </Link>
      </div>

      <nav
        aria-label="Admin pages"
        className="min-h-0 flex-1 overflow-y-auto px-3 pt-1 pb-3 [scrollbar-width:thin]"
      >
        {ADMIN_NAV.map((group, groupIndex) => (
          <div
            key={group.label ?? "main"}
            className={cn(groupIndex > 0 && "mt-5")}
          >
            {group.label ? (
              collapsed ? (
                <div aria-hidden className="mx-2 mb-3 h-px bg-line-soft" />
              ) : (
                <p className="px-2.5 pb-1.5 text-[11px] font-semibold text-ink-faint">
                  {group.label}
                </p>
              )
            ) : null}
            <ul className="space-y-px">
              {group.items.map((item) => {
                const active = isAdminNavActive(pathname, item.href)
                const badge =
                  item.href === "/admin/feedback" ? awaitingReply : 0
                const Icon = item.icon
                return (
                  <li key={item.href}>
                    <RailTip label={item.label} enabled={collapsed}>
                      <Link
                        href={item.href}
                        onClick={onNavigate}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          rowClass,
                          active ? rowActive : rowIdle,
                          collapsed && "justify-center px-0"
                        )}
                      >
                        <Icon aria-hidden strokeWidth={active ? 2 : 1.75} />
                        <span className={hideLabel}>{item.label}</span>
                        {badge > 0 ? (
                          collapsed ? (
                            <span
                              aria-hidden
                              className="absolute top-1.5 right-2.5 size-2 rounded-full bg-action ring-2 ring-paper"
                            />
                          ) : (
                            <span className="min-w-5 rounded-full bg-action px-1.5 py-px text-center text-[11px] font-semibold text-white tabular-nums">
                              {badge > 99 ? "99+" : badge}
                              <span className="sr-only"> awaiting reply</span>
                            </span>
                          )
                        ) : null}
                      </Link>
                    </RailTip>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="shrink-0 space-y-px border-t border-line-soft p-3">
        <RailTip label="View website" enabled={collapsed}>
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className={cn(
              rowClass,
              rowIdle,
              collapsed && "justify-center px-0"
            )}
          >
            <ArrowUpRight aria-hidden strokeWidth={1.75} />
            <span className={hideLabel}>View website</span>
          </a>
        </RailTip>
        <RailTip label="Sign out" enabled={collapsed}>
          <button
            type="button"
            onClick={onSignOut}
            disabled={signingOut}
            className={cn(
              rowClass,
              rowIdle,
              "disabled:pointer-events-none disabled:opacity-50",
              collapsed && "justify-center px-0"
            )}
          >
            <LogOut aria-hidden strokeWidth={1.75} />
            <span className={hideLabel}>
              {signingOut ? "Signing out…" : "Sign out"}
            </span>
          </button>
        </RailTip>
        {onToggleCollapsed ? (
          <RailTip label="Expand sidebar" enabled={collapsed}>
            <button
              type="button"
              onClick={onToggleCollapsed}
              aria-expanded={!collapsed}
              className={cn(
                rowClass,
                rowIdle,
                collapsed && "justify-center px-0"
              )}
            >
              {collapsed ? (
                <PanelLeftOpen aria-hidden strokeWidth={1.75} />
              ) : (
                <PanelLeftClose aria-hidden strokeWidth={1.75} />
              )}
              <span className={hideLabel}>
                {collapsed ? "Expand sidebar" : "Collapse sidebar"}
              </span>
            </button>
          </RailTip>
        ) : null}
      </div>
    </div>
  )
}
