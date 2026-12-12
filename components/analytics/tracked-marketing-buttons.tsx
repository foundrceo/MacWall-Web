"use client"

import type { MouseEvent, ReactNode } from "react"

import { TrackedLink } from "@/components/analytics/tracked-link"

/**
 * Download and pricing links that log `download_click` / `pricing_click`
 * with a `location`. They carry no look of their own: callers pass the
 * classes (usually `actionVariants(...)` from components/product/action).
 */

type TrackedButtonProps = Readonly<{
  href: string
  children: ReactNode
  className?: string
  location: string
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void
}>

export function TrackedDownloadButton({
  href,
  children,
  className,
  location,
  onClick,
}: TrackedButtonProps) {
  return (
    <TrackedLink
      href={href}
      className={className}
      eventName="download_click"
      metadata={{ location }}
      onClick={onClick}
    >
      {children}
    </TrackedLink>
  )
}

export function TrackedPricingButton({
  href,
  children,
  className,
  location,
  ariaLabel,
  external,
  onClick,
}: TrackedButtonProps &
  Readonly<{
    external?: boolean
    ariaLabel?: string
  }>) {
  const isExternal =
    external ??
    (href.startsWith("http") ||
      href.startsWith("mailto:") ||
      href.startsWith("/api/"))

  return (
    <TrackedLink
      href={href}
      className={className}
      eventName="pricing_click"
      metadata={{ location }}
      external={isExternal}
      ariaLabel={ariaLabel}
      onClick={onClick}
    >
      {children}
    </TrackedLink>
  )
}
