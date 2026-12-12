import type { ContentBlock } from "@/lib/content/types"

import { Container, Section } from "@/components/product/layout"
import { Prose } from "@/components/product/prose"
import { Tile } from "@/components/product/tile"

import { ContentBlocks, splitChapters } from "./content-blocks"

/**
 * A reference document (AI product information, crawler policy) in Apple's
 * support-article layout: an "On this page" list that stays beside the text
 * on wide screens, the lead paragraphs in a summary tile, then every section
 * in long-form Prose. Every block of the source data is rendered; nothing is
 * summarised away.
 */
export function ReferenceArticle({
  sections,
  leadLabel = "Summary",
}: {
  sections: readonly ContentBlock[]
  /** Accessible name for the summary tile holding the lead paragraphs. */
  leadLabel?: string
}) {
  const { lead, chapters } = splitChapters(sections)
  return (
    <Section tone="light" space="none" className="pb-20 md:pb-28">
      <Container
        width="wide"
        className="grid grid-cols-1 gap-12 lg:grid-cols-[13.5rem_minmax(0,1fr)] lg:gap-16"
      >
        {chapters.length > 1 ? (
          <nav
            aria-label="On this page"
            className="font-system lg:sticky lg:top-[calc(52px+2rem)] lg:max-h-[calc(100svh-52px-4rem)] lg:self-start lg:overflow-y-auto"
          >
            <p className="text-[14px] leading-[1.43] font-semibold tracking-[-0.016em] text-ink-strong">
              On this page
            </p>
            <ol className="mt-3 columns-1 gap-8 space-y-2 border-l border-line pl-4 sm:columns-2 lg:columns-1">
              {chapters.map((chapter) => (
                <li key={chapter.id} className="break-inside-avoid">
                  <a
                    href={`#${chapter.id}`}
                    className="text-[14px] leading-[1.43] tracking-[-0.016em] text-ink-soft transition-colors duration-200 ease-apple hover:text-link focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
                  >
                    {chapter.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        ) : (
          <div aria-hidden className="hidden lg:block" />
        )}

        <div className="max-w-[48rem] min-w-0">
          {lead.length > 0 ? (
            <Tile as="div" tone="alt" padding="md" className="mb-14 md:mb-16">
              <Prose
                width="none"
                center={false}
                aria-label={leadLabel}
                role="group"
              >
                <ContentBlocks blocks={lead} />
              </Prose>
            </Tile>
          ) : null}
          <Prose width="none" center={false} as="article">
            {chapters.map((chapter) => (
              <ChapterBlocks key={chapter.id} chapter={chapter} />
            ))}
          </Prose>
        </div>
      </Container>
    </Section>
  )
}

function ChapterBlocks({
  chapter,
}: {
  chapter: { title: string; id: string; blocks: ContentBlock[] }
}) {
  return (
    <>
      <h2 id={chapter.id}>{chapter.title}</h2>
      <ContentBlocks blocks={chapter.blocks} />
    </>
  )
}
