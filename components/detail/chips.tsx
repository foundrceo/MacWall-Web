import Link from "next/link"
import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

/**
 * Small rounded pills for themes and collections on a wallpaper page. A chip
 * with an href is a link (light grey, darkens on hover); one without is
 * plain text in an outlined pill, so it never looks clickable.
 */
export function Chip({
  href,
  title,
  className,
  children,
}: {
  href?: string | null
  title?: string
  className?: string
  children: ReactNode
}) {
  const base =
    "inline-flex min-h-9 items-center gap-2 rounded-full px-4 py-1.5 font-system text-[14px] leading-[1.29] tracking-[-0.016em]"
  if (href) {
    return (
      <Link
        href={href}
        prefetch={false}
        title={title}
        className={cn(
          base,
          "bg-paper-alt text-ink-strong transition-colors duration-200 ease-apple hover:bg-paper-sunk focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action motion-reduce:transition-none",
          className
        )}
      >
        {children}
      </Link>
    )
  }
  return (
    <span
      title={title}
      className={cn(base, "border border-line text-ink-soft", className)}
    >
      {children}
    </span>
  )
}

export function ChipList({
  label,
  children,
  className,
}: {
  label?: string
  children: ReactNode
  className?: string
}) {
  return (
    <ul aria-label={label} className={cn("flex flex-wrap gap-2.5", className)}>
      {children}
    </ul>
  )
}
