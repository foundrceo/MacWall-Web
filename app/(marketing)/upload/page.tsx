import type { Metadata } from "next"

import { UploadWallpaperForm } from "@/components/upload/upload-wallpaper-form"
import { MarketingRail } from "@/components/macwall-marketing/marketing-rail"
import {
  GALLERY_SUBTITLE_AFTER_TITLE_CLASS,
  GALLERY_TEXT_SECONDARY_CLASS,
} from "@/lib/public-catalog/chrome"
import { WALLPAPER_DISPLAY_HEADING_CLASS } from "@/lib/public-catalog/typography"
import { macwall } from "@/lib/macwall-site"
import { createSimplePageMetadata } from "@/lib/seo/create-page-metadata"
import { cn } from "@/lib/utils"

const PAGE_TITLE = "Upload a wallpaper"
const PAGE_DESCRIPTION = `Submit a live wallpaper to the ${macwall.name} catalog. MP4, MOV, or M4V. Every upload is reviewed before it is published.`

export const metadata: Metadata = createSimplePageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/upload",
  markdownAlternate: false,
})

export default function UploadWallpaperPage() {
  const siteKey = process.env.TURNSTILE_SITE_KEY?.trim() || ""
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim() || ""
  const turnstileSiteKey = siteKey && secret ? siteKey : null

  return (
    <MarketingRail innerClassName="min-h-[70vh]">
      <header className="mx-auto max-w-3xl pb-6">
        <h1 className={WALLPAPER_DISPLAY_HEADING_CLASS}>{PAGE_TITLE}</h1>
        <p
          className={cn(
            GALLERY_SUBTITLE_AFTER_TITLE_CLASS,
            "max-w-2xl text-[15px] leading-[1.6] sm:text-[16px]",
            GALLERY_TEXT_SECONDARY_CLASS
          )}
        >
          Share a loop you made. It stays pending until a reviewer approves it,
          then it shows up in the catalog the same way every other wallpaper
          does.
        </p>
      </header>
      <UploadWallpaperForm turnstileSiteKey={turnstileSiteKey} />
    </MarketingRail>
  )
}
