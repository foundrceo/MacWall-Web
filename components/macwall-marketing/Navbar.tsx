"use client"

import { macwallAffiliateCopy } from "@/lib/macwall-affiliate-copy"
import { AFFILIATE_UI_VISIBLE } from "@/lib/macwall-affiliate"
import {
  ArrowUpRight,
  BookOpen,
  CircleHelp,
  FileText,
  GitCompare,
  Handshake,
  History,
  Images,
  Laptop,
  Layers,
  LifeBuoy,
  Mail,
  Newspaper,
  RotateCcw,
  Shield,
  Upload,
  type LucideIcon,
} from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useId,
  useState,
  useSyncExternalStore,
  type AnchorHTMLAttributes,
  type ReactNode,
} from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { TrackedDownloadButton } from "@/components/analytics/tracked-marketing-buttons"
import { MacWallBrandLink } from "@/components/macwall-marketing/MacWallBrandLink"
import { NavSearchButton } from "@/components/macwall-marketing/nav-search-button"
import { SendToMacButton } from "@/components/macwall-marketing/send-to-mac-dialog"
import { FOOTER_FRAME } from "@/components/macwall-marketing/marketing-section"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu"
import {
  macwall,
  macwallInstallerLatestPath,
  mailtoSupport,
} from "@/lib/macwall-site"
import { macwallMarketingCopy } from "@/lib/macwall-marketing-copy"
import {
  isMarketingNavActive,
  MARKETING_COMPARE_HREF,
} from "@/lib/marketing-nav"
import { cn } from "@/lib/utils"

type NavLink = {
  title: string
  href: string
  icon: LucideIcon
  description?: string
  earnBadge?: boolean
}

const wallpaperLink: NavLink = {
  title: "Wallpapers",
  href: "/wallpapers",
  description: "Browse the live catalog.",
  icon: Images,
}

const affiliateLink: NavLink | null = AFFILIATE_UI_VISIBLE
  ? {
      title: macwallMarketingCopy.header.navAffiliate,
      href: "/affiliate",
      description: "Earn on licenses you refer.",
      icon: Handshake,
      earnBadge: true,
    }
  : null

const productLinks: readonly NavLink[] = [
  {
    title: "Collections",
    href: "/wallpapers/collections",
    description: "Themes, colours, and moods.",
    icon: Layers,
  },
  {
    title: "Bend",
    href: "/bend",
    description: "The desktop folds with the lid.",
    icon: Laptop,
  },
  {
    title: "Compare",
    href: MARKETING_COMPARE_HREF,
    description: "Other Mac wallpaper apps.",
    icon: GitCompare,
  },
  {
    title: "Upload",
    href: "/upload",
    description: "Add a wallpaper to the catalog.",
    icon: Upload,
  },
]

const changelogLink: NavLink = {
  title: "Changelog",
  href: "/changelog",
  description: "Every release, newest first.",
  icon: History,
}

const companyLinks: readonly NavLink[] = [
  {
    title: "Help center",
    href: "/docs",
    description: "Install, Lock Screen, and fixes.",
    icon: LifeBuoy,
  },
  {
    title: "FAQ",
    href: "/faq",
    description: "Trial, license, and setup.",
    icon: CircleHelp,
  },
  {
    title: "Learn",
    href: "/learn",
    description: "How live wallpapers actually work.",
    icon: BookOpen,
  },
  {
    title: "Blog",
    href: "/blog",
    description: "Notes, comparisons, and news.",
    icon: Newspaper,
  },
]

const companyLinks2: readonly NavLink[] = [
  { title: "Contact", href: "/contact", icon: Mail },
  { title: "Terms of Service", href: "/legal/terms", icon: FileText },
  { title: "Privacy Policy", href: "/legal/privacy", icon: Shield },
  { title: "Refund Policy", href: "/legal/refund", icon: RotateCcw },
]

function DiscordIcon({ className }: Readonly<{ className?: string }>) {
  return (
    <svg
      className={cn("size-4 shrink-0", className)}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M20.317 4.37a19.79 19.79 0 00-4.885-1.515.074.074 0 00-.079.037c-.211.375-.445.865-.608 1.25a18.27 18.27 0 00-5.487 0 12.64 12.64 0 00-.617-1.25.077.077 0 00-.079-.037A19.736 19.736 0 003.677 4.37a.07.07 0 00-.032.028C.533 9.046-.319 13.58.099 18.058a.082.082 0 00.031.056 19.9 19.9 0 005.993 3.03.078.078 0 00.084-.028c.462-.63.873-1.295 1.226-1.994a.076.076 0 00-.042-.106 12.3 12.3 0 01-1.872-.892.077.077 0 01-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 01.078-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 01.079.01c.12.099.246.198.373.292a.077.077 0 01-.007.128 12.3 12.3 0 01-1.873.891.076.076 0 00-.041.107c.36.698.772 1.363 1.225 1.993a.076.076 0 00.084.029 19.84 19.84 0 006.002-3.03.077.077 0 00.032-.055c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 00-.031-.03zM8.02 15.331c-1.183 0-2.157-1.086-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.211 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.086-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.211 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  )
}

function AppleIcon({ className }: Readonly<{ className?: string }>) {
  return (
    <svg
      className={cn("size-3.5 shrink-0", className)}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
    </svg>
  )
}

const focusRing =
  "outline-none focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background"

function navTextLinkClass(current: boolean) {
  return cn(
    "inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-sm font-medium no-underline hover:bg-accent",
    current
      ? "text-foreground"
      : "text-muted-foreground hover:text-foreground"
  )
}

const navDownloadClass = cn(
  "inline-flex h-8 items-center gap-1.5 rounded-full bg-white px-3.5 text-[13px] font-medium text-black no-underline transition-colors hover:bg-white/90",
  focusRing
)

const iconButtonClass = cn(
  "inline-flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-white/[0.08] hover:text-foreground",
  focusRing
)

const sheetCtaClass = cn(
  "inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-white px-5 text-[15px] font-medium text-black no-underline transition-colors hover:bg-white/90",
  focusRing
)

function EarnBadge() {
  return (
    <span className="rounded-full bg-emerald-400/15 px-1.5 py-0.5 text-[10px] leading-none font-medium text-emerald-300">
      {macwallAffiliateCopy.navBadge}
    </span>
  )
}

function subscribeToScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true })
  return () => window.removeEventListener("scroll", onChange)
}

/** Whether the page is scrolled past `threshold`; false on the server. */
function useScroll(threshold: number) {
  return useSyncExternalStore(
    subscribeToScroll,
    () => window.scrollY > threshold,
    () => false
  )
}

const EASE = [0.16, 1, 0.3, 1] as const
const TRAVEL = { type: "tween" as const, duration: 0.13, ease: EASE }

const menuRowClass =
  "group/row relative grid grid-cols-[1rem_minmax(0,1fr)] gap-x-2.5 rounded-[18px] px-3 py-2.5 no-underline outline-none focus-visible:ring-2 focus-visible:ring-white/40 data-[active=true]:bg-accent"

type MenuHoverValue = {
  current: string | null
  setCurrent: (id: string | null) => void
  layoutId: string
  reduce: boolean
}

const MenuHoverContext = createContext<MenuHoverValue | null>(null)

const BarHoverContext = createContext<{
  current: string | null
  setCurrent: (id: string | null) => void
} | null>(null)

function RowWash({ id }: { id: string }) {
  const hover = useContext(MenuHoverContext)
  const show = Boolean(hover && !hover.reduce && hover.current === id)
  return (
    <AnimatePresence>
      {show && hover ? (
        <motion.span
          layoutId={hover.layoutId}
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[18px] bg-accent"
          transition={TRAVEL}
        />
      ) : null}
    </AnimatePresence>
  )
}

function MenuSurface({
  layoutId,
  className,
  children,
}: Readonly<{ layoutId: string; className?: string; children: ReactNode }>) {
  const [current, setCurrent] = useState<string | null>(null)
  const reduce = useReducedMotion()
  return (
    <MenuHoverContext.Provider
      value={{ current, setCurrent, layoutId, reduce: Boolean(reduce) }}
    >
      <motion.div
        layoutRoot
        className={className}
        onPointerLeave={() => setCurrent(null)}
        onBlur={(event) => {
          const next = event.relatedTarget
          if (!(next instanceof Node) || !event.currentTarget.contains(next)) {
            setCurrent(null)
          }
        }}
      >
        {children}
      </motion.div>
    </MenuHoverContext.Provider>
  )
}

function DropdownPanel({ children }: Readonly<{ children: ReactNode }>) {
  const reduce = useReducedMotion()
  return (
    <NavigationMenuContent asChild>
      <motion.div
        initial={{ opacity: 0, y: reduce ? 0 : 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduce ? 0 : 0.14, ease: EASE }}
        style={{
          transformOrigin:
            "var(--radix-navigation-menu-content-transform-origin, top center)",
        }}
      >
        {children}
      </motion.div>
    </NavigationMenuContent>
  )
}

function NavHighlight({
  id,
  children,
}: Readonly<{ id: string; children: ReactNode }>) {
  const bar = useContext(BarHoverContext)
  const reduce = useReducedMotion()
  const on = Boolean(bar && bar.current === id && !reduce)
  return (
    <span
      className="relative inline-flex"
      onPointerEnter={() => bar?.setCurrent(id)}
      onFocus={() => bar?.setCurrent(id)}
    >
      <AnimatePresence>
        {on ? (
          <motion.span
            layoutId="desktop-nav-pill"
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-full bg-accent"
            transition={TRAVEL}
          />
        ) : null}
      </AnimatePresence>
      {children}
    </span>
  )
}

const MenuTile = forwardRef<
  HTMLAnchorElement,
  Readonly<{
    item: NavLink
    active: boolean
    onNavigate?: () => void
    className?: string
  }> &
    Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">
>(function MenuTile({ item, active, onNavigate, className, ...props }, ref) {
  const Icon = item.icon
  const hover = useContext(MenuHoverContext)
  return (
    <Link
      ref={ref}
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      data-active={active ? "true" : undefined}
      className={cn(menuRowClass, hover?.reduce && "hover:bg-accent", className)}
      {...props}
      onPointerEnter={(event) => {
        props.onPointerEnter?.(event)
        hover?.setCurrent(item.href)
      }}
      onFocus={(event) => {
        props.onFocus?.(event)
        hover?.setCurrent(item.href)
      }}
    >
      <RowWash id={item.href} />
      <span className="relative z-10 flex h-5 items-center text-muted-foreground transition-colors group-hover/row:text-foreground group-data-[active=true]/row:text-foreground">
        <Icon className="size-4" strokeWidth={1.75} aria-hidden />
      </span>
      <span className="relative z-10 inline-flex items-center gap-1.5 text-sm leading-5 font-medium text-foreground">
        {item.title}
        {item.earnBadge ? <EarnBadge /> : null}
      </span>
      {item.description ? (
        <span className="relative z-10 col-start-2 mt-0.5 text-xs leading-[1.125rem] text-pretty text-muted-foreground">
          {item.description}
        </span>
      ) : null}
    </Link>
  )
})

const CompactLink = forwardRef<
  HTMLAnchorElement,
  Readonly<{
    item: NavLink
    active: boolean
    onNavigate?: () => void
    className?: string
  }> &
    Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">
>(function CompactLink({ item, active, onNavigate, className, ...props }, ref) {
  const hover = useContext(MenuHoverContext)
  return (
    <Link
      ref={ref}
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative flex h-9 items-center rounded-[18px] px-3 text-sm font-medium no-underline text-foreground outline-none focus-visible:ring-2 focus-visible:ring-white/40",
        hover?.reduce && "hover:bg-accent",
        active && "bg-accent",
        className
      )}
      {...props}
      onPointerEnter={(event) => {
        props.onPointerEnter?.(event)
        hover?.setCurrent(item.href)
      }}
      onFocus={(event) => {
        props.onFocus?.(event)
        hover?.setCurrent(item.href)
      }}
    >
      <RowWash id={item.href} />
      <span className="relative z-10">{item.title}</span>
    </Link>
  )
})

function SheetLink({
  item,
  active,
  onNavigate,
}: Readonly<{
  item: NavLink
  active: boolean
  onNavigate: () => void
}>) {
  const Icon = item.icon
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex min-h-11 items-center gap-2.5 rounded-[18px] px-3 text-base text-foreground/80 no-underline transition-colors hover:bg-accent hover:text-foreground",
        active && "bg-accent text-foreground"
      )}
    >
      <Icon className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} aria-hidden />
      <span className="inline-flex items-center gap-2">
        {item.title}
        {item.earnBadge ? <EarnBadge /> : null}
      </span>
    </Link>
  )
}

export default function Navbar() {
  const pathname = usePathname()
  const menuId = useId()
  const scrolled = useScroll(10)
  const ho = macwallMarketingCopy.hover
  const [menuPath, setMenuPath] = useState<string | null>(null)
  const menuOpen = menuPath === pathname
  const closeMenu = () => setMenuPath(null)
  const active = (href: string) => isMarketingNavActive(pathname, href)
  const reduce = useReducedMotion()
  const [barHover, setBarHover] = useState<string | null>(null)
  const [menuValue, setMenuValue] = useState("")
  const productOpen =
    productLinks.some((item) => active(item.href)) || active(changelogLink.href)
  const companyOpen =
    companyLinks.some((item) => active(item.href)) ||
    companyLinks2.some((item) => active(item.href))
  const openMenu =
    menuValue === "product" || menuValue === "company" ? menuValue : null
  const barCurrent = barHover || openMenu

  useEffect(() => {
    if (!menuOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuPath(null)
    }
    const onResize = () => {
      if (window.matchMedia("(min-width: 1024px)").matches) setMenuPath(null)
    }
    const root = document.documentElement
    const previousOverflow = root.style.overflow
    root.style.overflow = "hidden"
    window.addEventListener("keydown", onKeyDown)
    window.addEventListener("resize", onResize)
    return () => {
      root.style.overflow = previousOverflow
      window.removeEventListener("keydown", onKeyDown)
      window.removeEventListener("resize", onResize)
    }
  }, [menuOpen])

  return (
    <header
      className={cn(
        "navbar-header fixed inset-x-0 top-[var(--marketing-banner-height)] z-50 w-full border-b border-transparent lg:sticky lg:top-0",
        scrolled && "border-white/10"
      )}
    >
      <div className={FOOTER_FRAME}>
        <nav
          className="flex h-14 items-center justify-between gap-4 lg:h-16"
          aria-label="Main"
        >
          <div className="flex min-w-0 items-center gap-5">
            <MacWallBrandLink variant="nav" />
            <NavigationMenu
              className="hidden lg:flex"
              delayDuration={40}
              skipDelayDuration={400}
              value={menuValue}
              onValueChange={setMenuValue}
            >
              <BarHoverContext.Provider
                value={{ current: barCurrent, setCurrent: setBarHover }}
              >
              <NavigationMenuList onPointerLeave={() => setBarHover(null)}>
                <NavigationMenuItem value="product">
                  <NavHighlight id="product">
                    <NavigationMenuTrigger
                      className={cn(
                        "relative z-10",
                        productOpen && "text-foreground",
                        !reduce &&
                          "hover:bg-transparent data-[state=open]:bg-transparent"
                      )}
                    >
                      Product
                    </NavigationMenuTrigger>
                  </NavHighlight>
                  <DropdownPanel>
                    <MenuSurface layoutId="product-menu" className="flex w-[36rem] flex-col gap-1">
                      <ul className="grid grid-cols-2 gap-0.5">
                        {productLinks.map((item) => (
                          <li key={item.href}>
                            <NavigationMenuLink asChild active={active(item.href)}>
                              <MenuTile item={item} active={active(item.href)} />
                            </NavigationMenuLink>
                          </li>
                        ))}
                      </ul>
                      <div className="border-t border-white/10 pt-1">
                        <ul>
                          <li>
                            <NavigationMenuLink asChild active={active(changelogLink.href)}>
                              <MenuTile item={changelogLink} active={active(changelogLink.href)} />
                            </NavigationMenuLink>
                          </li>
                        </ul>
                      </div>
                    </MenuSurface>
                  </DropdownPanel>
                </NavigationMenuItem>
                <NavigationMenuItem>
                  <NavHighlight id="wallpapers">
                    <NavigationMenuLink asChild active={active(wallpaperLink.href)}>
                      <Link
                        href={wallpaperLink.href}
                        aria-current={active(wallpaperLink.href) ? "page" : undefined}
                        className={cn(
                          navTextLinkClass(active(wallpaperLink.href)),
                          "relative z-10",
                          !reduce && "hover:bg-transparent"
                        )}
                      >
                        {wallpaperLink.title}
                      </Link>
                    </NavigationMenuLink>
                  </NavHighlight>
                </NavigationMenuItem>
                <NavigationMenuItem>
                  <NavHighlight id="pricing">
                    <NavigationMenuLink asChild active={active("/pricing")}>
                      <Link
                        href="/pricing"
                        aria-current={active("/pricing") ? "page" : undefined}
                        className={cn(
                          navTextLinkClass(active("/pricing")),
                          "relative z-10",
                          !reduce && "hover:bg-transparent"
                        )}
                      >
                        {macwallMarketingCopy.header.navPricing}
                      </Link>
                    </NavigationMenuLink>
                  </NavHighlight>
                </NavigationMenuItem>
                <NavigationMenuItem value="company">
                  <NavHighlight id="company">
                    <NavigationMenuTrigger
                      className={cn(
                        "relative z-10",
                        companyOpen && "text-foreground",
                        !reduce &&
                          "hover:bg-transparent data-[state=open]:bg-transparent"
                      )}
                    >
                      Company
                    </NavigationMenuTrigger>
                  </NavHighlight>
                  <DropdownPanel>
                    <MenuSurface layoutId="company-menu" className="flex w-[30rem] gap-1.5">
                      <ul className="grid flex-1 content-start gap-0.5 self-stretch rounded-[18px] border border-white/10 bg-white/[0.03] p-1">
                        {companyLinks.map((item) => (
                          <li key={item.href}>
                            <NavigationMenuLink asChild active={active(item.href)}>
                              <MenuTile item={item} active={active(item.href)} />
                            </NavigationMenuLink>
                          </li>
                        ))}
                      </ul>
                      <ul className="flex w-40 flex-col gap-0.5 py-1">
                        {companyLinks2.map((item) => (
                          <li key={item.href}>
                            <NavigationMenuLink asChild active={active(item.href)}>
                              <CompactLink
                                item={item}
                                active={active(item.href)}
                              />
                            </NavigationMenuLink>
                          </li>
                        ))}
                      </ul>
                    </MenuSurface>
                  </DropdownPanel>
                </NavigationMenuItem>
                {affiliateLink ? (
                  <NavigationMenuItem>
                    <NavHighlight id="affiliate">
                      <NavigationMenuLink asChild active={active(affiliateLink.href)}>
                        <Link
                          href={affiliateLink.href}
                          aria-current={active(affiliateLink.href) ? "page" : undefined}
                          className={cn(
                            navTextLinkClass(active(affiliateLink.href)),
                            "relative z-10",
                            !reduce && "hover:bg-transparent"
                          )}
                        >
                          {affiliateLink.title}
                          <EarnBadge />
                        </Link>
                      </NavigationMenuLink>
                    </NavHighlight>
                  </NavigationMenuItem>
                ) : null}
              </NavigationMenuList>
              </BarHoverContext.Provider>
            </NavigationMenu>
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5">
            <a
              href={macwall.discordInvite}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Join the MacWall Discord"
              className={cn(iconButtonClass, "hidden sm:inline-flex")}
            >
              <DiscordIcon className="size-[15px]" />
            </a>
            <NavSearchButton className={iconButtonClass} />
            <div className="mw-when-mac ms-1">
              <TrackedDownloadButton
                href={macwallInstallerLatestPath}
                size="pill"
                location="header_desktop"
                className={navDownloadClass}
              >
                <AppleIcon />
                Download
              </TrackedDownloadButton>
            </div>
            <div className="mw-when-not-mac ms-1">
              <SendToMacButton location="header" className={navDownloadClass} />
            </div>
            <button
              type="button"
              className={cn(
                iconButtonClass,
                "ms-0.5 text-foreground lg:hidden"
              )}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls={menuId}
              onClick={() => setMenuPath(menuOpen ? null : pathname)}
            >
              <span className="relative block h-3 w-4" aria-hidden>
                <span
                  className={cn(
                    "absolute inset-x-0 top-0.5 h-[1.5px] rounded-full bg-current transition-transform duration-150 ease-out",
                    menuOpen && "translate-y-[4px] rotate-45"
                  )}
                />
                <span
                  className={cn(
                    "absolute inset-x-0 bottom-0.5 h-[1.5px] rounded-full bg-current transition-transform duration-150 ease-out",
                    menuOpen && "-translate-y-[4px] -rotate-45"
                  )}
                />
              </span>
            </button>
          </div>
        </nav>
      </div>

      <AnimatePresence>
      {menuOpen ? (
      <motion.div
        id={menuId}
        key="mobile-nav"
        initial={{ opacity: 0, y: reduce ? 0 : -4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: reduce ? 0 : -4 }}
        transition={{ duration: reduce ? 0 : 0.16, ease: EASE }}
        className="absolute inset-x-0 top-full z-50 h-[calc(100dvh-var(--marketing-chrome-height))] overflow-y-auto overscroll-contain bg-background lg:hidden"
      >
        <div className={cn(FOOTER_FRAME, "flex min-h-full flex-col")}>
          <div className="flex flex-1 flex-col gap-4 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            <ul className="flex flex-col gap-0.5 rounded-3xl border border-border bg-card p-1.5">
              <li className="px-3 pt-2 pb-1 text-xs font-medium text-muted-foreground">
                Product
              </li>
              {productLinks.map((item) => (
                <li key={item.href}>
                  <SheetLink
                    item={item}
                    active={active(item.href)}
                    onNavigate={closeMenu}
                  />
                </li>
              ))}
              <li>
                <SheetLink
                  item={changelogLink}
                  active={active(changelogLink.href)}
                  onNavigate={closeMenu}
                />
              </li>
              <li>
                <SheetLink
                  item={wallpaperLink}
                  active={active(wallpaperLink.href)}
                  onNavigate={closeMenu}
                />
              </li>
              <li>
                <Link
                  href="/pricing"
                  onClick={closeMenu}
                  aria-current={active("/pricing") ? "page" : undefined}
                  className="flex min-h-11 items-center rounded-[18px] px-3 text-base font-medium no-underline hover:bg-accent"
                >
                  {macwallMarketingCopy.header.navPricing}
                </Link>
              </li>
              <li className="px-3 pt-3 pb-1 text-xs font-medium text-muted-foreground">
                Company
              </li>
              {[...companyLinks, ...companyLinks2].map((item) => (
                <li key={item.href}>
                  <SheetLink
                    item={item}
                    active={active(item.href)}
                    onNavigate={closeMenu}
                  />
                </li>
              ))}
              {affiliateLink ? (
                <li>
                  <SheetLink
                    item={affiliateLink}
                    active={active(affiliateLink.href)}
                    onNavigate={closeMenu}
                  />
                </li>
              ) : null}
              <li>
                <a
                  href={macwall.discordInvite}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={closeMenu}
                  className="flex min-h-11 items-center gap-2.5 rounded-[18px] px-3 text-base text-foreground/80 no-underline hover:bg-accent hover:text-foreground"
                >
                  <DiscordIcon className="size-4 text-muted-foreground" />
                  Discord
                  <ArrowUpRight className="size-3.5" aria-hidden />
                </a>
              </li>
              <li>
                <a
                  href={mailtoSupport}
                  onClick={closeMenu}
                  className="flex min-h-11 items-center truncate rounded-[18px] px-3 text-base text-foreground/80 no-underline hover:bg-accent hover:text-foreground"
                >
                  {ho.links.supportMail.label}
                </a>
              </li>
            </ul>
            <div className="mt-auto pt-4">
              <div className="mw-when-mac">
                <TrackedDownloadButton
                  href={macwallInstallerLatestPath}
                  size="pill"
                  location="header_mobile"
                  className={sheetCtaClass}
                  onClick={closeMenu}
                >
                  <AppleIcon className="size-4" />
                  Download for Mac
                </TrackedDownloadButton>
              </div>
              <div className="mw-when-not-mac">
                <Link
                  href="/pricing"
                  onClick={closeMenu}
                  className={sheetCtaClass}
                >
                  See pricing
                </Link>
              </div>
              <p className="mt-3 text-center text-xs text-muted-foreground">
                Free for 24 hours. No card needed.
              </p>
            </div>
          </div>
        </div>
      </motion.div>
      ) : null}
      </AnimatePresence>
    </header>
  )
}
