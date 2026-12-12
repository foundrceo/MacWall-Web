import type { SVGProps } from "react"

import { cn } from "@/lib/utils"

/**
 * Compare-page marks: a check for "yes" and a dash for "no / not stated",
 * as on Apple's compare pages. Decorative (the cell's words carry the
 * meaning), so they are always aria-hidden.
 */

export function CheckGlyph({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable={false}
      className={cn("size-5 shrink-0", className)}
      {...props}
    >
      <path d="m4.5 10.5 3.5 3.5 7.5-8" />
    </svg>
  )
}

export function DashGlyph({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      aria-hidden
      focusable={false}
      className={cn("size-5 shrink-0", className)}
      {...props}
    >
      <path d="M5 10h10" />
    </svg>
  )
}

/** Which mark, if any, a comparison cell gets. The words always stay. */
export function cellMark(text: string): "yes" | "no" | null {
  const plain = text.trim()
  if (/^Yes\b/.test(plain)) return "yes"
  if (/^(No(,|$)|No Mac version|Not stated)/.test(plain)) return "no"
  return null
}
