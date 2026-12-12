import { macwall, mailtoSupport } from "@/lib/macwall-site"
import { categorySlugFromName } from "@/lib/seo/category-slugs"

import { GlobalNavBar, type GlobalNavItem } from "./global-nav.client"

/**
 * The global nav: a 44px translucent bar at the very top of every product
 * page, laid out like Apple's: the app icon at the left, the site's sections
 * spread across a 980px row, download at the right. It scrolls
 * away with the page; the floating ProductNav takes over below the hero.
 *
 * Wallpapers and Help open full-width flyouts on hover (or with the small
 * chevron button that appears on keyboard focus). Every flyout link is in
 * the server HTML, hidden and inert until opened, so crawlers see them all.
 * Under 768px the links move into a full-screen menu sheet.
 *
 * Every href here is a real route under app/(product); check before adding.
 */

const LOCK_SCREEN_GUIDE = "/docs/live-lock-screen-and-screen-saver"

const categoryLinks = macwall.categories.flatMap((name) => {
  const slug = categorySlugFromName(name)
  if (!slug) return []
  return [{ label: name, href: `/wallpapers/${slug}` }]
})

const navItems: GlobalNavItem[] = [
  {
    id: "wallpapers",
    label: "Wallpapers",
    href: "/wallpapers",
    groups: [
      {
        title: "Explore wallpapers",
        links: [
          { label: "Browse all", href: "/wallpapers" },
          { label: "Collections", href: "/wallpapers/collections" },
          { label: "4K wallpapers", href: "/wallpapers/display/4k" },
          { label: "Ultrawide", href: "/wallpapers/display/ultrawide" },
          { label: "For MacBook", href: "/wallpapers/macbook" },
        ],
      },
      { title: "By category", links: categoryLinks },
      {
        title: "More from MacWall",
        links: [
          { label: "Wallpapers by Mac display", href: "/wallpapers/display" },
          { label: "Live screen savers", href: "/screen-saver-mac" },
          { label: "Upload a wallpaper", href: "/upload" },
          { label: "Bend", href: "/bend" },
          { label: "Free tools", href: "/tools" },
        ],
      },
    ],
  },
  { id: "collections", label: "Collections", href: "/wallpapers/collections" },
  { id: "lock-screen", label: "Lock Screen", href: LOCK_SCREEN_GUIDE },
  { id: "bend", label: "Bend", href: "/bend" },
  { id: "pricing", label: "Pricing", href: "/pricing" },
  { id: "compare", label: "Compare", href: "/compare" },
  {
    id: "help",
    label: "Help",
    href: "/docs",
    groups: [
      {
        title: "Explore help",
        links: [
          { label: "Help center", href: "/docs" },
          { label: "FAQ", href: "/faq" },
          { label: "Blog", href: "/blog" },
          { label: "What’s new", href: "/changelog" },
          { label: "Contact", href: "/contact" },
        ],
      },
      {
        title: "Popular guides",
        links: [
          { label: "Install MacWall", href: "/docs/install-macwall" },
          { label: "Set a live wallpaper", href: "/docs/set-a-live-wallpaper" },
          { label: "Lock Screen and screen saver", href: LOCK_SCREEN_GUIDE },
          {
            label: "Import your own videos",
            href: "/docs/import-your-own-videos",
          },
          {
            label: "Performance and battery",
            href: "/docs/performance-and-battery",
          },
          {
            label: "License and activation",
            href: "/docs/license-and-activation",
          },
          { label: "Troubleshooting", href: "/docs/troubleshooting" },
        ],
      },
      {
        title: "More ways to get help",
        links: [
          { label: "Email support", href: mailtoSupport, external: true },
          {
            label: "Discord community",
            href: macwall.discordInvite,
            external: true,
          },
          { label: "Blog", href: "/blog" },
          { label: "Refund policy", href: "/legal/refund" },
        ],
      },
    ],
  },
  { id: "blog", label: "Blog", href: "/blog" },
]

export function GlobalNav() {
  return <GlobalNavBar items={navItems} />
}
