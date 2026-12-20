import Link from "next/link"
import type { ReactNode } from "react"

import { ChevronRightIcon } from "@/components/product/icons"
import { Container, Section } from "@/components/product/layout"
import { SectionTitle } from "@/components/product/section-title"
import type { RelatedGuide } from "@/lib/blog/partition-articles"
import type { BlogArticle } from "@/lib/content/types"
import { cn } from "@/lib/utils"

import { BlogTile, GuideTile, TileGrid } from "./article-tiles"

/**
 * "Related articles" under a blog post: the related posts as newsroom tiles,
 * then the related Docs pages as a list. Same picks as the legacy
 * BlogRelatedArticles (lib/blog/partition-articles); nothing renders when
 * both are empty.
 */
export function RelatedBlogArticles({
  articles,
  guides = [],
  tone = "light",
}: {
  articles: readonly BlogArticle[]
  guides?: readonly RelatedGuide[]
  tone?: "light" | "alt"
}) {
  if (articles.length === 0 && guides.length === 0) return null

  return (
    <Section aria-labelledby="related-title" tone={tone}>
      <SectionTitle id="related-title" title="Related articles" />
      {articles.length > 0 ? (
        <Container width="wide" className="mt-10 md:mt-14">
          <TileGrid>
            {articles.map((article) => (
              <BlogTile
                key={article.slug}
                article={article}
                titleField="headline"
                tone={tone === "alt" ? "paper" : "alt"}
              />
            ))}
          </TileGrid>
        </Container>
      ) : null}
      {guides.length > 0 ? (
        <Container width="wide" className="mt-14 md:mt-16">
          <div className="max-w-page">
            <h3 className="font-system text-[21px] leading-[1.19] font-semibold tracking-[0.011em]">
              In the help center
            </h3>
            <LinkList
              items={guides.map((guide) => ({
                href: guide.pathname,
                title: (
                  <>
                    <span className="text-ink-soft">{guide.kind}: </span>
                    {guide.title}
                  </>
                ),
                description: guide.description,
              }))}
            />
          </div>
        </Container>
      ) : null}
    </Section>
  )
}

export type LinkListItem = {
  href: string
  title: ReactNode
  description?: ReactNode
}

/**
 * Apple support's article list: hairline-separated rows, each a link with a
 * 17px semibold title, an optional muted description and a chevron.
 */
export function LinkList({
  items,
  className,
}: {
  items: readonly LinkListItem[]
  className?: string
}) {
  return (
    <ul className={className ?? "mt-4 border-t border-line"}>
      {items.map((item) => (
        <li key={item.href} className="border-b border-line">
          <Link
            href={item.href}
            prefetch={false}
            className="group flex items-center gap-4 rounded-sm py-4 font-system focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-[17px] leading-[1.29] font-semibold tracking-[-0.022em] text-ink-strong group-hover:text-link">
                {item.title}
              </span>
              {item.description ? (
                <span className="mt-1 line-clamp-2 block text-[14px] leading-[1.43] tracking-[-0.016em] text-ink-soft">
                  {item.description}
                </span>
              ) : null}
            </span>
            <ChevronRightIcon className="size-3 shrink-0 text-ink-faint transition-transform duration-200 ease-apple group-hover:translate-x-0.5 group-hover:text-link motion-reduce:transition-none" />
          </Link>
        </li>
      ))}
    </ul>
  )
}

/**
 * A titled band of GuideTiles ("More in this section", "Keep learning",
 * "Go deeper"…). Nothing renders for an empty list, like the legacy
 * HubLinkList.
 */
export function GuideTileSection({
  id,
  title,
  intro,
  items,
  tone = "light",
  columns = 3,
}: {
  id: string
  title: ReactNode
  intro?: ReactNode
  items: readonly {
    href: string
    title: ReactNode
    description?: ReactNode
    eyebrow?: ReactNode
  }[]
  tone?: "light" | "alt"
  columns?: 2 | 3
}) {
  if (items.length === 0) return null

  return (
    <Section aria-labelledby={id} tone={tone}>
      <SectionTitle id={id} title={title} intro={intro} />
      <Container width="wide" className="mt-10 md:mt-14">
        {/* Four make two rows of two; a tile left alone fills its row. */}
        <TileGrid
          columns={items.length === 4 ? 2 : columns}
          className={cn(
            columns === 3 &&
              items.length !== 4 &&
              items.length % 3 === 1 &&
              "lg:[&>li:last-child]:col-span-3",
            items.length % 2 === 1 &&
              "sm:max-lg:[&>li:last-child]:col-span-2"
          )}
        >
          {items.map((item) => (
            <GuideTile
              key={item.href}
              href={item.href}
              title={item.title}
              description={item.description}
              eyebrow={item.eyebrow}
              tone={tone === "alt" ? "paper" : "alt"}
            />
          ))}
        </TileGrid>
      </Container>
    </Section>
  )
}
