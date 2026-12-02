"use client"

import { usePathname } from "next/navigation"
import { useSyncExternalStore, type ReactNode } from "react"

import { isPrivateAdPixelUrl } from "@/lib/analytics/ad-pixel-privacy"

/**
 * Skip ad/affiliate pixels on admin, legal, and docs: they burn third-party
 * requests and inflate analytics without conversion value.
 */
function isMarketingPath(pathname: string | null): boolean {
  if (!pathname) return false
  if (pathname.startsWith("/admin")) return false
  if (pathname.startsWith("/legal")) return false
  if (pathname.startsWith("/docs")) return false
  if (pathname.startsWith("/learn")) return false
  if (pathname.startsWith("/api")) return false
  // The share-image source page is captured by a headless browser.
  if (pathname.startsWith("/og-render")) return false
  return true
}

export function MarketingOnlyScripts({
  children,
}: Readonly<{ children: ReactNode }>) {
  const pathname = usePathname()
  if (!isMarketingPath(pathname)) return null
  return <>{children}</>
}

function subscribeToHistory(onChange: () => void): () => void {
  window.addEventListener("popstate", onChange)
  return () => window.removeEventListener("popstate", onChange)
}

const readSearch = () => window.location.search
const readServerSearch = () => null

/**
 * Keeps ad pixels off pages whose URL carries a license key, email or token.
 * Renders nothing on the server, so the decision always uses the real URL.
 */
export function PublicUrlOnly({ children }: Readonly<{ children: ReactNode }>) {
  const pathname = usePathname()
  const search = useSyncExternalStore(
    subscribeToHistory,
    readSearch,
    readServerSearch
  )
  if (!pathname || search === null) return null
  if (isPrivateAdPixelUrl(pathname, search)) return null
  return <>{children}</>
}
