import Link from "next/link"

import { HeartIcon } from "@/components/detail/icons"
import { ReportButton } from "@/components/detail/report-button.client"
import { SetOnMac } from "@/components/detail/set-on-mac.client"
import { ShareButton } from "@/components/detail/share-button.client"
import { WallpaperPlayer } from "@/components/detail/wallpaper-player.client"
import { Container } from "@/components/product/layout"
import { PageHeader } from "@/components/product/page-header"
import { Em } from "@/components/product/story-header"
import { formatLikeCount } from "@/lib/public-catalog/format"
import type { PublicWallpaper } from "@/lib/public-catalog/types"
import { wallpaperDetailPath } from "@/lib/public-catalog/urls"
import { wallpaperImageAlt } from "@/lib/public-catalog/wallpaper-alt"
import type { WallpaperDetailContent } from "@/lib/seo/wallpaper-detail-content"

/**
 * The wallpaper's opening, like a product hero: the category as eyebrow,
 * the page's h1 ("{Name} Live Wallpaper for Mac", the suffix muted), the
 * quality / loop / credit line, the actions (Set on Mac or Download free,
 * Send to my Mac elsewhere, and Share), then the film itself on the wide
 * column with its likes and Report under it, and the overview.
 */
export function DetailHero({
  wallpaper,
  content,
  categoryLabel,
  categoryHref,
  shareUrl,
}: {
  wallpaper: PublicWallpaper
  content: WallpaperDetailContent
  categoryLabel: string
  categoryHref: string
  shareUrl: string
}) {
  return (
    <PageHeader
      id="wallpaper-title"
      size="title"
      eyebrow={
        <Link
          href={categoryHref}
          prefetch={false}
          className="rounded-sm hover:text-link focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
        >
          {categoryLabel}
        </Link>
      }
      title={
        <>
          {wallpaper.name}
          <span className="text-ink-faint">{content.headingSuffix}</span>
        </>
      }
      meta={content.metaLine.length > 0 ? content.metaLine.join(" · ") : null}
      actions={
        <>
          <SetOnMac
            wallpaperId={wallpaper.id}
            wallpaperName={wallpaper.name}
            sharePath={wallpaperDetailPath(wallpaper)}
          />
          <ShareButton url={shareUrl} title={wallpaper.name} />
        </>
      }
      media={
        <div>
          <div className="overflow-hidden rounded-tile bg-black squircle">
            <WallpaperPlayer
              src={wallpaper.videoUrl}
              poster={wallpaper.thumbUrl}
              title={wallpaper.name}
              posterAlt={wallpaperImageAlt(wallpaper)}
            />
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 font-system text-[14px] leading-[1.43] tracking-[-0.016em] text-ink-soft md:mt-5">
            <span className="inline-flex items-center gap-1.5">
              <HeartIcon className="size-[15px]" />
              {formatLikeCount(wallpaper.likeCount)} likes
            </span>
            <ReportButton
              wallpaperId={wallpaper.id}
              wallpaperName={wallpaper.name}
            />
          </div>
        </div>
      }
    >
      <Container width="copy" className="mt-14 text-center font-system md:mt-20">
        <p className="text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-soft md:text-[21px] md:leading-[1.381] md:tracking-[0.011em]">
          <Em>{content.lead}</Em>
          {content.detail ? <> {content.detail}</> : null}
        </p>
      </Container>
    </PageHeader>
  )
}
