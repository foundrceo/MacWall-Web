import type { ReactNode } from "react"

import { Container } from "@/components/product/layout"
import { Prose } from "@/components/product/prose"
import type {
  ContentBlock,
  ContentImageBlock,
  ContentTableBlock,
  ContentVideoBlock,
} from "@/lib/content/types"

import { renderInline } from "./inline"

/**
 * The body of a blog post, docs page or comparison page: the
 * content modules' blocks (lib/content/types ContentBlock) as plain semantic
 * HTML in <Prose> columns.
 *
 * `afterFirstSection` (the in-article CTA) goes before the second H2, so it
 * follows the first section; after everything when there is no second H2.
 * It sits between two Prose columns rather than inside one, so Prose's
 * descendant styles (headings, links, images) never reach the CTA or the
 * Send-to-my-Mac dialog it renders.
 *
 * Props:
 *   sections           the blocks
 *   afterFirstSection  the CTA node
 *   as                 wrapper element, "article" (default) | "div"
 *   className          classes on the wrapper
 */
export function ArticleBody({
  sections,
  afterFirstSection,
  as: Tag = "article",
  className,
}: {
  sections: readonly ContentBlock[]
  afterFirstSection?: ReactNode
  as?: "article" | "div"
  className?: string
}) {
  const insertAt = afterFirstSection ? secondH2Index(sections) : -1
  const head = insertAt === -1 ? sections : sections.slice(0, insertAt)
  const tail = insertAt === -1 ? [] : sections.slice(insertAt)

  return (
    <Tag className={className}>
      <Prose>
        <Blocks sections={head} />
      </Prose>
      {afterFirstSection ? (
        <Container width="copy" className="my-12 md:my-14">
          {afterFirstSection}
        </Container>
      ) : null}
      {tail.length > 0 ? (
        <Prose>
          <Blocks sections={tail} />
        </Prose>
      ) : null}
    </Tag>
  )
}

/**
 * The blocks alone, for a page that sets its own <Prose> column.
 * `demote` renders h2 as h4 and h3 as h5, for blocks that sit under an h3
 * (the FAQ hub's answers).
 */
export function ContentBlocks({
  sections,
  demote = false,
}: {
  sections: readonly ContentBlock[]
  demote?: boolean
}) {
  return sections.map((block, index) => (
    <Block key={`${block.type}-${index}`} block={block} demote={demote} />
  ))
}

function Blocks({ sections }: { sections: readonly ContentBlock[] }) {
  return <ContentBlocks sections={sections} />
}

function secondH2Index(sections: readonly ContentBlock[]): number {
  let seen = 0
  for (const [index, block] of sections.entries()) {
    if (block.type !== "h2") continue
    seen += 1
    if (seen === 2) return index
  }
  return -1
}

function Block({
  block,
  demote = false,
}: {
  block: ContentBlock
  demote?: boolean
}) {
  switch (block.type) {
    case "h2":
      return demote ? (
        <h4 id={block.id}>{block.text}</h4>
      ) : (
        <h2 id={block.id} className={block.id ? "scroll-mt-32" : undefined}>
          {block.text}
        </h2>
      )
    case "h3":
      return demote ? <h5>{block.text}</h5> : <h3>{block.text}</h3>
    case "p":
      return <p>{renderInline(block.text)}</p>
    case "ul":
      return (
        <ul>
          {block.items.map((item) => (
            <li key={item}>{renderInline(item)}</li>
          ))}
        </ul>
      )
    case "ol":
      return (
        <ol>
          {block.items.map((item) => (
            <li key={item}>{renderInline(item)}</li>
          ))}
        </ol>
      )
    case "table":
      return <ArticleTable block={block} />
    case "image":
      return <ArticleImage block={block} />
    case "video":
      return <ArticleVideo block={block} />
    default: {
      const exhaustive: never = block
      return exhaustive
    }
  }
}

/**
 * A comparison table. It scrolls sideways inside its own frame on phones so
 * the page never does; the first cell of each row is its header.
 */
function ArticleTable({ block }: { block: ContentTableBlock }) {
  return (
    <figure>
      <div
        className="-mx-[7.15%] overflow-x-auto px-[7.15%] sm:mx-0 sm:px-0"
        // Scrollable regions need to be reachable by keyboard.
        tabIndex={0}
        role="region"
        aria-label={block.caption ?? block.columns.join(", ")}
      >
        <table className="min-w-[560px]">
          <thead>
            <tr>
              {block.columns.map((column) => (
                <th key={column} scope="col">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row) => (
              <tr key={row[0]}>
                {row.map((cell, cellIndex) =>
                  cellIndex === 0 ? (
                    <th key={cellIndex} scope="row" className="font-semibold">
                      {renderInline(cell)}
                    </th>
                  ) : (
                    <td key={cellIndex} className="text-ink-soft">
                      {renderInline(cell)}
                    </td>
                  )
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {block.caption ? (
        <figcaption>{renderInline(block.caption)}</figcaption>
      ) : null}
    </figure>
  )
}

/**
 * A screenshot. A plain <img>: the files are pre-sized for the column, and
 * width/height reserve the space so nothing shifts while they load.
 */
function ArticleImage({ block }: { block: ContentImageBlock }) {
  return (
    <figure>
      {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized local screenshot */}
      <img
        src={block.src}
        alt={block.alt}
        width={block.width}
        height={block.height}
        loading="lazy"
        decoding="async"
        className="bg-paper-alt"
      />
      {block.caption ? <figcaption>{block.caption}</figcaption> : null}
    </figure>
  )
}

/** A recording with native controls; only the poster loads until play. */
function ArticleVideo({ block }: { block: ContentVideoBlock }) {
  return (
    <figure>
      <video
        src={block.src}
        poster={block.poster}
        width={block.width}
        height={block.height}
        controls
        playsInline
        preload="none"
        aria-label={block.caption}
        className="bg-paper-alt"
      />
      <figcaption>{block.caption}</figcaption>
      {block.clips && block.clips.length > 0 ? (
        <ol
          aria-label="Chapters"
          className="flex list-none! flex-wrap gap-x-5 gap-y-1 pl-0! text-[14px] leading-[1.43] tracking-[-0.016em] [&>li]:mt-0! [&>li]:pl-0!"
        >
          {block.clips.map((clip) => (
            <li key={clip.startOffset}>
              <a href={clip.url}>
                <span className="text-ink-soft tabular-nums">
                  {formatOffset(clip.startOffset)}
                </span>{" "}
                {clip.name}
              </a>
            </li>
          ))}
        </ol>
      ) : null}
    </figure>
  )
}

/** 75 → "1:15". */
function formatOffset(seconds: number): string {
  const total = Math.max(0, Math.round(seconds))
  const minutes = Math.floor(total / 60)
  return `${minutes}:${String(total % 60).padStart(2, "0")}`
}
