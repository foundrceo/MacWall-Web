import {
  surfaceFor,
  type BandTone,
} from "@/components/landings/bands"
import { ContentBlocks } from "@/components/landings/content-blocks"
import {
  parseLabelledItem,
  renderInline,
} from "@/components/landings/inline"
import {
  slugifyHeading,
  type ContentGroup,
} from "@/components/landings/sections"
import { Container, Section } from "@/components/product/layout"
import { Prose } from "@/components/product/prose"
import { SectionTitle } from "@/components/product/section-title"
import { Tile } from "@/components/product/tile"

/**
 * "How to choose": each "**Need**: apps" item as a tile (the need as its
 * title, the apps under it), in a three-up grid. Items without a bold label,
 * and any other blocks, fall back to prose.
 */
export function HowToChoose({
  group,
  tone,
}: {
  group: ContentGroup
  tone: BandTone
}) {
  const id = slugifyHeading(group.heading)
  return (
    <Section tone={tone} aria-labelledby={id}>
      <SectionTitle id={id} title={group.heading} />
      <Container width="wide" className="mt-10 md:mt-12">
        {group.blocks.map((block, index) => {
          if (block.type !== "ul") {
            return (
              <Prose key={index} width="none" center={false} className="max-w-copy">
                <ContentBlocks blocks={[block]} />
              </Prose>
            )
          }
          return (
            <ul
              key={index}
              className="grid gap-4 sm:grid-cols-2 md:gap-5 lg:grid-cols-3"
            >
              {block.items.map((item) => {
                const labelled = parseLabelledItem(item)
                return (
                  <li key={item} className="flex">
                    <Tile tone={surfaceFor(tone)} padding="md" className="w-full">
                      {labelled ? (
                        <>
                          <h3 className="text-[19px] leading-[1.21] font-semibold tracking-[0.012em] text-balance md:text-[21px] md:leading-[1.19] md:tracking-[0.011em]">
                            {labelled.label}
                          </h3>
                          <p className="mt-3 text-[14px] leading-[1.43] tracking-[-0.016em] text-pretty text-ink-soft md:text-[17px] md:leading-[1.47] md:tracking-[-0.022em] [&_a]:text-link [&_a]:hover:underline">
                            {renderInline(labelled.body)}
                          </p>
                        </>
                      ) : (
                        <p className="text-[17px] leading-[1.47] tracking-[-0.022em] [&_a]:text-link [&_a]:hover:underline">
                          {renderInline(item)}
                        </p>
                      )}
                    </Tile>
                  </li>
                )
              })}
            </ul>
          )
        })}
      </Container>
    </Section>
  )
}
