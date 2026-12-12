import Image from "next/image"
import Link from "next/link"
import type { ReactNode } from "react"

import { DownloadAction } from "@/components/product/tracked-action"
import { AFFILIATE_UI_VISIBLE } from "@/lib/macwall-affiliate"
import { LICENSE_OFFERS } from "@/lib/license/offers.shared"
import { MAX_EXTRA_SEATS, MACS_PER_KEY } from "@/lib/pricing/mac-seats"
import {
  macwall,
  macwallLockScreenMacOSVersion,
  macwallMinimumMacOSVersion,
  macwallSocialProof,
  macwallTrial,
  mailtoSupport,
} from "@/lib/macwall-site"
import { categorySlugFromName } from "@/lib/seo/category-slugs"
import { cn } from "@/lib/utils"

import { SiteFooterSection } from "./site-footer-section.client"
import { TempPageIndex } from "./temp-page-index" // TEMPORARY

/**
 * The site footer in Apple's format, on the light-grey band: numbered
 * footnotes, a breadcrumb back to the home page, a five-column directory
 * (accordions under 768px), a "more ways" line and the legal row.
 *
 * Every href is a real route under app/(product); check before adding.
 */

type FooterLink = { label: string; href: string; external?: boolean }
type FooterGroup = { title: string; links: FooterLink[] }

const pro = LICENSE_OFFERS.permanent

const linkClass =
  "rounded-sm hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"

const categoryLinks: FooterLink[] = macwall.categories.flatMap((name) => {
  const slug = categorySlugFromName(name)
  if (!slug) return []
  return [{ label: name, href: `/wallpapers/${slug}` }]
})

/** Five columns; each holds one or more sections, stacked like Apple's. */
const directory: FooterGroup[][] = [
  [
    {
      title: "Wallpapers",
      links: [
        { label: "Browse all", href: "/wallpapers" },
        { label: "Collections", href: "/wallpapers/collections" },
        { label: "4K wallpapers", href: "/wallpapers/display/4k" },
        {
          label: "Ultrawide wallpapers",
          href: "/wallpapers/display/ultrawide",
        },
        { label: "MacBook wallpapers", href: "/wallpapers/macbook" },
        { label: "Wallpapers by Mac display", href: "/wallpapers/display" },
        { label: "Upload a wallpaper", href: "/upload" },
      ],
    },
    { title: "Categories", links: categoryLinks },
  ],
  [
    {
      title: "MacWall app",
      links: [
        { label: "Overview", href: "/" },
        { label: "Download", href: "/download" },
        { label: "What’s new", href: "/changelog" },
        {
          label: "Live Lock Screen",
          href: "/docs/live-lock-screen-and-screen-saver",
        },
        { label: "Live screen savers", href: "/screen-saver-mac" },
        { label: "Bend", href: "/bend" },
        { label: "Free tools", href: "/tools" },
      ],
    },
    {
      title: "Compare",
      links: [
        { label: "Best live wallpaper apps", href: "/compare" },
        {
          label: "Wallpaper Engine for Mac",
          href: "/alternatives/wallpaper-engine",
        },
        {
          label: "MacWall vs Backdrop",
          href: "/alternatives/macwall-vs-backdrop",
        },
        {
          label: "MacWall vs Wallspace",
          href: "/alternatives/macwall-vs-wallspace",
        },
        { label: "Plash alternative", href: "/alternatives/plash" },
        {
          label: "Lively Wallpaper for Mac",
          href: "/alternatives/lively-wallpaper-mac",
        },
        { label: "24 Hour Wallpaper", href: "/alternatives/24-hour-wallpaper" },
        { label: "iWallpaper vs MacWall", href: "/alternatives/iwallpaper" },
        {
          label: "Dynamic Wallpaper Club",
          href: "/alternatives/dynamic-wallpaper-club",
        },
      ],
    },
  ],
  [
    {
      title: "Pricing and licenses",
      links: [
        { label: "Pricing", href: "/pricing" },
        { label: `Free ${macwallTrial.hours}-hour trial`, href: "/download" },
        {
          label: "License and activation",
          href: "/docs/license-and-activation",
        },
        { label: "Refund policy", href: "/legal/refund" },
        ...(AFFILIATE_UI_VISIBLE
          ? [{ label: "Affiliate program", href: "/affiliate" }]
          : []),
      ],
    },
    {
      title: "For developers",
      links: [
        { label: "Public API", href: "/docs/public-api" },
        { label: "AI product info", href: "/ai-info" },
        { label: "llms.txt", href: "/llms.txt", external: true },
      ],
    },
  ],
  [
    {
      title: "Help",
      links: [
        { label: "Help center", href: "/docs" },
        { label: "FAQ", href: "/faq" },
        { label: "Install MacWall", href: "/docs/install-macwall" },
        {
          label: "Performance and battery",
          href: "/docs/performance-and-battery",
        },
        { label: "Troubleshooting", href: "/docs/troubleshooting" },
        { label: "Blog", href: "/blog" },
        { label: "Contact support", href: "/contact" },
      ],
    },
  ],
  [
    {
      title: "Company",
      links: [
        { label: "About MacWall", href: "/about" },
        { label: "Contact", href: "/contact" },
        { label: "Affiliate program", href: "/affiliate" },
        { label: "Discord", href: macwall.discordInvite, external: true },
        { label: "Instagram", href: macwall.instagramURL, external: true },
        { label: "TikTok", href: macwall.tiktokURL, external: true },
        { label: "YouTube", href: macwall.youtubeChannelURL, external: true },
      ],
    },
    {
      title: "Legal",
      links: [
        { label: "Privacy Policy", href: "/legal/privacy" },
        { label: "Terms of Service", href: "/legal/terms" },
        { label: "Refund Policy", href: "/legal/refund" },
        { label: "Cookie Policy", href: "/legal/cookies" },
        { label: "All policies", href: "/legal" },
      ],
    },
  ],
]

const legalRow: FooterLink[] = [
  { label: "Privacy Policy", href: "/legal/privacy" },
  { label: "Terms of Service", href: "/legal/terms" },
  { label: "Refunds", href: "/legal/refund" },
  { label: "Cookies", href: "/legal/cookies" },
  { label: "Sitemap", href: "/sitemap.xml", external: true },
]

const footnoteLink = "underline hover:text-ink-strong"

/** Footnotes every page can carry; pages pass their own to replace them. */
const defaultFootnotes: ReactNode[] = [
  <>
    {macwall.name} runs on {macwallMinimumMacOSVersion} or later. The live Lock
    Screen and screen saver require {macwallLockScreenMacOSVersion} or later.
  </>,
  <>
    The {macwallTrial.name} is available once per Mac. It asks for an email
    address and an internet connection to start, never a card, and it
    doesn’t include{" "}
    {macwallTrial.excludes.join(" or ")}.
  </>,
  <>
    {macwall.name} {pro.name} is a one-time purchase. One license covers any number of
    Macs from {MACS_PER_KEY} to {MACS_PER_KEY + MAX_EXTRA_SEATS}, and each
    extra Mac costs less. Prices are set in US dollars, vary by region and may be shown in your
    local currency; the total shown at checkout before you confirm is what you
    pay. Purchases can be refunded within {macwall.refundWindowDays} days; see
    the{" "}
    <Link href="/legal/refund" prefetch={false} className={footnoteLink}>
      refund policy
    </Link>
    .
  </>,
  // Worded to stand alone: /pricing shows the download count, the home
  // page doesn't, and the layout gives every page the same notes.
  <>
    Download counts on this site, such as “
    {macwallSocialProof.downloadsLine}”, count installer downloads from
    macwall.app, not people.
  </>,
]

export function SiteFooter({
  footnotes = defaultFootnotes,
  breadcrumbs = [{ label: macwall.name }],
}: {
  /** Numbered notes for claims made on the page; item n gets id "footnote-n". */
  footnotes?: ReactNode[]
  /** Trail after the app icon; the last item is the current page. */
  breadcrumbs?: { label: string; href?: string }[]
}) {
  const year = new Date().getFullYear()

  return (
    <footer className="bg-paper-alt font-system text-fine text-ink-soft">
      {/* The 980 column every page section uses (87.5% of the window), so
          the footer's left edge meets the sections above it. */}
      <div className="mx-auto w-[87.5%] max-w-page">
        <h2 className="sr-only">{macwall.name} footer</h2>

        {footnotes.length > 0 ? (
          <section
            aria-label="Footnotes"
            className="border-b border-line pt-[17px] pb-[11px]"
          >
            <ol className="list-decimal space-y-2 pl-4 marker:text-ink-soft">
              {footnotes.map((note, index) => (
                <li
                  key={index}
                  id={`footnote-${index + 1}`}
                  className="scroll-mt-28 pl-1"
                >
                  {note}
                </li>
              ))}
            </ol>
          </section>
        ) : null}

        <nav aria-label="Breadcrumb" className="pt-[17px] md:pb-[7px]">
          <ol className="flex items-center gap-2.5 text-ink-strong">
            <li className="flex items-center">
              <Link
                href="/"
                prefetch={false}
                aria-label={`${macwall.name} home`}
                className={cn(linkClass, "flex items-center")}
              >
                <Image
                  src="/MacWall.png"
                  alt=""
                  width={14}
                  height={14}
                  className="size-3.5 rounded-[22.37%] squircle"
                />
              </Link>
            </li>
            {breadcrumbs.map((crumb, index) => {
              const current = index === breadcrumbs.length - 1
              return (
                <li key={crumb.label} className="flex items-center gap-2.5">
                  <span aria-hidden className="text-ink-faint">
                    ›
                  </span>
                  {crumb.href && !current ? (
                    <Link
                      href={crumb.href}
                      prefetch={false}
                      className={linkClass}
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span aria-current={current ? "page" : undefined}>
                      {crumb.label}
                    </span>
                  )}
                </li>
              )
            })}
          </ol>
        </nav>

        <nav
          aria-label="Site directory"
          className="pt-4 md:grid md:grid-cols-5 md:gap-x-5 md:pt-[34px] lg:gap-x-[30px]"
        >
          {directory.map((column, index) => (
            <div key={index}>
              {column.map((group) => (
                <SiteFooterSection key={group.title} title={group.title}>
                  <ul>
                    {group.links.map((link) => (
                      <li key={link.href + link.label}>
                        <FooterLinkItem
                          link={link}
                          className="inline-block py-1.5 text-ink-soft hover:text-ink-strong md:py-[3px]"
                        />
                      </li>
                    ))}
                  </ul>
                </SiteFooterSection>
              ))}
            </div>
          ))}
        </nav>

        <p className="pt-5 pb-[11px] md:pt-1">
          More ways to get {macwall.name}:{" "}
          <DownloadAction
            location="site_footer"
            variant="link"
            size="sm"
            className="text-fine text-link underline"
          >
            download it here
          </DownloadAction>{" "}
          or email{" "}
          <a
            href={mailtoSupport}
            className={cn(linkClass, "text-link underline")}
          >
            {macwall.supportEmail}
          </a>
          .
        </p>

        <div className="flex flex-col gap-y-2 border-t border-line pt-2 pb-[21px] lg:flex-row lg:items-baseline lg:pt-[9px]">
          <p className="lg:mr-[30px]">
            Copyright © {year} {macwall.legalCompanyName}. All rights reserved.
          </p>
          {/* Phones wrap the row, so it drops the bars for gaps there: a
              wrapped line never starts with a bar. */}
          <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 sm:gap-x-0">
            {legalRow.map((link, index) => (
              <li
                key={link.href}
                className={cn(
                  "flex items-center",
                  index > 0 &&
                    "sm:before:mx-[7px] sm:before:h-3 sm:before:border-l sm:before:border-line sm:before:content-['']"
                )}
              >
                <FooterLinkItem link={link} className="text-ink-strong/80" />
              </li>
            ))}
          </ul>
        </div>

        {/* TEMPORARY: remove with temp-page-index.tsx. Development only: the
            list links /admin/login and test pages, so it never ships. */}
        {process.env.NODE_ENV !== "production" ? <TempPageIndex /> : null}
      </div>
    </footer>
  )
}

function FooterLinkItem({
  link,
  className,
}: {
  link: FooterLink
  className?: string
}) {
  if (link.external) {
    return (
      <a href={link.href} className={cn(linkClass, className)}>
        {link.label}
      </a>
    )
  }
  return (
    <Link
      href={link.href}
      prefetch={false}
      className={cn(linkClass, className)}
    >
      {link.label}
    </Link>
  )
}
