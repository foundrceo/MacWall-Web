import type { ReactNode } from "react"

import { Container, Section } from "@/components/product/layout"
import { SectionTitle } from "@/components/product/section-title"
import { Tile } from "@/components/product/tile"
import type { ContentBlock } from "@/lib/content/types"
import { loneTile } from "@/lib/lone-tile"
import { cn } from "@/lib/utils"

import { BlockFlow } from "./content-blocks"
import { CheckGlyph } from "./glyphs"
import { parseLinkItem, renderInline } from "./inline"
import { groupId, slugifyHeading, type ContentGroup } from "./sections"

/**
 * The bands a landing page is built from. Each takes a slice of the page's
 * content blocks (lib/seo) and lays it out in Apple's format; the words are
 * the data's, unchanged. `tone` is the band colour ("light" white or "alt"
 * grey); tiles and tables inside pick the contrasting surface.
 */

export type BandTone = "light" | "alt"

/** Tile/table surface that reads on a band. */
export function surfaceFor(tone: BandTone): "paper" | "alt" {
  return tone === "alt" ? "paper" : "alt"
}

/** The muted 17→21px intro style, with **bold** phrases in ink. */
export const introText =
  "font-system text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-soft md:text-[21px] md:leading-[1.381] md:tracking-[0.011em] [&_a]:text-link [&_a]:hover:underline [&_a]:focus-visible:rounded-sm [&_a]:focus-visible:outline-2 [&_a]:focus-visible:outline-offset-2 [&_a]:focus-visible:outline-action"

const strongInk = "font-semibold text-ink-strong"

/** Card-title headings (28/32 on desktop). */
const cardTitle =
  "font-system text-[24px] leading-[1.17] font-semibold tracking-[0.009em] text-balance md:text-title"

/**
 * The opening copy under the page header: the lead paragraphs in the intro
 * style on a centred reading column, then the page's first table (usually
 * the head-to-head VersusTable), then anything after it.
 */
export function LeadBand({
  blocks,
  tone,
  tableLabel,
  labelledBy,
}: {
  blocks: readonly ContentBlock[]
  tone: BandTone
  tableLabel: string
  /** id of a heading that names the band, if any. */
  labelledBy?: string
}) {
  const firstTable = blocks.findIndex((block) => block.type === "table")
  const intro = firstTable < 0 ? blocks : blocks.slice(0, firstTable)
  const rest = firstTable < 0 ? [] : blocks.slice(firstTable)
  const introParagraphs = intro.filter(
    (block): block is Extract<ContentBlock, { type: "p" }> => block.type === "p"
  )
  const introOther = intro.filter((block) => block.type !== "p")

  return (
    <Section
      tone={tone}
      aria-labelledby={labelledBy}
      aria-label={labelledBy ? undefined : "Overview"}
    >
      <Container width="copy">
        <div className={cn(introText, "[&_p+p]:mt-5")}>
          {introParagraphs.map((block, index) => (
            <p key={index}>
              {renderInline(block.text, { strongClassName: strongInk })}
            </p>
          ))}
        </div>
        {introOther.length > 0 ? (
          <div className="mt-8">
            <BlockFlow
              blocks={introOther}
              tableLabel={tableLabel}
              surface={surfaceFor(tone)}
            />
          </div>
        ) : null}
      </Container>
      {rest.length > 0 ? (
        <Container width="page" className="mt-12 md:mt-16">
          <BlockFlow
            blocks={rest}
            tableLabel={tableLabel}
            surface={surfaceFor(tone)}
            proseClassName="mx-auto max-w-copy"
          />
        </Container>
      ) : null}
    </Section>
  )
}

/**
 * Several short H2 sections as Apple "tech specs" rows: the heading on the
 * left third, its copy on the right, hairlines between rows.
 */
export function TopicRows({
  groups,
  tone,
  tableLabel,
  label,
}: {
  groups: readonly ContentGroup[]
  tone: BandTone
  tableLabel: string
  /** Names the band when it holds more than one heading. */
  label?: string
}) {
  const single = groups.length === 1
  return (
    <Section
      tone={tone}
      aria-labelledby={single ? groupId(groups[0]) : undefined}
      aria-label={single ? undefined : label}
    >
      <Container width="wide">
        {groups.map((group) => {
          const id = groupId(group)
          return (
            <div
              key={group.heading}
              className="grid gap-5 border-t border-line py-10 first:border-t-0 first:pt-0 last:pb-0 md:grid-cols-12 md:gap-8 md:py-14"
            >
              <h2
                id={id}
                className="scroll-mt-24 font-system text-[28px] leading-[1.143] font-semibold tracking-[0.007em] text-balance md:col-span-5 md:text-[32px] md:leading-[1.125] md:tracking-[0.004em] lg:col-span-4"
              >
                {group.heading}
              </h2>
              <div className="min-w-0 md:col-span-7 lg:col-span-7 lg:col-start-6">
                <BlockFlow
                  blocks={group.blocks}
                  tableLabel={`${tableLabel}: ${group.heading}`}
                  surface={surfaceFor(tone)}
                />
              </div>
            </div>
          )
        })}
      </Container>
    </Section>
  )
}

/**
 * An H2 section that holds a table: a left-aligned section title, the copy
 * on the reading column, and the table across the full 1260 column.
 */
export function TableBand({
  group,
  tone,
  tableLabel,
  externalRel,
}: {
  group: ContentGroup
  tone: BandTone
  tableLabel?: string
  externalRel?: string
}) {
  const id = groupId(group)
  return (
    <Section tone={tone} aria-labelledby={id}>
      <SectionTitle id={id} title={group.heading} />
      <Container width="wide" className="mt-8 md:mt-10">
        <BlockFlow
          blocks={group.blocks}
          tableLabel={tableLabel ?? group.heading}
          surface={surfaceFor(tone)}
          proseClassName="max-w-copy"
          externalRel={externalRel}
        />
      </Container>
    </Section>
  )
}

/**
 * "Pick Backdrop if" / "Pick MacWall if": the choices side by side as two
 * tiles, each a checklist. The H2s stay the data's.
 */
export function PickTiles({
  groups,
  tone,
}: {
  groups: readonly ContentGroup[]
  tone: BandTone
}) {
  return (
    <Section tone={tone} aria-label="Which to pick">
      <Container
        width="wide"
        className={cn(
          "grid gap-5 md:gap-6",
          groups.length > 1 && "md:grid-cols-2"
        )}
      >
        {groups.map((group) => {
          const id = groupId(group)
          const list = group.blocks[0]
          if (list?.type !== "ul") return null
          return (
            <Tile
              key={group.heading}
              as="article"
              tone={surfaceFor(tone)}
              padding="lg"
            >
              <h2 id={id} className={cn(cardTitle, "scroll-mt-24")}>
                {group.heading}
              </h2>
              <ul className="mt-6 grid gap-4 font-system text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-strong md:mt-8 [&_a]:text-link [&_a]:hover:underline">
                {list.items.map((item) => (
                  <li key={item} className="flex gap-3">
                    <CheckGlyph className="mt-0.5 text-ink-strong" />
                    <span className="min-w-0">
                      {renderInline(item, { strongClassName: "font-semibold" })}
                    </span>
                  </li>
                ))}
              </ul>
            </Tile>
          )
        })}
      </Container>
    </Section>
  )
}

/**
 * A list of internal links ("Head-to-head comparisons", "Our comparison
 * pages") as a grid of linked tiles: the link text as the title, the
 * description under it. Plain items that aren't links render as text tiles.
 */
export function LinkTiles({
  heading,
  items,
  tone,
  intro,
}: {
  heading: string
  items: readonly string[]
  tone: BandTone
  intro?: ReactNode
}) {
  const id = slugifyHeading(heading)
  return (
    <Section tone={tone} aria-labelledby={id}>
      <SectionTitle id={id} title={heading} intro={intro} />
      <Container width="wide" className="mt-10 md:mt-12">
        <ul className="grid gap-4 sm:grid-cols-2 md:gap-5 lg:grid-cols-3">
          {items.map((item) => {
            const link = parseLinkItem(item)
            return (
              <li
                key={item}
                className={cn("flex", loneTile(items.length, "sm:2", "lg:3"))}
              >
                {link ? (
                  <Tile
                    href={link.href}
                    tone={surfaceFor(tone)}
                    padding="md"
                    plus
                    className="w-full"
                  >
                    <span className="text-[19px] leading-[1.21] font-semibold tracking-[0.012em] text-balance md:text-[21px] md:leading-[1.19] md:tracking-[0.011em]">
                      {link.label}
                    </span>
                    {link.description ? (
                      <span className="mt-3 block text-[14px] leading-[1.43] tracking-[-0.016em] text-pretty text-ink-soft md:text-[17px] md:leading-[1.47] md:tracking-[-0.022em]">
                        {link.description}
                      </span>
                    ) : null}
                  </Tile>
                ) : (
                  <Tile tone={surfaceFor(tone)} padding="md" className="w-full">
                    <span className="text-[17px] leading-[1.47] tracking-[-0.022em] [&_a]:text-link [&_a]:hover:underline">
                      {renderInline(item)}
                    </span>
                  </Tile>
                )}
              </li>
            )
          })}
        </ul>
      </Container>
    </Section>
  )
}

/**
 * The "Sources" section as Apple-style footnotes: a small heading, a
 * numbered list in 12–14px grey with the links, and any closing note (the
 * "MacWall's own prices…" line). Sits last, just above the footer.
 */
export function SourcesBand({
  group,
  tone = "light",
  divider = false,
}: {
  group: ContentGroup
  /** Default "light", so it never runs into the grey footer. */
  tone?: BandTone
  /** A hairline on top, when the band above has the same tone. */
  divider?: boolean
}) {
  const id = groupId(group) || "sources"
  return (
    <Section
      tone={tone}
      space="tight"
      aria-labelledby={id}
      className={divider ? "pt-0 md:pt-0" : undefined}
    >
      <Container
        width="page"
        className={cn(
          "font-system",
          divider && "border-t border-line pt-14 md:pt-20"
        )}
      >
        <h2
          id={id}
          className="text-[17px] leading-[1.24] font-semibold tracking-[-0.022em] text-ink-strong md:text-[21px] md:leading-[1.19] md:tracking-[0.011em]"
        >
          {group.heading}
        </h2>
        <div className="mt-5 grid gap-4 text-fine text-ink-soft md:text-[14px] md:leading-[1.43] md:tracking-[-0.016em] [&_a]:text-ink-strong [&_a]:underline [&_a]:decoration-line [&_a]:underline-offset-2 [&_a]:hover:decoration-ink-strong [&_a]:focus-visible:rounded-sm [&_a]:focus-visible:outline-2 [&_a]:focus-visible:outline-offset-2 [&_a]:focus-visible:outline-action">
          {group.blocks.map((block, index) => {
            if (block.type === "ul" || block.type === "ol") {
              return (
                <ol
                  key={index}
                  className="grid list-decimal gap-2 pl-5 marker:text-ink-faint"
                >
                  {block.items.map((item) => (
                    <li key={item} className="pl-1 [overflow-wrap:anywhere]">
                      {renderInline(item)}
                    </li>
                  ))}
                </ol>
              )
            }
            if (block.type === "p") {
              return <p key={index}>{renderInline(block.text)}</p>
            }
            return null
          })}
        </div>
      </Container>
    </Section>
  )
}
