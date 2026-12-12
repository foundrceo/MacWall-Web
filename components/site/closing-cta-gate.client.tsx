"use client"

import { usePathname } from "next/navigation"
import type { ReactNode } from "react"

/**
 * Renders its server-rendered children except on the listed pages. The
 * layout can't read the pathname, so this one small island does; the
 * closing CTA itself stays server HTML.
 */
export function ClosingCtaGate({
  hiddenOn,
  hiddenUnder,
  children,
}: Readonly<{
  /** Exact pathnames. */
  hiddenOn: readonly string[]
  /** Path prefixes, e.g. "/alternatives/". */
  hiddenUnder: readonly string[]
  children: ReactNode
}>) {
  const pathname = usePathname() ?? ""
  const hidden =
    hiddenOn.includes(pathname) ||
    hiddenUnder.some((prefix) => pathname.startsWith(prefix))
  return hidden ? null : children
}
