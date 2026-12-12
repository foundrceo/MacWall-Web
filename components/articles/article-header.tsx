import type { ReactNode } from "react"

import { Container, Section } from "@/components/product/layout"

import { Breadcrumbs, type Crumb } from "./breadcrumbs"

/**
 * The top of an article (blog post, docs page)
 * in Apple's newsroom layout: the breadcrumb trail, a category eyebrow, the
 * page's one <h1>, the lead and a meta line (dates, read time), all on the
 * 692px reading column, then an optional hero image on the wider 980 column.
 *
 * Props:
 *   breadcrumbs  the visible trail (same crumbs the legacy page showed)
 *   eyebrow      category or section name
 *   title        the h1
 *   lead         21/29 muted paragraph under the title (a node)
 *   meta         14px line: read time, published / updated dates
 *   media        hero picture, on the page column
 *   id           h1 id (default "article-title"; the Section is labelled by it)
 */
export function ArticleHeader({
  breadcrumbs,
  eyebrow,
  title,
  lead,
  meta,
  media,
  id = "article-title",
}: {
  breadcrumbs?: readonly Crumb[]
  eyebrow?: ReactNode
  title: ReactNode
  lead?: ReactNode
  meta?: ReactNode
  media?: ReactNode
  id?: string
}) {
  return (
    <Section
      space="none"
      aria-labelledby={id}
      className="pt-8 pb-10 md:pt-12 md:pb-14 lg:pt-14"
    >
      <Container width="copy" className="font-system">
        {breadcrumbs && breadcrumbs.length > 0 ? (
          <Breadcrumbs items={breadcrumbs} className="mb-10 md:mb-14" />
        ) : null}
        <header>
          {eyebrow ? (
            <p className="mb-3 text-[17px] leading-[1.18] font-semibold tracking-[-0.022em] text-ink-soft md:text-eyebrow">
              {eyebrow}
            </p>
          ) : null}
          <h1
            id={id}
            className="text-[32px] leading-[1.125] font-semibold tracking-[0.004em] text-balance md:text-[40px] md:leading-[1.1] md:tracking-[0em] lg:text-[48px] lg:leading-[1.0834] lg:tracking-[-0.003em]"
          >
            {title}
          </h1>
          {lead ? (
            <div className="mt-5 text-[19px] leading-[1.42] tracking-[0.012em] text-pretty text-ink-soft md:mt-6 md:text-[21px] md:leading-[1.381] md:tracking-[0.011em]">
              {lead}
            </div>
          ) : null}
          {meta ? (
            <p className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px] leading-[1.43] tracking-[-0.016em] text-ink-soft md:mt-6">
              {meta}
            </p>
          ) : null}
        </header>
      </Container>
      {media ? (
        <Container width="page" className="mt-10 md:mt-14">
          {media}
        </Container>
      ) : null}
    </Section>
  )
}

/** The "·" between items on an article's meta line. */
export function MetaDot() {
  return (
    <span aria-hidden className="text-ink-faint">
      ·
    </span>
  )
}
