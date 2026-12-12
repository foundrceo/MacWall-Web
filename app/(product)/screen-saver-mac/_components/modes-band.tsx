import { parseLabelledItem, renderInline } from "@/components/landings/inline"
import {
  slugifyHeading,
  type ContentGroup,
} from "@/components/landings/sections"
import { Container, Section } from "@/components/product/layout"
import { SectionTitle } from "@/components/product/section-title"
import { Tile } from "@/components/product/tile"

const inkStrong = "font-semibold text-night-ink"

/**
 * "What changes with each playback mode", on a dark band: the intro, then
 * each "**Mode**: …" item as a night tile (the mode as its title), and any
 * item without a label as a note under the tiles. Same words, same order.
 */
export function ModesBand({ group }: { group: ContentGroup }) {
  const id = slugifyHeading(group.heading)
  const intro = group.blocks.filter((block) => block.type === "p")
  const list = group.blocks.find((block) => block.type === "ul")
  const items = list?.type === "ul" ? list.items : []
  const modes = items.flatMap((item) => {
    const labelled = parseLabelledItem(item)
    return labelled ? [{ item, ...labelled }] : []
  })
  const notes = items.filter((item) => !parseLabelledItem(item))

  return (
    <Section tone="dark" aria-labelledby={id}>
      <SectionTitle
        id={id}
        title={group.heading}
        intro={
          intro.length > 0 ? (
            <>
              {intro.map((block, index) =>
                block.type === "p" ? (
                  <p key={index}>{renderInline(block.text)}</p>
                ) : null
              )}
            </>
          ) : undefined
        }
      />
      <Container width="wide" className="mt-10 md:mt-14">
        <ul className="grid gap-4 md:grid-cols-2 md:gap-5">
          {modes.map((mode) => (
            <Tile key={mode.item} as="li" tone="night" padding="lg">
              <h3 className="text-[24px] leading-[1.17] font-semibold tracking-[0.009em] md:text-title">
                {mode.label}
              </h3>
              <p className="mt-4 text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-night-soft [&_a]:text-link-night [&_a]:hover:underline">
                {renderInline(mode.body, { strongClassName: inkStrong })}
              </p>
            </Tile>
          ))}
          {notes.map((note) => (
            <li
              key={note}
              className="font-system text-[14px] leading-[1.43] tracking-[-0.016em] text-pretty text-night-soft md:col-span-2 md:text-[17px] md:leading-[1.47] md:tracking-[-0.022em] [&_a]:text-link-night [&_a]:hover:underline"
            >
              {renderInline(note, { strongClassName: inkStrong })}
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  )
}
