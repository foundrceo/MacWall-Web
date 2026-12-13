"use client"

import type { ReactNode } from "react"

import { TrackedLink } from "@/components/analytics/tracked-link"
import { MacWallAppIcon } from "@/components/brand/app-icon"
import { useMarketingPricing } from "@/components/pricing/pricing-context.client"
import { actionVariants } from "@/components/product/action"
import { CloseIcon } from "@/components/product/icons"
import { platformHideClass } from "@/components/product/on-platform"
import { SendToMacAction } from "@/components/product/send-to-mac.client"
import { macwallInstallerLatestPath } from "@/lib/macwall-site"
import { cn } from "@/lib/utils"

const CHECKOUT_HREF = "/api/checkout/create-session?offer=permanent"
const PRIMARY = actionVariants({ variant: "primary", size: "md" })
const SECONDARY = actionVariants({ variant: "secondary", size: "md" })

/**
 * The one floating MacWall bar of the site (owner, 2026-12-09: "keep one
 * only"): a rounded pill with the app icon and one line on the left, then
 * Download (Send to Mac on phones) and Get Pro, then a close button. No
 * price or fine print. Used by the gallery's sticky bar and the wallpaper
 * purchase popup, so both look the same; they never show at once.
 *
 * Props:
 *   title             the one line, e.g. "Want this one on your desktop?"
 *   downloadLocation  analytics location for Download / Send to Mac
 *   buyLocation       analytics location for Get Pro
 *   onDismiss         the close button
 *   onAction          called after a Download or Get Pro click
 *   role / label      landmark for the bar (dialog for the popup)
 */
export function MacWallBar({
  title,
  downloadLocation,
  buyLocation,
  onDismiss,
  onAction,
  role = "region",
  label = "Get MacWall",
  className,
}: {
  title: ReactNode
  downloadLocation: string
  buyLocation: string
  onDismiss: () => void
  onAction?: () => void
  role?: "region" | "dialog"
  label?: string
  className?: string
}) {
  const pricing = useMarketingPricing()
  return (
    <aside
      role={role}
      aria-label={label}
      className={cn(
        "pointer-events-auto flex w-full max-w-[40rem] flex-wrap items-center gap-x-3 gap-y-3 rounded-[28px] bg-paper/90 squircle p-3 font-system shadow-[0_20px_60px_-15px_rgb(0_0_0/0.35)] ring-1 ring-line-soft squircle sm:flex-nowrap sm:rounded-full sm:py-2 sm:pr-2 sm:pl-2 pointer-fine:bg-paper/80 pointer-fine:backdrop-blur-xl pointer-fine:backdrop-saturate-[1.8]",
        className
      )}
    >
      <MacWallAppIcon size={40} className="shrink-0" alt="" />
      <p className="min-w-0 flex-1 truncate text-left text-[15px] leading-[1.33] font-semibold tracking-[-0.016em] text-ink-strong">
        {title}
      </p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss"
        className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-ink-soft transition-colors duration-200 hover:bg-paper-sunk hover:text-ink-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action sm:order-last"
      >
        <CloseIcon className="size-4" />
      </button>
      <div className="flex w-full shrink-0 items-center gap-2 sm:w-auto">
        <TrackedLink
          href={macwallInstallerLatestPath}
          eventName="download_click"
          metadata={{ location: downloadLocation }}
          onClick={onAction}
          className={cn(
            SECONDARY,
            "max-sm:flex-1",
            platformHideClass("desktop")
          )}
        >
          Download
        </TrackedLink>
        <SendToMacAction
          location={downloadLocation}
          variant="secondary"
          className={cn("max-sm:flex-1", platformHideClass("mobile"))}
        >
          Send to Mac
        </SendToMacAction>
        <TrackedLink
          href={CHECKOUT_HREF}
          eventName="pricing_click"
          metadata={{ location: buyLocation }}
          external
          ariaLabel={pricing.buyProAria}
          onClick={onAction}
          className={cn(PRIMARY, "max-sm:flex-1")}
        >
          {pricing.getProCta}
        </TrackedLink>
      </div>
    </aside>
  )
}
