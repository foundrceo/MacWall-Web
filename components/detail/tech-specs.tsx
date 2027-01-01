import Link from "next/link"
import type { ReactNode } from "react"

import { Action } from "@/components/product/action"
import { Container, Section } from "@/components/product/layout"
import { SectionTitle } from "@/components/product/section-title"
import { Stat } from "@/components/product/stat"
import { formatFileSize, formatLoopDuration } from "@/lib/public-catalog/format"
import type { PublicWallpaper } from "@/lib/public-catalog/types"
import {
  accessedLabel,
  displayResolutionLabel,
  MAC_DISPLAY_SPECS_ACCESSED,
} from "@/lib/seo/mac-displays"
import { macFitLabel } from "@/lib/seo/wallpaper-detail-copy"
import type { WallpaperDetailContent } from "@/lib/seo/wallpaper-detail-content"
import type { WallpaperDetailLinks } from "@/lib/seo/wallpaper-detail-links"
import { cn } from "@/lib/utils"

import { Chip, ChipList } from "./chips"

/**
 * Apple's tech-specs format for one wallpaper: a left-aligned "Tech specs"
 * title, then full-width rows split by hairlines, the row name on the left
 * and its facts on the right. Rows without data are left out, so a sparse
 * wallpaper still reads cleanly.
 */
export function TechSpecs({
  wallpaper,
  content,
  links,
  categoryLabel,
  categoryHref,
  source,
}: {
  wallpaper: PublicWallpaper
  content: WallpaperDetailContent
  links: WallpaperDetailLinks
  categoryLabel: string
  categoryHref: string
  source: string | null
}) {
  const hasLoop = wallpaper.durationSeconds > 0
  const hasSize = wallpaper.fileSizeBytes > 0
  const hasVideoFacts = Boolean(content.resolutionLabel) || hasLoop || hasSize

  return (
    <Section
      tone="light"
      aria-labelledby="tech-specs"
      id="specs"
      className="scroll-mt-[52px]"
    >
      <SectionTitle id="tech-specs" title="Tech specs" />
      <Container width="wide" className="mt-10 font-system md:mt-14">
        {hasVideoFacts ? (
          <SpecRow title="Video">
            <div className="grid grid-cols-2 gap-x-8 gap-y-8 lg:grid-cols-3">
              {content.resolutionLabel ? (
                <Stat
                  value={content.qualityLabel ?? content.resolutionLabel}
                  caption={
                    content.qualityLabel
                      ? `Catalog label, recorded at ${content.resolutionLabel}`
                      : "Recorded size"
                  }
                />
              ) : null}
              {hasLoop ? (
                <Stat
                  value={formatLoopDuration(wallpaper.durationSeconds)}
                  caption="Loop"
                />
              ) : null}
              {hasSize ? (
                <Stat
                  value={formatFileSize(wallpaper.fileSizeBytes)}
                  caption="Download size"
                />
              ) : null}
            </div>
          </SpecRow>
        ) : null}

        <SpecRow title="Category">
          <Action href={categoryHref} variant="link" chevron>
            {categoryLabel}
          </Action>
        </SpecRow>

        {source ? (
          <SpecRow title="Source">
            <p className="text-[17px] leading-[1.47] tracking-[-0.022em]">
              {source}
            </p>
          </SpecRow>
        ) : null}

        {content.fits.length > 0 ? (
          <SpecRow title="Fits these Macs" titleId="wallpaper-fits">
            <div className="-mx-1 overflow-x-auto px-1">
              <table className="w-full min-w-[20rem] border-collapse text-left text-[14px] leading-[1.43] tracking-[-0.016em] md:text-[17px] md:leading-[1.47] md:tracking-[-0.022em]">
                <thead>
                  <tr className="text-[12px] leading-[1.34] tracking-[-0.01em] text-ink-soft md:text-[14px]">
                    <th scope="col" className="pr-4 pb-3 font-semibold">
                      Mac
                    </th>
                    <th scope="col" className="pr-4 pb-3 font-semibold">
                      Screen
                    </th>
                    <th scope="col" className="pb-3 font-semibold">
                      {content.resolutionLabel} loop
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {content.fits.map((row) => (
                    <tr key={row.display.id} className="border-t border-line">
                      <th scope="row" className="py-3 pr-4 font-normal">
                        {row.href ? (
                          <Link
                            href={row.href}
                            prefetch={false}
                            className="text-link hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
                          >
                            {row.display.shortName}
                          </Link>
                        ) : (
                          row.display.shortName
                        )}
                      </th>
                      <td className="py-3 pr-4 text-ink-soft tabular-nums">
                        {displayResolutionLabel(row.display)}
                      </td>
                      <td
                        className={cn(
                          "py-3",
                          row.fits
                            ? "font-semibold text-ink-strong"
                            : "text-ink-soft"
                        )}
                      >
                        {macFitLabel(row)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-fine text-ink-soft">
              Screen resolutions from Apple&apos;s tech specs, read{" "}
              {accessedLabel(MAC_DISPLAY_SPECS_ACCESSED)}. The loop&apos;s size is
              the one recorded at upload. Upscaled is how much a loop of that
              size is enlarged to cover the screen.
            </p>
          </SpecRow>
        ) : null}

        {links.tags.length > 0 ? (
          <SpecRow title="Themes">
            {/* Tags that name a collection lead to it; filtered ?tag= views
                are noindex, so other tags stay text. */}
            <ChipList label="Themes">
              {links.tags.map((tag) => (
                <li key={tag.label}>
                  <Chip href={tag.href}>{tag.label}</Chip>
                </li>
              ))}
            </ChipList>
          </SpecRow>
        ) : null}

        {links.colors.length > 0 ? (
          <SpecRow title="Colours">
            <ul aria-label="Colours" className="flex flex-wrap gap-x-8 gap-y-6">
              {links.colors.map((color) => {
                const swatch = (linked: boolean) => (
                  <>
                    <span
                      aria-hidden
                      className="block size-9 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.12)]"
                      style={{ backgroundColor: color.hex }}
                    />
                    <span
                      className={cn(
                        "mt-2 block text-[14px] leading-[1.29] tracking-[-0.016em]",
                        linked && "text-link group-hover:underline"
                      )}
                    >
                      {color.name}
                    </span>
                    <span className="block text-[12px] leading-[1.34] tracking-[-0.01em] text-ink-soft uppercase tabular-nums">
                      {color.hex}
                    </span>
                  </>
                )
                return (
                  <li key={color.hex}>
                    {color.href ? (
                      <Link
                        href={color.href}
                        prefetch={false}
                        title={`${color.collectionName} live wallpapers`}
                        className="group block rounded-[10px] text-ink-strong focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-action"
                      >
                        {swatch(true)}
                      </Link>
                    ) : (
                      <span className="block text-ink-strong">{swatch(false)}</span>
                    )}
                  </li>
                )
              })}
            </ul>
          </SpecRow>
        ) : null}

        {links.collections.length > 0 ? (
          <SpecRow title="In collections">
            <ChipList label="Collections">
              {links.collections.map(({ collection, href }) => (
                <li key={collection.slug}>
                  <Chip href={href}>{collection.name} wallpapers</Chip>
                </li>
              ))}
            </ChipList>
          </SpecRow>
        ) : null}
      </Container>
    </Section>
  )
}

function SpecRow({
  title,
  titleId,
  children,
}: {
  title: string
  titleId?: string
  children: ReactNode
}) {
  return (
    <div className="grid gap-5 border-t border-line py-8 md:grid-cols-[minmax(0,1fr)_minmax(0,3fr)] md:gap-8 md:py-10">
      <h3
        id={titleId}
        className="text-[21px] leading-[1.19] font-semibold tracking-[0.011em] md:text-[24px] md:leading-[1.17] md:tracking-[0.009em]"
      >
        {title}
      </h3>
      <div className="min-w-0">{children}</div>
    </div>
  )
}
