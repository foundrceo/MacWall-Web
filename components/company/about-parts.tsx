import {
  AiBrain01Icon,
  ArrowRight01Icon,
  ArrowRight02Icon,
  ArrowUpRight01Icon,
  Building03Icon,
  Download04Icon,
  File01Icon,
  HelpCircleIcon,
  LaptopIcon,
  Legal01Icon,
  Mail01Icon,
  News01Icon,
  PlayIcon,
  QuoteDownIcon,
  SecurityCheckIcon,
  TextFontIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Image from "next/image"
import Link from "next/link"
import type { ReactNode } from "react"

import { MacWallAppIcon } from "@/components/brand/app-icon"
import { FactList, renderInline } from "@/components/company/content-blocks"
import { Action } from "@/components/product/action"
import type { ContentTableBlock } from "@/lib/content/types"
import type { PressAsset } from "@/lib/company/about-press"
import { cn } from "@/lib/utils"

import { fileKind, type AboutData } from "@/components/company/about-data"

/* ---------------------------------------------------------------- icons */

const ICONS = {
  what: LaptopIcon,
  who: Building03Icon,
  checks: SecurityCheckIcon,
  contact: Mail01Icon,
  boilerplate: QuoteDownIcon,
  factSheet: File01Icon,
  writing: TextFontIcon,
  press: News01Icon,
  aiInfo: AiBrain01Icon,
  faq: HelpCircleIcon,
  legal: Legal01Icon,
} as const

export type GlyphName = keyof typeof ICONS

/** Hugeicons only (owner, 2026-12-09), open glyphs at stroke 1.5. */
export function Glyph({
  name,
  className,
}: {
  name: GlyphName
  className?: string
}) {
  return (
    <HugeiconsIcon
      icon={ICONS[name]}
      strokeWidth={1.5}
      aria-hidden
      className={cn("size-7 text-ink-strong", className)}
    />
  )
}

export function ArrowRight({ className }: { className?: string }) {
  return (
    <HugeiconsIcon
      icon={ArrowRight02Icon}
      strokeWidth={2}
      aria-hidden
      className={cn(
        "size-4 transition-transform duration-300 ease-apple group-hover:translate-x-1 motion-reduce:transition-none",
        className
      )}
    />
  )
}

export function ChevronRight({ className }: { className?: string }) {
  return (
    <HugeiconsIcon
      icon={ArrowRight01Icon}
      strokeWidth={2}
      aria-hidden
      className={cn("size-[0.85em] translate-y-[0.03em]", className)}
    />
  )
}

export function ArrowUpRight({ className }: { className?: string }) {
  return (
    <HugeiconsIcon
      icon={ArrowUpRight01Icon}
      strokeWidth={2}
      aria-hidden
      className={cn("size-4", className)}
    />
  )
}

/** Icon for a "More about" link, by its route. */
export function linkGlyph(href: string): GlyphName {
  if (href === "/ai-info") return "aiInfo"
  if (href === "/faq") return "faq"
  if (href === "/legal") return "legal"
  return "press"
}

/** Icon for a social link, by its label. */
export function socialGlyph(
  label: string
): "discord" | "instagram" | "tiktok" | "youtube" {
  const key = label.toLowerCase()
  if (key === "discord" || key === "instagram" || key === "tiktok") return key
  return "youtube"
}

/* ----------------------------------------------------------------- type */

export const type = {
  feature:
    "text-[28px] leading-[1.143] font-semibold tracking-[0.007em] text-balance md:text-[40px] md:leading-[1.1] md:tracking-[0em]",
  card: "text-[21px] leading-[1.19] font-semibold tracking-[0.011em] text-balance md:text-[24px] md:leading-[1.1667] md:tracking-[0.009em]",
  sub: "text-[28px] leading-[1.143] font-semibold tracking-[0.007em] text-balance md:text-[32px] md:leading-[1.125] md:tracking-[0.004em] lg:text-headline-sm",
  headline:
    "text-[32px] leading-[1.125] font-semibold tracking-[0.004em] text-balance md:text-[48px] md:leading-[1.08] md:tracking-[-0.003em] lg:text-headline",
  intro:
    "text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-soft md:text-[21px] md:leading-[1.381] md:tracking-[0.011em]",
  body: "text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-soft",
  small: "text-[14px] leading-[1.43] tracking-[-0.016em] text-pretty",
  label:
    "text-[14px] leading-[1.43] font-semibold tracking-[-0.016em] text-ink-soft",
  links:
    "[&_a]:text-link [&_a]:hover:underline [&_strong]:font-semibold [&_strong]:text-ink-strong",
} as const

/** Markdown-lite text (**bold**, [label](href)) from the page data. */
export function Rich({ text }: { text: string }) {
  return <>{renderInline(text)}</>
}

/* ---------------------------------------------------------------- bento */

/** The bento tile surface: 44px squircle on paper-alt (owner, 2026-12-09). */
export const bento = "rounded-bento bg-paper-alt font-system squircle"
export const bentoPad = "p-7 md:p-8"

const linkCard =
  "group relative isolate flex h-full w-full flex-col transition-colors duration-300 ease-apple hover:bg-paper-sunk/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action motion-reduce:transition-none"

/** A whole-tile link: icon, title, short line, arrow line. */
export function LinkTile({
  href,
  icon,
  title,
  line,
  cta,
  className,
  external,
}: {
  href: string
  icon: GlyphName
  title: ReactNode
  line: ReactNode
  cta: string
  className?: string
  external?: boolean
}) {
  const inner = (
    <>
      <Glyph name={icon} />
      <h3 className={cn("mt-5", type.card)}>{title}</h3>
      <p className={cn("mt-3", type.body)}>{line}</p>
      <span
        aria-hidden
        className="mt-auto flex items-center gap-1.5 pt-8 text-[17px] leading-[1.24] font-semibold tracking-[-0.022em]"
      >
        {cta}
        {external ? <ArrowUpRight /> : <ArrowRight />}
      </span>
    </>
  )
  const classes = cn(bento, bentoPad, linkCard, className)
  return external ? (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={classes}
    >
      {inner}
    </a>
  ) : (
    <Link href={href} prefetch={false} className={classes}>
      {inner}
    </Link>
  )
}

/* --------------------------------------------------------------- assets */

/** The preview of one press asset at the asset's own look. */
export function AssetPreview({
  asset,
  className,
  iconSize = 128,
}: {
  asset: PressAsset
  className?: string
  iconSize?: number
}) {
  const kind = fileKind(asset.href)
  if (kind === "PNG") {
    return (
      <div
        className={cn(
          "flex aspect-video items-center justify-center bg-paper",
          className
        )}
      >
        <MacWallAppIcon size={iconSize} />
      </div>
    )
  }
  if (asset.preview) {
    return (
      <div className={cn("relative aspect-video bg-paper-sunk", className)}>
        {/* eslint-disable-next-line @next/next/no-img-element -- the download itself, shown as is */}
        <img
          src={asset.preview}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 size-full object-cover"
        />
      </div>
    )
  }
  return (
    <div
      aria-hidden
      className={cn(
        "relative flex aspect-video items-center justify-center bg-night-tile text-night-ink",
        className
      )}
    >
      <span className="flex size-14 items-center justify-center rounded-full bg-white/15">
        <HugeiconsIcon
          icon={PlayIcon}
          strokeWidth={1.5}
          className="ml-0.5 size-6"
        />
      </span>
    </div>
  )
}

/** "Download PNG" with the download glyph; a real `download` link. */
export function DownloadLink({
  asset,
  stretch = false,
  className,
}: {
  asset: PressAsset
  /** Make the whole parent (relative) tile the hit area. */
  stretch?: boolean
  className?: string
}) {
  const kind = fileKind(asset.href)
  return (
    <a
      href={asset.href}
      download
      aria-label={`Download ${asset.label} (${kind})`}
      className={cn(
        "inline-flex items-center gap-1.5 self-start text-[17px] leading-[1.24] tracking-[-0.022em] text-link hover:underline",
        stretch
          ? "after:absolute after:inset-0 after:rounded-bento after:squircle focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-4 focus-visible:after:outline-action"
          : "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action",
        className
      )}
    >
      <HugeiconsIcon
        icon={Download04Icon}
        strokeWidth={2}
        aria-hidden
        className="size-[1em]"
      />
      Download {kind}
    </a>
  )
}

/** One asset as a bento tile: preview on top, label, detail, download. */
export function AssetTile({
  asset,
  className,
  surface = "alt",
}: {
  asset: PressAsset
  className?: string
  surface?: "alt" | "paper"
}) {
  return (
    <div
      className={cn(
        "relative isolate flex h-full flex-col overflow-hidden rounded-bento font-system squircle",
        surface === "alt" ? "bg-paper-alt" : "bg-paper",
        className
      )}
    >
      <div className="p-3 pb-0">
        <AssetPreview
          asset={asset}
          className={cn(
            "rounded-[32px] squircle",
            surface === "paper" && fileKind(asset.href) === "PNG"
              ? "bg-paper-alt"
              : null
          )}
        />
      </div>
      <div className="flex flex-1 flex-col px-7 pt-6 pb-7 md:px-8 md:pb-8">
        <h3 className={type.card}>{asset.label}</h3>
        <p className={cn("mt-2", type.small, "text-ink-soft")}>
          {asset.detail}
        </p>
        <div className="mt-auto pt-5">
          <DownloadLink asset={asset} stretch />
        </div>
      </div>
    </div>
  )
}

/* ----------------------------------------------------------- fact sheet */

/** A fact table as an Apple spec list, with its caption under it. */
export function FactSheet({
  table,
  className,
}: {
  table: ContentTableBlock
  className?: string
}) {
  return (
    <div className={className}>
      <FactList
        facts={table.rows.map((row) => ({
          label: renderInline(row[0]),
          value: renderInline(row[1]),
        }))}
      />
      {table.caption ? (
        <p className={cn("mt-6", type.small, "text-ink-soft", type.links)}>
          {renderInline(table.caption)}
        </p>
      ) : null}
    </div>
  )
}

/* ------------------------------------------------------------ closing */

/**
 * The page's one closing ask, as the last bento card (owner, 2026-12-09:
 * "it should be as a card"): the press contact, with the support address.
 */
export function PressContactCard({
  data,
  className,
  surface = "alt",
}: {
  data: AboutData
  className?: string
  surface?: "alt" | "paper"
}) {
  return (
    <section
      aria-labelledby="press-contact-title"
      className={cn(
        "w-full rounded-bento px-6 py-14 text-center font-system squircle md:px-12 md:py-20",
        surface === "alt" ? "bg-paper-alt" : "bg-paper",
        className
      )}
    >
      <h2
        id="press-contact-title"
        className="mx-auto max-w-[24ch] text-[28px] leading-[1.143] font-semibold tracking-[0.007em] text-balance md:text-[40px] md:leading-[1.1] md:tracking-[0em]"
      >
        Interviews, more images or a fact check?
      </h2>
      <p className={cn("mx-auto mt-4 max-w-copy", type.intro)}>
        Email {data.supportEmail} with “Press” in the subject. The same address
        takes support, licenses and corrections.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
        <a
          href={data.pressMailto}
          className="inline-flex h-11 items-center justify-center rounded-full bg-action px-[22px] text-[17px] tracking-[-0.022em] text-white transition-colors duration-200 ease-apple hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action motion-reduce:transition-none"
        >
          Email the press contact
        </a>
        <Action href="/contact" variant="link" size="text">
          Other ways to reach us
          <ChevronRight />
        </Action>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------- lists */

/** Bullets with small round dots (owner, 2026-12-09: no hairline rows). */
export function Bullets({
  items,
  className,
}: {
  items: readonly ReactNode[]
  className?: string
}) {
  return (
    <ul className={cn("grid gap-3.5", className)}>
      {items.map((item, index) => (
        <li
          key={index}
          className={cn(
            "flex gap-3 text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-strong",
            type.links
          )}
        >
          <span
            aria-hidden
            className="mt-[0.62em] size-1.5 shrink-0 rounded-full bg-ink-strong/45"
          />
          <span className="min-w-0">{item}</span>
        </li>
      ))}
    </ul>
  )
}

/** The social and community links as small icon rows. */
export function SocialList({
  data,
  className,
}: {
  data: AboutData
  className?: string
}) {
  return (
    <ul className={cn("grid gap-3", className)}>
      {data.social.map((s) => (
        <li key={s.href}>
          <a
            href={s.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-3 rounded-sm text-[17px] leading-[1.24] tracking-[-0.022em] text-ink-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
          >
            {/* The network's own logo, never a Hugeicons glyph (owner, 2026-12-09). */}
            <Image
              src={`/brand/social/${socialGlyph(s.label)}.svg`}
              alt=""
              width={28}
              height={28}
              unoptimized
              className="size-7 shrink-0 rounded-full"
            />
            <span className="font-semibold">{s.label}</span>
            <span className="min-w-0 truncate text-ink-soft">{s.handle}</span>
            <ArrowUpRight className="ml-auto size-3.5 text-ink-soft transition-colors group-hover:text-ink-strong" />
          </a>
        </li>
      ))}
    </ul>
  )
}
