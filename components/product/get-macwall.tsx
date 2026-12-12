import type { VariantProps } from "class-variance-authority"
import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

import type { actionVariants } from "./action"
import { platformHideClass } from "./on-platform"
import { SendToMacAction } from "./send-to-mac.client"
import { DownloadAction } from "./tracked-action"

/**
 * The one "get MacWall" CTA that does the right thing per platform, with no
 * flash: Macs (and crawlers, and visitors with scripts off) get the
 * DownloadAction pill (`download_click` + pixels); phones, tablets and
 * Windows get "Send to my Mac", which opens the email-the-link dialog
 * (send-to-mac.client.tsx). Both are in the HTML; the platform variants
 * hide one before paint (see on-platform.tsx).
 *
 * Props:
 *   location        analytics location for both halves (never rename one)
 *   variant, size   Action look, default primary md
 *   className       classes for both pills
 *   children        Mac label, default "Download"
 *   sendLabel       non-Mac label, default "Send to my Mac"
 *   chevron         trailing ">" on the Mac pill (text-link variants)
 *   shareUrl, wallpaperName, wallpaperPath   passed to the send form
 */
export function GetMacWall({
  location,
  variant = "primary",
  size = "md",
  className,
  children = "Download",
  sendLabel = "Send to my Mac",
  chevron,
  shareUrl,
  wallpaperName,
  wallpaperPath,
}: VariantProps<typeof actionVariants> & {
  location: string
  className?: string
  children?: ReactNode
  sendLabel?: ReactNode
  chevron?: boolean
  shareUrl?: string
  wallpaperName?: string
  wallpaperPath?: string
}) {
  return (
    <>
      <DownloadAction
        location={location}
        variant={variant}
        size={size}
        chevron={chevron}
        className={cn(className, platformHideClass("mac"))}
      >
        {children}
      </DownloadAction>
      <SendToMacAction
        location={location}
        variant={variant}
        size={size}
        shareUrl={shareUrl}
        wallpaperName={wallpaperName}
        wallpaperPath={wallpaperPath}
        className={cn(className, platformHideClass("not-mac"))}
      >
        {sendLabel}
      </SendToMacAction>
    </>
  )
}
