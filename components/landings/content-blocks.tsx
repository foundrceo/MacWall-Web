import type { ReactNode } from "react"

import { Prose } from "@/components/product/prose"
import type { ContentBlock } from "@/lib/content/types"

import { SpecTable, VersusTable } from "./compare-table"
import { renderInline } from "./inline"
import { isVersusTable } from "./sections"

/**
 * Renders lib/seo content blocks as plain elements for a <Prose> column
 * (which styles them): paragraphs, lists, h3s, screenshots and recordings.
 * Tables and H2s are handled by BlockFlow and the page layouts.
 */
export function ContentBlocks({
  blocks,
}: {
  blocks: readonly ContentBlock[]
}) {
  return (
    <>
      {blocks.map((block, index) => {
        switch (block.type) {
          case "p":
            return <p key={index}>{renderInline(block.text)}</p>
          case "h3":
            return <h3 key={index}>{block.text}</h3>
          case "ul":
            return (
              <ul key={index}>
                {block.items.map((item) => (
                  <li key={item}>{renderInline(item)}</li>
                ))}
              </ul>
            )
          case "ol":
            return (
              <ol key={index}>
                {block.items.map((item) => (
                  <li key={item}>{renderInline(item)}</li>
                ))}
              </ol>
            )
          case "table":
            // Tables never sit inside Prose (its th/td rules would win);
            // BlockFlow renders them between prose runs.
            return null
          case "image":
            return (
              <figure key={index}>
                {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized local screenshot, like the legacy ContentImageFigure */}
                <img
                  src={block.src}
                  alt={block.alt}
                  width={block.width}
                  height={block.height}
                  loading="lazy"
                  decoding="async"
                />
                {block.caption ? <figcaption>{block.caption}</figcaption> : null}
              </figure>
            )
          case "video":
            return (
              <figure key={index}>
                <video
                  src={block.src}
                  poster={block.poster}
                  width={block.width}
                  height={block.height}
                  controls
                  playsInline
                  preload="none"
                  aria-label={block.caption}
                />
                <figcaption>{block.caption}</figcaption>
              </figure>
            )
          default:
            return null
        }
      })}
    </>
  )
}

/**
 * A group's body in reading order: runs of prose in a <Prose> column, with
 * tables between them at full column width (VersusTable for two products,
 * SpecTable otherwise).
 *
 *   proseClassName  classes for each Prose run (width, alignment)
 *   tableLabel      accessible name for the group's tables
 *   surface         table tile colour: "paper" on alt bands, "alt" on white
 *   externalRel     rel for links out of the tables
 */
export function BlockFlow({
  blocks,
  tableLabel,
  surface = "alt",
  proseClassName,
  externalRel,
}: {
  blocks: readonly ContentBlock[]
  tableLabel: string
  surface?: "paper" | "alt"
  proseClassName?: string
  externalRel?: string
}) {
  const parts: ReactNode[] = []
  let run: ContentBlock[] = []
  const flush = () => {
    if (run.length === 0) return
    parts.push(
      <Prose
        key={`prose-${parts.length}`}
        width="none"
        center={false}
        className={proseClassName}
      >
        <ContentBlocks blocks={run} />
      </Prose>
    )
    run = []
  }
  for (const block of blocks) {
    if (block.type !== "table") {
      run.push(block)
      continue
    }
    flush()
    parts.push(
      isVersusTable(block) ? (
        <VersusTable
          key={`table-${parts.length}`}
          block={block}
          label={tableLabel}
          surface={surface}
        />
      ) : (
        <SpecTable
          key={`table-${parts.length}`}
          block={block}
          label={tableLabel}
          surface={surface}
          externalRel={externalRel}
          highlight="MacWall"
        />
      )
    )
  }
  flush()
  return <div className="flex min-w-0 flex-col gap-10 md:gap-12">{parts}</div>
}
