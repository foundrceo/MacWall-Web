"use client"

import { TrackedLink } from "@/components/analytics/tracked-link"
import { actionVariants } from "@/components/product/action"
import { ChevronRightIcon } from "@/components/product/icons"
import { platformHideClass } from "@/components/product/on-platform"
import { Price } from "@/components/product/price.client"
import { SendToMacAction } from "@/components/product/send-to-mac.client"
import { LICENSE_MIN_MACS } from "@/lib/ai/price-facts"
import { trackSiteEventClient } from "@/lib/analytics/client"
import {
  macwallCatalog,
  macwallInstallerLatestPath,
  macwallMinimumMacOSVersion,
  macwallTrial,
} from "@/lib/macwall-site"
import { cn } from "@/lib/utils"

/** Where the CTA sits on the page, sent with every click. */
export type ArticleCtaPosition = "mid_article" | "end_article"

/**
 * The in-article download prompt for blog posts and FAQ answers, placed
 * after the first section, as an Apple tile. Analytics (never rename): the
 * download pill sends `download_click` with `{ location: "<pageType>_<position>",
 * slug, position, page_type }` plus `cta_click` `{ …, target: "download" }`,
 * and "See pricing" sends `cta_click` `{ …, target: "pricing" }`. Visitors
 * who aren't on a Mac get "Send to my Mac" (same location) instead of the
 * download, like GetMacWall. The price is the visitor's regional one,
 * struck through against the regular price during a sale.
 */
export function ArticleCta({
  slug,
  pageType,
  position = "mid_article",
}: {
  slug: string
  /** "blog", "faq"… */
  pageType: string
  position?: ArticleCtaPosition
}) {
  const metadata = { slug, position, page_type: pageType }
  const location = `${pageType}_${position}`

  return (
    <aside
      aria-label="Try MacWall"
      className="rounded-tile bg-paper-alt px-6 py-9 text-center font-system squircle md:px-12 md:py-11"
    >
      <p className="text-[24px] leading-[1.1667] font-semibold tracking-[0.009em] text-balance text-ink-strong md:text-[28px] md:leading-[1.143] md:tracking-[0.007em]">
        Put a live wallpaper on your Mac
      </p>
      <p className="mx-auto mt-3 max-w-[30rem] text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-soft">
        MacWall has a catalog of {macwallCatalog.liveCountLabel} live wallpaper entries,
        most labeled 4K, for your desktop, and the Lock Screen from macOS 26, with synced
        lyrics and the Notch Hub included. Free for {macwallTrial.days} days, then{" "}
        <Price offer="permanent" className="text-ink-strong" /> once for{" "}
        {LICENSE_MIN_MACS} Macs.
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-x-7 gap-y-4">
        <TrackedLink
          href={macwallInstallerLatestPath}
          eventName="download_click"
          metadata={{ location, ...metadata }}
          onClick={() =>
            trackSiteEventClient("cta_click", {
              ...metadata,
              target: "download",
            })
          }
          className={cn(
            actionVariants({ variant: "primary", size: "md" }),
            platformHideClass("mac")
          )}
        >
          Download for Mac
        </TrackedLink>
        <SendToMacAction
          location={location}
          className={platformHideClass("not-mac")}
        />
        <TrackedLink
          href="/pricing"
          eventName="cta_click"
          metadata={{ ...metadata, target: "pricing" }}
          className={cn(
            actionVariants({ variant: "link", size: "text" }),
            "gap-1"
          )}
        >
          See pricing
          <ChevronRightIcon className="size-[0.7em]" />
        </TrackedLink>
      </div>
      <p className="mt-5 text-[12px] leading-[1.34] tracking-[-0.01em] text-ink-soft">
        Needs {macwallMinimumMacOSVersion} or later. No card for the trial.
      </p>
    </aside>
  )
}
