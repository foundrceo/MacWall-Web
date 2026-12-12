import { cva, type VariantProps } from "class-variance-authority"
import Link from "next/link"
import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

import { PlusIcon } from "./icons"

/**
 * Apple's card surface: a 28px squircle tile. Use "paper" tiles on alt
 * (#f5f5f7) bands, "alt" tiles on white bands, "night" tiles on dark bands
 * (a night tile also turns on the `on-dark:` variant for its children).
 *
 * Props:
 *   tone      "paper" | "alt" (default) | "night"
 *   padding   "none" | "sm" (24px) | "md" (32px, default) | "lg" (40→56px)
 *   href      makes the whole tile a link (next/link, no prefetch) with a
 *             subtle hover lift; keep interactive children out of it
 *   label     accessible name for a linked tile when its text isn't enough
 *   plus      bottom-right round "+" slot. `true` draws the decorative "+"
 *             glyph (use with href: the tile itself is the link). A node
 *             (e.g. a dialog trigger button) is rendered in the slot as is,
 *             for tiles without href.
 *   as        element for non-link tiles: "div" (default) | "article" | "li"
 *   className extra classes (sizes, min-heights, grid placement)
 */
const tileVariants = cva(
  "relative isolate flex flex-col overflow-hidden rounded-tile font-system squircle",
  {
    variants: {
      tone: {
        paper: "bg-paper text-ink-strong",
        alt: "bg-paper-alt text-ink-strong",
        night: "bg-night-tile text-night-ink",
      },
      padding: {
        none: "",
        sm: "p-6",
        md: "p-7 md:p-8",
        lg: "p-8 md:p-12 lg:p-14",
      },
    },
    defaultVariants: { tone: "alt", padding: "md" },
  }
)

export type TileProps = VariantProps<typeof tileVariants> & {
  href?: string
  label?: string
  plus?: ReactNode | true
  as?: "div" | "article" | "li"
  className?: string
  children: ReactNode
}

function PlusGlyph({ night }: { night: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-9 items-center justify-center rounded-full transition-colors duration-200 ease-apple motion-reduce:transition-none",
        night
          ? "bg-night-ink text-night group-hover:bg-white"
          : "bg-ink-strong/90 text-white group-hover:bg-black"
      )}
    >
      <PlusIcon className="size-4" />
    </span>
  )
}

export function Tile({
  tone,
  padding,
  href,
  label,
  plus,
  as: Tag = "div",
  className,
  children,
}: TileProps) {
  const night = tone === "night"
  const plusSlot = plus ? (
    <div className="pointer-events-none absolute right-5 bottom-5 z-10 md:right-6 md:bottom-6 [&>*]:pointer-events-auto">
      {plus === true ? <PlusGlyph night={night} /> : plus}
    </div>
  ) : null
  const classes = cn(
    tileVariants({ tone, padding }),
    plus ? "pb-20 md:pb-[5.5rem]" : null,
    className
  )

  if (href) {
    return (
      <Link
        href={href}
        prefetch={false}
        aria-label={label}
        data-tone={night ? "dark-tile" : undefined}
        className={cn(
          classes,
          "group transition-[box-shadow,translate] duration-300 ease-apple hover:shadow-[0_12px_36px_-12px_rgb(0_0_0/0.22)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-action motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none",
          night && "focus-visible:outline-link-night"
        )}
      >
        {children}
        {plusSlot}
      </Link>
    )
  }

  return (
    <Tag data-tone={night ? "dark-tile" : undefined} className={classes}>
      {children}
      {plusSlot}
    </Tag>
  )
}
