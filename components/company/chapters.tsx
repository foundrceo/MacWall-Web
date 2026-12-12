import type { ReactNode } from "react"

import type { ContentBlock } from "@/lib/content/types"
import { cn } from "@/lib/utils"

import { Container, Section } from "@/components/product/layout"
import { Prose } from "@/components/product/prose"
import { Tile } from "@/components/product/tile"

import {
  ContentBlockView,
  FactList,
  parseFactItems,
  parseLinkItems,
  renderInline,
  type ContentChapter,
} from "./content-blocks"

/**
 * Company-page chapters in Apple's "About" rhythm: each h2 sits in a left
 * column on wide screens with its copy on the right, chapters divided by a
 * hairline. Lists of "**Label**: value" facts become a spec list in a tile;
 * lists of "[Page](/href): description" links become linked tiles. Pass
 * `overrides` (keyed by the chapter's h2 text) to lay out a chapter by hand;
 * an override receives the chapter's blocks and must render all of them.
 */
export function CompanyChapters({
  chapters,
  overrides = {},
  tone = "light",
  className,
}: {
  chapters: readonly ContentChapter[]
  overrides?: Record<string, (chapter: ContentChapter) => ReactNode>
  tone?: "light" | "alt"
  className?: string
}) {
  return (
    <Section tone={tone} className={className} aria-label="Details">
      <Container width="wide">
        {chapters.map((chapter, index) => (
          <section
            key={chapter.id}
            aria-labelledby={chapter.id}
            className={cn(
              "grid grid-cols-1 gap-6 md:gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-12",
              index > 0 && "mt-14 border-t border-line pt-14 md:mt-20 md:pt-20"
            )}
          >
            <h2
              id={chapter.id}
              className="scroll-mt-24 font-system text-[28px] leading-[1.143] font-semibold tracking-[0.007em] text-balance md:text-[32px] md:leading-[1.125] md:tracking-[0.004em] lg:text-headline-sm"
            >
              {chapter.title}
            </h2>
            <div className="min-w-0">
              {overrides[chapter.title]?.(chapter) ?? (
                <ChapterBody blocks={chapter.blocks} />
              )}
            </div>
          </section>
        ))}
      </Container>
    </Section>
  )
}

/** A chapter's blocks, with fact and link lists given their richer look. */
export function ChapterBody({
  blocks,
  tileTone = "alt",
}: {
  blocks: readonly ContentBlock[]
  tileTone?: "alt" | "paper"
}) {
  // Consecutive plain blocks share one Prose column so its rhythm holds.
  const runs: { kind: "prose" | "special"; nodes: ReactNode[] }[] = []
  const push = (kind: "prose" | "special", node: ReactNode) => {
    const last = runs[runs.length - 1]
    if (kind === "prose" && last?.kind === "prose") last.nodes.push(node)
    else runs.push({ kind, nodes: [node] })
  }

  blocks.forEach((block, index) => {
    if (block.type === "ul") {
      const facts = parseFactItems(block.items)
      if (facts) {
        push(
          "special",
          <Tile key={index} tone={tileTone} padding="md">
            <FactList
              facts={facts.map((fact) => ({
                label: fact.label,
                value: renderInline(fact.value),
              }))}
            />
          </Tile>
        )
        return
      }
      const links = parseLinkItems(block.items)
      if (
        links &&
        links.every(
          (link) => link.href.startsWith("/") && !link.detail.includes("](")
        )
      ) {
        push(
          "special",
          <ul
            key={index}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-5"
          >
            {links.map((link) => (
              <li key={link.href} className="flex">
                <Tile
                  href={link.href}
                  tone={tileTone}
                  padding="sm"
                  plus
                  className="w-full"
                >
                  <p className="text-[21px] leading-[1.19] font-semibold tracking-[0.011em]">
                    {link.label}
                  </p>
                  <p className="mt-2 text-[14px] leading-[1.43] tracking-[-0.016em] text-pretty text-ink-soft">
                    {renderInline(link.detail)}
                  </p>
                </Tile>
              </li>
            ))}
          </ul>
        )
        return
      }
    }
    push("prose", <ContentBlockView key={index} block={block} />)
  })

  return (
    <div className="space-y-8 md:space-y-10">
      {runs.map((run, index) =>
        run.kind === "prose" ? (
          <Prose key={index} width="none" center={false} className="max-w-copy">
            {run.nodes}
          </Prose>
        ) : (
          run.nodes
        )
      )}
    </div>
  )
}
