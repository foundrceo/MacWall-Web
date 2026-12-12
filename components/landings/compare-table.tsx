import Image from "next/image"

import type { ContentTableBlock } from "@/lib/content/types"
import { macwall } from "@/lib/macwall-site"
import { cn } from "@/lib/utils"

import { CheckGlyph, DashGlyph, cellMark } from "./glyphs"
import { plainInline, renderInline } from "./inline"

/**
 * Comparison tables in Apple's compare-page style. Every cell's words come
 * from the page data unchanged; the check and dash marks only echo them.
 *
 * VersusTable: a two-product table ("", "Backdrop", "MacWall"). The products
 *   head two columns (sticky under the local nav while the table scrolls by),
 *   each row label sits left on desktop and above its pair on phones, so it
 *   never scrolls sideways.
 *
 * SpecTable: any wider table (the /compare app list, roundups). A real
 *   <table> in a rounded tile that scrolls sideways inside itself on narrow
 *   windows, with the first column pinned.
 *
 * `surface` is the tile colour: "paper" (white, on alt bands, default) or
 * "alt" (grey, on white bands).
 */

type Surface = "paper" | "alt"

const surfaceBg: Record<Surface, string> = {
  paper: "bg-paper",
  alt: "bg-paper-alt",
}

function Cell({
  text,
  externalRel,
}: {
  text: string
  externalRel?: string
}) {
  const mark = cellMark(plainInline(text))
  return (
    <span
      className={cn(
        "flex items-start gap-2",
        mark === "no" && "text-ink-soft"
      )}
    >
      {mark === "yes" ? (
        <CheckGlyph className="mt-px text-ink-strong md:mt-0.5" />
      ) : mark === "no" ? (
        <DashGlyph className="mt-px text-ink-faint md:mt-0.5" />
      ) : null}
      <span className="min-w-0 [overflow-wrap:anywhere]">
        {renderInline(text, {
          externalRel,
          strongClassName: "font-semibold",
        })}
      </span>
    </span>
  )
}

function ProductMark({ name }: { name: string }) {
  if (name === macwall.name) {
    return (
      <Image
        src="/MacWall.png"
        alt=""
        width={44}
        height={44}
        className="size-9 rounded-[22.37%] squircle md:size-11"
      />
    )
  }
  return (
    <span
      aria-hidden
      className="flex size-9 items-center justify-center rounded-[22.37%] bg-paper-sunk text-[17px] font-semibold text-ink-soft squircle md:size-11 md:text-[20px]"
    >
      {Array.from(name.trim())[0]?.toUpperCase()}
    </span>
  )
}

function Caption({ text }: { text: string }) {
  return (
    <figcaption className="mx-auto mt-5 max-w-copy text-center font-system text-fine text-pretty text-ink-soft md:text-[14px] md:leading-[1.43] md:tracking-[-0.016em] [&_a]:text-link [&_a]:hover:underline">
      {renderInline(text)}
    </figcaption>
  )
}

const rowGrid =
  "grid grid-cols-2 gap-x-5 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)_minmax(0,1.4fr)] md:gap-x-8"

export function VersusTable({
  block,
  label,
  surface = "paper",
  className,
}: {
  block: ContentTableBlock
  /** Accessible name, e.g. "MacWall and Backdrop compared". */
  label: string
  surface?: Surface
  className?: string
}) {
  const [, first, second] = block.columns
  return (
    <figure className={cn("font-system", className)}>
      {/* overflow-clip, not hidden: the sticky header still sticks to the
          window. Explicit roles keep table semantics with grid rows. */}
      <table
        role="table"
        aria-label={label}
        className={cn(
          "block w-full overflow-clip rounded-tile px-5 pb-4 squircle sm:px-7 md:px-10 md:pb-6",
          surfaceBg[surface]
        )}
      >
        <thead
          role="rowgroup"
          className={cn(
            "sticky top-[52px] z-10 -mx-5 block px-5 backdrop-blur-xl backdrop-saturate-[1.8] sm:-mx-7 sm:px-7 md:-mx-10 md:px-10",
            surface === "paper" ? "bg-paper/85" : "bg-paper-alt/85"
          )}
        >
          <tr
            role="row"
            className={cn(rowGrid, "border-b border-line pt-7 pb-5 md:pt-10 md:pb-6")}
          >
            {/* The corner cell stays in the accessibility tree on phones
                (sr-only, so it takes no grid slot): hiding it would shift
                every column header one cell left for screen readers. */}
            <td role="cell" className="sr-only md:not-sr-only md:block" />
            {[first, second].map((name) => (
              <th
                key={name}
                role="columnheader"
                scope="col"
                className="flex min-w-0 flex-col items-start gap-3 text-left md:flex-row md:items-center"
              >
                <ProductMark name={name} />
                <span className="text-[17px] leading-[1.24] font-semibold tracking-[-0.022em] text-balance md:text-[24px] md:leading-[1.17] md:tracking-[0.009em]">
                  {name}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup" className="block">
          {block.rows.map((row) => (
            <tr
              key={row[0]}
              role="row"
              className={cn(
                rowGrid,
                "gap-y-2 border-b border-line-soft py-5 last:border-b-0 md:py-6"
              )}
            >
              <th
                role="rowheader"
                scope="row"
                className="col-span-2 text-left text-[14px] leading-[1.29] font-semibold tracking-[-0.016em] text-ink-soft md:col-span-1 md:text-[17px] md:leading-[1.47] md:tracking-[-0.022em] md:text-ink-strong"
              >
                {renderInline(row[0])}
              </th>
              {row.slice(1, 3).map((cell, index) => (
                <td
                  key={index}
                  role="cell"
                  className="min-w-0 text-[14px] leading-[1.43] tracking-[-0.016em] text-ink-strong md:text-[17px] md:leading-[1.47] md:tracking-[-0.022em] [&_a]:text-link [&_a]:hover:underline"
                >
                  <Cell text={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {block.caption ? <Caption text={block.caption} /> : null}
    </figure>
  )
}

/** Minimum table widths by column count, so cells never crush. */
const minWidth: Record<number, string> = {
  2: "min-w-[480px]",
  3: "min-w-[640px]",
  4: "min-w-[820px]",
  5: "min-w-[960px]",
  6: "min-w-[1120px]",
}

export function SpecTable({
  block,
  label,
  surface = "paper",
  externalRel,
  highlight,
  className,
}: {
  block: ContentTableBlock
  /** Accessible name for the scrolling region, e.g. "Mac wallpaper apps". */
  label: string
  surface?: Surface
  /** rel for links out of the table (see inline.tsx). */
  externalRel?: string
  /** Row whose first cell (plain text) matches gets a subtle highlight. */
  highlight?: string
  className?: string
}) {
  const bg = surfaceBg[surface]
  // The highlighted row (MacWall) in the next grey down, solid so the
  // pinned first cell still covers what scrolls under it.
  const highlightBg = surface === "paper" ? "bg-paper-alt" : "bg-paper-sunk"
  return (
    <figure className={cn("font-system", className)}>
      {/* Focusable so keyboard users can scroll it sideways when it's
          wider than the window. */}
      <div
        role="region"
        aria-label={label}
        tabIndex={0}
        className={cn(
          "overflow-x-auto overscroll-x-contain rounded-tile squircle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action",
          bg
        )}
      >
        <table
          className={cn(
            "w-full border-collapse text-left text-[14px] leading-[1.43] tracking-[-0.016em]",
            minWidth[Math.min(block.columns.length, 6)] ?? "min-w-[1120px]"
          )}
        >
          <thead>
            <tr>
              {block.columns.map((column, index) => (
                <th
                  key={`${column}-${index}`}
                  scope="col"
                  className={cn(
                    "border-b border-line px-4 pt-7 pb-4 align-bottom text-[12px] leading-[1.33] font-semibold tracking-[-0.01em] text-ink-soft first:pl-6 last:pr-6 md:first:pl-8 md:last:pr-8",
                    index === 0 && cn("sticky left-0 z-[1]", bg)
                  )}
                >
                  {column || <span className="sr-only">Item</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row) => {
              const highlighted =
                highlight !== undefined && plainInline(row[0]) === highlight
              return (
                <tr
                  key={row[0]}
                  className="border-b border-line-soft align-top last:border-b-0"
                >
                  {row.map((cell, index) =>
                    index === 0 ? (
                      <th
                        key={index}
                        scope="row"
                        className={cn(
                          "sticky left-0 z-[1] w-[11rem] max-w-[11rem] py-4 pr-4 pl-6 text-[14px] font-semibold text-ink-strong shadow-[inset_-1px_0_0_var(--color-line-soft)] md:pl-8 [&_a]:text-link [&_a]:hover:underline",
                          highlighted ? highlightBg : bg
                        )}
                      >
                        {renderInline(cell, { externalRel })}
                      </th>
                    ) : (
                      <td
                        key={index}
                        className={cn(
                          "px-4 py-4 text-ink-strong last:pr-6 md:last:pr-8 [&_a]:text-link [&_a]:hover:underline",
                          // Short values ("Live video") stay on one line.
                          plainInline(cell).length <= 16 && "whitespace-nowrap",
                          highlighted && highlightBg
                        )}
                      >
                        <Cell text={cell} externalRel={externalRel} />
                      </td>
                    )
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {block.caption ? <Caption text={block.caption} /> : null}
    </figure>
  )
}
