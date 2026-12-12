import Link from "next/link"
import { Fragment, type ReactNode } from "react"

import type { ContentBlock, ContentTableBlock } from "@/lib/content/types"
import { cn } from "@/lib/utils"

/**
 * Renders the shared `ContentBlock` data (lib/content/types) as plain
 * semantic markup for the product design. Styling comes from the parent
 * (`Prose`), so these elements carry no classes of their own except where a
 * block needs structure (tables scroll sideways on phones).
 *
 * Inline syntax matches the legacy renderer — **bold** and [label](href) —
 * plus `code`, which the legacy renderer printed with its backticks.
 */

const INLINE_PATTERN = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\)|`[^`]+`)/g
const LINK_PATTERN = /^\[([^\]]+)\]\(([^)]+)\)$/

export function InlineText({ text }: { text: string }) {
  return <>{renderInline(text)}</>
}

export function renderInline(text: string): ReactNode[] {
  return text.split(INLINE_PATTERN).map((part, index) => {
    if (!part) return null
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={index}>{part.slice(2, -2)}</strong>
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return <code key={index}>{part.slice(1, -1)}</code>
    }
    const link = part.match(LINK_PATTERN)
    if (link) {
      const [, label, href] = link
      if (href.startsWith("/")) {
        return (
          <Link key={index} href={href} prefetch={false}>
            {label}
          </Link>
        )
      }
      if (href.startsWith("mailto:")) {
        return (
          <a key={index} href={href}>
            {label}
          </a>
        )
      }
      return (
        <a key={index} href={href} target="_blank" rel="noopener noreferrer">
          {label}
        </a>
      )
    }
    return <Fragment key={index}>{part}</Fragment>
  })
}

/** Stable anchor ids for h2s, for "On this page" links. */
export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

/** A data table that scrolls inside itself on narrow screens. */
export function ContentTableFigure({
  block,
  minWidth = 560,
  className,
}: {
  block: ContentTableBlock
  minWidth?: number
  className?: string
}) {
  return (
    <figure className={cn("[&_tbody_th]:align-top", className)}>
      <div
        className="-mx-[6.25vw] overflow-x-auto px-[6.25vw] md:mx-0 md:px-0"
        role="region"
        aria-label={block.columns.join(", ")}
        tabIndex={0}
      >
        <table style={{ minWidth }}>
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
                    <th key={cellIndex} scope="row">
                      {renderInline(cell)}
                    </th>
                  ) : (
                    <td key={cellIndex}>{renderInline(cell)}</td>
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

/** One block as plain markup (h2s get slug ids). */
export function ContentBlockView({ block }: { block: ContentBlock }) {
  switch (block.type) {
    case "h2":
      return <h2 id={slugifyHeading(block.text)}>{block.text}</h2>
    case "h3":
      return <h3>{block.text}</h3>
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
      return <ContentTableFigure block={block} />
    case "image":
      return (
        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element -- sized by its own width/height */}
          <img
            src={block.src}
            alt={block.alt}
            width={block.width}
            height={block.height}
            loading="lazy"
            decoding="async"
          />
          {block.caption ? (
            <figcaption>{renderInline(block.caption)}</figcaption>
          ) : null}
        </figure>
      )
    case "video":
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
          />
          <figcaption>{block.caption}</figcaption>
        </figure>
      )
    default:
      return null
  }
}

export function ContentBlocks({ blocks }: { blocks: readonly ContentBlock[] }) {
  return (
    <>
      {blocks.map((block, index) => (
        <ContentBlockView key={`${block.type}-${index}`} block={block} />
      ))}
    </>
  )
}

export type ContentChapter = {
  title: string
  id: string
  blocks: ContentBlock[]
}

/**
 * Splits a page's blocks at each h2: what comes before the first h2 (the
 * lead), then one chapter per h2 with the blocks under it.
 */
export function splitChapters(sections: readonly ContentBlock[]): {
  lead: ContentBlock[]
  chapters: ContentChapter[]
} {
  const lead: ContentBlock[] = []
  const chapters: ContentChapter[] = []
  for (const block of sections) {
    if (block.type === "h2") {
      chapters.push({
        title: block.text,
        id: block.id ?? slugifyHeading(block.text),
        blocks: [],
      })
    } else if (chapters.length === 0) {
      lead.push(block)
    } else {
      chapters[chapters.length - 1].blocks.push(block)
    }
  }
  return { lead, chapters }
}

/** "**Label**: value" list items, or null when any item isn't one. */
export function parseFactItems(
  items: readonly string[]
): { label: string; value: string }[] | null {
  const out: { label: string; value: string }[] = []
  for (const item of items) {
    const match = item.match(/^\*\*([^*]+)\*\*:\s+([\s\S]+)$/)
    if (!match) return null
    out.push({ label: match[1], value: match[2] })
  }
  return out
}

/** "[Label](href): description" list items, or null when any item isn't one. */
export function parseLinkItems(
  items: readonly string[]
): { label: string; href: string; detail: string }[] | null {
  const out: { label: string; href: string; detail: string }[] = []
  for (const item of items) {
    const match = item.match(/^\[([^\]]+)\]\(([^)]+)\):\s+([\s\S]+)$/)
    if (!match) return null
    out.push({ label: match[1], href: match[2], detail: match[3] })
  }
  return out
}

/** Fact rows (label / value) in a hairline list, Apple spec-sheet style. */
export function FactList({
  facts,
  className,
}: {
  facts: readonly { label: ReactNode; value: ReactNode }[]
  className?: string
}) {
  return (
    <dl className={cn("divide-y divide-line font-system", className)}>
      {facts.map((fact, index) => (
        <div
          key={index}
          className="grid gap-1 py-4 first:pt-0 last:pb-0 sm:grid-cols-[minmax(0,11rem)_minmax(0,1fr)] sm:gap-6"
        >
          <dt className="text-[14px] leading-[1.43] font-semibold tracking-[-0.016em] text-ink-strong sm:text-[17px] sm:leading-[1.47] sm:tracking-[-0.022em]">
            {fact.label}
          </dt>
          <dd className="text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-soft [&_a]:text-link [&_a]:hover:underline [&_strong]:font-semibold [&_strong]:text-ink-strong">
            {fact.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}
