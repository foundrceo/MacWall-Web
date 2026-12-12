import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

/**
 * Show something only on some visitor platforms, with no flash and no client
 * JS: components/platform/visitor-platform-script.tsx tags <html> with
 * `data-platform` ("mac" | "desktop-other" | "mobile") before first paint,
 * and the `platform-*` variants in styles/product-theme.css hide by it.
 * The rules:
 *
 * - "mac":      desktop Macs, crawlers, and visitors with scripts off.
 * - "not-mac":  Windows, Linux, phones, tablets (never when scripts are off).
 * - "mobile":   phones and tablets (iPads included), and `?send=1`.
 * - "desktop":  everything except phones and tablets.
 *
 * Props:
 *   only       which platforms see it
 *   as         wrapper element, "div" (default) or "span"
 *   className  extra classes for the wrapper. The wrapper is `display:
 *              contents` by default, so it never changes layout; pass a
 *              display class to override.
 *
 * To hide an element you already render (and keep its own display), put
 * `platformHideClass(only)` on it instead of wrapping it.
 */
export type Platform = "mac" | "not-mac" | "mobile" | "desktop"

const HIDE: Record<Platform, string> = {
  mac: "platform-other:hidden!",
  "not-mac": "platform-mac:hidden! platform-unknown:hidden!",
  mobile: "platform-not-mobile:hidden!",
  desktop: "platform-mobile:hidden!",
}

/** Hide-only classes: the element shows only on `only`. */
export function platformHideClass(only: Platform): string {
  return HIDE[only]
}

export function OnPlatform({
  only,
  as: Tag = "div",
  className,
  children,
}: {
  only: Platform
  as?: "div" | "span"
  className?: string
  children: ReactNode
}) {
  return (
    <Tag data-on-platform={only} className={cn("contents", className, HIDE[only])}>
      {children}
    </Tag>
  )
}
