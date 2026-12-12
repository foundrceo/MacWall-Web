import type { ContentBlock } from "@/lib/content/types"

import { renderInlineMarkdown } from "./inline-markdown"

/**
 * The catalog pages' SEO copy (lib/content ContentBlock[]) as bare semantic
 * markup: put it inside <Prose>, which owns the typography. Tables scroll
 * sideways on phones so the page never does; their first column is the row
 * header, like the legacy ContentTable.
 */
export function ContentBlocks({ blocks }: { blocks: readonly ContentBlock[] }) {
  return (
    <>
      {blocks.map((block, index) => {
        const key = `${block.type}-${index}`
        switch (block.type) {
          case "h2":
            return <h2 key={key}>{block.text}</h2>
          case "h3":
            return <h3 key={key}>{block.text}</h3>
          case "p":
            return <p key={key}>{renderInlineMarkdown(block.text)}</p>
          case "ul":
            return (
              <ul key={key}>
                {block.items.map((item) => (
                  <li key={item}>{renderInlineMarkdown(item)}</li>
                ))}
              </ul>
            )
          case "ol":
            return (
              <ol key={key}>
                {block.items.map((item) => (
                  <li key={item}>{renderInlineMarkdown(item)}</li>
                ))}
              </ol>
            )
          case "table":
            return (
              <figure key={key}>
                <div
                  role="region"
                  aria-label={block.caption ?? "Table"}
                  tabIndex={0}
                  className="-mx-[6.25vw] overflow-x-auto px-[6.25vw] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action md:mx-0 md:px-0"
                >
                  <table className="min-w-[640px]">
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
                              <th
                                key={cellIndex}
                                scope="row"
                                className="font-semibold"
                              >
                                {renderInlineMarkdown(cell)}
                              </th>
                            ) : (
                              <td key={cellIndex}>
                                {renderInlineMarkdown(cell)}
                              </td>
                            )
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {block.caption ? (
                  <figcaption>{renderInlineMarkdown(block.caption)}</figcaption>
                ) : null}
              </figure>
            )
          case "image":
            return (
              <figure key={key}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={block.src}
                  alt={block.alt}
                  width={block.width}
                  height={block.height}
                  loading="lazy"
                  decoding="async"
                />
                {block.caption ? (
                  <figcaption>{block.caption}</figcaption>
                ) : null}
              </figure>
            )
          case "video":
            return (
              <figure key={key}>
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
      })}
    </>
  )
}
