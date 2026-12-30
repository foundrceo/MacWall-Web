import { AFFILIATE_UI_VISIBLE } from "@/lib/macwall-affiliate"
import { macwallAffiliateCopy } from "@/lib/macwall-affiliate-copy"
import { macwall, mailtoSupport } from "@/lib/macwall-site"
import { categorySlugFromName } from "@/lib/seo/category-slugs"

import type { GlobalNavItem } from "./global-nav.client"

/** The site's menu: the global nav and the floating bar both read it. */

const categoryLinks = macwall.categories.flatMap((name) => {
  const slug = categorySlugFromName(name)
  if (!slug) return []
  return [{ label: name, href: `/wallpapers/${slug}` }]
})

export const navItems: GlobalNavItem[] = [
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
        title: "More wallpapers",
        links: [
          { label: "By Mac display", href: "/wallpapers/display" },
          { label: "Upload a wallpaper", href: "/upload" },
        ],
      },
    ],
  },
  {
    id: "features",
    label: "Features",
    href: "/#features",
    groups: [
      {
        title: "Explore features",
        links: [
          {
            label: "Live Lock Screen",
            href: "/docs/live-lock-screen-and-screen-saver",
          },
          { label: "Music and lyrics", href: "/docs/music-lyrics-edge-glow" },
          { label: "Notch Hub", href: "/docs/notch-hub" },
          { label: "Bend", href: "/bend" },
          { label: "Screen savers", href: "/screen-saver-mac" },
        ],
      },
      {
        title: "On your Mac",
        links: [
          {
            label: "Import your own videos",
            href: "/docs/import-your-own-videos",
          },
          { label: "Menu bar controls", href: "/docs/menu-bar-controls" },
          {
            label: "Performance and battery",
            href: "/docs/performance-and-battery",
          },
        ],
      },
      {
        title: "More from MacWall",
        links: [
          { label: "What’s new", href: "/changelog" },
          { label: "Compare wallpaper apps", href: "/compare" },
          { label: "Free tools", href: "/tools" },
        ],
      },
    ],
  },
  { id: "pricing", label: "Pricing", href: "/pricing" },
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
          { label: "Contact", href: "/contact" },
        ],
      },
      {
        title: "Popular guides",
        links: [
          { label: "Install MacWall", href: "/docs/install-macwall" },
          { label: "Set a live wallpaper", href: "/docs/set-a-live-wallpaper" },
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
          { label: "Refund policy", href: "/legal/refund" },
        ],
      },
    ],
  },
  { id: "blog", label: "Blog", href: "/blog" },
  ...(AFFILIATE_UI_VISIBLE
    ? [
        {
          id: "affiliates",
          label: "Affiliates",
          href: "/affiliate",
          badge: macwallAffiliateCopy.navBadge,
        },
      ]
    : []),
]
