import type { ReactNode } from "react"

import { Container, Section } from "@/components/product/layout"
import { SectionTitle } from "@/components/product/section-title"
import { Tile } from "@/components/product/tile"

/**
 * "How Bend works": the four points from the marketing copy as tiles, each
 * with a line glyph, its title (h3) and one sentence.
 */

function Glyph({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 40 40"
      className="size-10 text-ink-strong"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable={false}
    >
      {children}
    </svg>
  )
}

/** One glyph per point, in the copy's order. */
const GLYPHS: readonly ReactNode[] = [
  // Lid sensor: a laptop opening on its hinge, with the angle arc.
  <Glyph key="lid">
    <path d="M6 30h28" />
    <path d="M10 30 16 10h14l-6 20" />
    <path d="M27 30a10 10 0 0 0-3-7" strokeDasharray="2 2.5" />
  </Glyph>,
  // Drawn live: a frame with a folding wave.
  <Glyph key="live">
    <rect x="6" y="8" width="28" height="20" rx="3" />
    <path d="M6 22c5-4 9-4 14 0s9 4 14 0" />
    <path d="M14 33h12" />
  </Glyph>,
  // On device: a chip.
  <Glyph key="device">
    <rect x="11" y="11" width="18" height="18" rx="3" />
    <rect x="16" y="16" width="8" height="8" rx="1.5" />
    <path d="M16 6v5M24 6v5M16 29v5M24 29v5M6 16h5M6 24h5M29 16h5M29 24h5" />
  </Glyph>,
  // Your choice: a switch.
  <Glyph key="choice">
    <rect x="6" y="13" width="28" height="14" rx="7" />
    <circle cx="27" cy="20" r="4.5" />
  </Glyph>,
]

export function BendPoints({
  heading,
  points,
}: {
  heading: string
  points: readonly { title: string; body: string }[]
}) {
  return (
    <Section tone="light" aria-labelledby="bend-points-title">
      <SectionTitle id="bend-points-title" title={heading} />
      <Container width="wide" className="mt-10 md:mt-14">
        <ul className="grid gap-4 sm:grid-cols-2 md:gap-5 xl:grid-cols-4">
          {points.map((point, index) => (
            <Tile key={point.title} as="li" tone="alt" padding="md">
              {GLYPHS[index] ?? null}
              <h3 className="mt-8 font-system text-[21px] leading-[1.19] font-semibold tracking-[0.011em] md:mt-10 md:text-[24px] md:leading-[1.17] md:tracking-[0.009em]">
                {point.title}
              </h3>
              <p className="mt-3 font-system text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-soft">
                {point.body}
              </p>
            </Tile>
          ))}
        </ul>
      </Container>
    </Section>
  )
}
