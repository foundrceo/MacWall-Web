import type { ReactNode } from "react"

import { ChevronRightIcon } from "@/components/product/icons"
import { Tile } from "@/components/product/tile"
import { formatTileDateCurated } from "@/lib/blog/tile-copy"
import { blogTilePoster } from "@/lib/blog/tile-media"
import { BLOG_CATEGORY_LABELS, type BlogArticle } from "@/lib/content/types"
import { cn } from "@/lib/utils"

import { BlogThumb } from "./blog-thumb"

export type BlogTileArticle = Pick<
  BlogArticle,
  | "slug"
  | "category"
  | "publishedAt"
  | "title"
  | "headline"
  | "excerpt"
  | "description"
  | "readMinutes"
>

type HeadingLevel = "h2" | "h3" | "h4"

/**
 * Grid tiles: a third of the row on desktop, half on tablets. Phones show
 * them full width but ask for 48vw, so they take the 640 copy (1.9 pixels per
 * point) and not the 1200: 63 covers are 1.6 MB instead of 5.6.
 */
const GRID_SIZES = "(min-width: 1068px) 400px, (min-width: 734px) 45vw, 48vw"

/**
 * A grid of tiles (`<ul>`): 1 column on phones, 2 from 734px, `columns` from
 * 1068px. Children should be <li> elements (the tile components below
 * render their own).
 */
export function TileGrid({
  columns = 3,
  label,
  className,
  children,
}: {
  columns?: 2 | 3
  label?: string
  className?: string
  children: ReactNode
}) {
  return (
    <ul
      aria-label={label}
      className={cn(
        "grid grid-cols-1 gap-5 sm:grid-cols-2 md:gap-6",
        columns === 3 && "lg:grid-cols-3",
        className
      )}
    >
      {children}
    </ul>
  )
}

/**
 * A blog post as a newsroom tile: cover on top, category eyebrow, headline,
 * date. `lead` makes the big opening tile of the blog index (picture left,
 * text right from 1068px, with the excerpt).
 */
export function BlogTile({
  article,
  headingAs: Heading = "h3",
  tone = "alt",
  lead = false,
  priority = false,
  titleField = "title",
  excerpt = lead,
}: {
  article: BlogTileArticle
  /** Which title to show: the short `title` (index) or the `headline`. */
  titleField?: "title" | "headline"
  headingAs?: HeadingLevel
  tone?: "paper" | "alt"
  lead?: boolean
  priority?: boolean
  /** Show the post's excerpt under the title (default: lead tile only). */
  excerpt?: boolean
}) {
  const poster = blogTilePoster(article.slug, article.category, "tile")
  const date = formatTileDateCurated(article.publishedAt)
  const category = BLOG_CATEGORY_LABELS[article.category]

  return (
    <li className={cn("min-w-0", lead && "sm:col-span-full")}>
      <Tile
        href={`/blog/${article.slug}`}
        tone={tone}
        padding="none"
        className={cn("h-full", lead && "lg:grid lg:grid-cols-[1.6fr_1fr]")}
      >
        <BlogThumb
          src={poster}
          priority={priority}
          sizes={lead ? "(min-width: 1068px) 760px, 88vw" : GRID_SIZES}
          className={cn(lead && "lg:aspect-auto lg:h-full lg:min-h-[420px]")}
        />
        <div
          className={cn(
            "flex flex-1 flex-col p-6 md:p-7",
            lead && "lg:justify-center lg:p-12"
          )}
        >
          <p className="text-[12px] leading-[1.34] font-semibold tracking-[0.04em] text-ink-soft uppercase">
            {category} · {article.readMinutes} min read
          </p>
          <Heading
            className={cn(
              "mt-2 font-semibold text-balance",
              lead
                ? "text-[24px] leading-[1.1667] tracking-[0.009em] md:text-[28px] md:leading-[1.143] md:tracking-[0.007em] lg:text-[32px] lg:leading-[1.125] lg:tracking-[0.004em]"
                : "text-[19px] leading-[1.21] tracking-[0.012em] md:text-[21px] md:leading-[1.19] md:tracking-[0.011em]"
            )}
          >
            {article[titleField]}
          </Heading>
          {excerpt ? (
            <p
              className={cn(
                "text-ink-soft",
                lead
                  ? "mt-4 line-clamp-4 text-[17px] leading-[1.47] tracking-[-0.022em]"
                  : "mt-3 line-clamp-3 text-[15px] leading-[1.47] tracking-[-0.016em]"
              )}
            >
              {article.excerpt || article.description}
            </p>
          ) : null}
          {date ? (
            <p className="mt-auto pt-5 text-[14px] leading-[1.43] tracking-[-0.016em] text-ink-soft">
              <time dateTime={article.publishedAt}>{date}</time>
            </p>
          ) : null}
        </div>
      </Tile>
    </li>
  )
}

/**
 * A text tile linking to a help page, explainer or answer: optional eyebrow
 * and icon, a title, a short description and a chevron link label.
 */
export function GuideTile({
  href,
  title,
  description,
  eyebrow,
  icon,
  linkLabel,
  headingAs: Heading = "h3",
  tone = "alt",
}: {
  href: string
  title: ReactNode
  description?: ReactNode
  eyebrow?: ReactNode
  icon?: ReactNode
  linkLabel?: ReactNode
  headingAs?: HeadingLevel
  tone?: "paper" | "alt"
}) {
  return (
    <li className="min-w-0">
      <Tile href={href} tone={tone} padding="md" className="h-full">
        {icon ? (
          <span
            aria-hidden
            className="mb-6 flex size-11 items-center justify-center rounded-full bg-ink-strong text-white"
          >
            {icon}
          </span>
        ) : null}
        {eyebrow ? (
          <p className="mb-2 text-[12px] leading-[1.34] font-semibold tracking-[0.04em] text-ink-soft uppercase">
            {eyebrow}
          </p>
        ) : null}
        <Heading className="text-[19px] leading-[1.21] font-semibold tracking-[0.012em] text-balance md:text-[21px] md:leading-[1.19] md:tracking-[0.011em]">
          {title}
        </Heading>
        {description ? (
          <p className="mt-2 text-[15px] leading-[1.47] tracking-[-0.016em] text-pretty text-ink-soft md:text-[17px] md:tracking-[-0.022em]">
            {description}
          </p>
        ) : null}
        {linkLabel ? (
          <span className="mt-auto inline-flex items-center gap-1 pt-6 text-[17px] tracking-[-0.022em] text-link group-hover:underline">
            {linkLabel}
            <ChevronRightIcon className="size-[0.7em]" />
          </span>
        ) : null}
      </Tile>
    </li>
  )
}
