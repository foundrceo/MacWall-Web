import { ContentBlocks } from "@/components/landings/content-blocks"
import { renderInline } from "@/components/landings/inline"
import {
  slugifyHeading,
  type ContentGroup,
} from "@/components/landings/sections"
import { Container, Section } from "@/components/product/layout"
import { Prose } from "@/components/product/prose"
import { SectionTitle } from "@/components/product/section-title"
import { Tile } from "@/components/product/tile"

/**
 * A how-to section ("How to set a video screen saver on Mac"): its ordered
 * list as numbered tiles in a row, Apple's "how it works" cards. Other
 * blocks in the group render as prose under the title.
 */
export function StepsBand({
  group,
  tone = "alt",
}: {
  group: ContentGroup
  tone?: "light" | "alt"
}) {
  const id = slugifyHeading(group.heading)
  const steps = group.blocks.find((block) => block.type === "ol")
  const rest = group.blocks.filter((block) => block !== steps)
  return (
    <Section tone={tone} aria-labelledby={id}>
      <SectionTitle id={id} title={group.heading} />
      {rest.length > 0 ? (
        <Container width="wide" className="mt-6">
          <Prose width="none" center={false} className="max-w-copy">
            <ContentBlocks blocks={rest} />
          </Prose>
        </Container>
      ) : null}
      {steps?.type === "ol" ? (
        <Container width="wide" className="mt-10 md:mt-14">
          <ol className="grid gap-4 sm:grid-cols-2 md:gap-5 xl:grid-cols-4">
            {steps.items.map((item, index) => (
              <Tile
                key={item}
                as="li"
                tone={tone === "alt" ? "paper" : "alt"}
                padding="md"
              >
                <span
                  aria-hidden
                  className="flex size-10 items-center justify-center rounded-full bg-ink-strong text-[17px] font-semibold text-white tabular-nums"
                >
                  {index + 1}
                </span>
                <p className="mt-8 text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-strong md:mt-10 [&_a]:text-link [&_a]:hover:underline">
                  <span className="sr-only">Step {index + 1}: </span>
                  {renderInline(item, { strongClassName: "font-semibold" })}
                </p>
              </Tile>
            ))}
          </ol>
        </Container>
      ) : null}
    </Section>
  )
}
