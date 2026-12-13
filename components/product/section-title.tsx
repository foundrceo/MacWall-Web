import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

import { Container } from "./layout"
import { Reveal } from "./reveal.client"

/**
 * Section headings in Apple's left-aligned pattern.
 *
 * SectionTitle — "Get the highlights.": a 48/52 headline (32 on phones) on
 * the 1260px column, with an optional link on the right (bottom-aligned on
 * desktop, under the title on phones). Renders its own Container.
 *   title      the heading text (use <br /> for a deliberate two-liner)
 *   link       optional node, e.g. <Action variant="link" chevron …> or
 *              <PricingAction variant="link" …>
 *   intro      optional 21/29 muted paragraph under the title (Em for ink)
 *   id         id for the heading (point the Section's aria-labelledby here)
 *   as         "h2" (default) | "h3"
 *   width      Container width, "wide" (default) | "page"
 *   className  extra classes on the Container
 *
 * SubTitle — "Whatever shape your day takes.": a 40/44 heading (28 on
 * phones), optional muted second line. Bare heading, no Container.
 *   title, muted?, id?, as ("h3" default | "h2" | "h4"), className?
 */
export function SectionTitle({
  title,
  link,
  intro,
  id,
  as: Heading = "h2",
  width = "wide",
  className,
}: {
  title: ReactNode
  link?: ReactNode
  intro?: ReactNode
  id?: string
  as?: "h2" | "h3"
  width?: "wide" | "page"
  className?: string
}) {
  return (
    <Container width={width} className={cn("font-system", className)}>
      {/* Eases up the first time it scrolls into view (Reveal). */}
      <Reveal>
        <div className="flex flex-col items-start gap-4 md:flex-row md:items-end md:justify-between md:gap-8">
          <Heading
            id={id}
            className="text-[32px] leading-[1.125] font-semibold tracking-[0.004em] text-balance md:text-[48px] md:leading-[1.08] md:tracking-[-0.003em] lg:text-headline"
          >
            {title}
          </Heading>
          {link ? <div className="shrink-0 md:mb-2">{link}</div> : null}
        </div>
        {intro ? (
          <div className="mt-5 max-w-copy text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-soft md:mt-6 md:text-[21px] md:leading-[1.381] md:tracking-[0.011em] on-dark:text-night-faint">
            {intro}
          </div>
        ) : null}
      </Reveal>
    </Container>
  )
}

export function SubTitle({
  title,
  muted,
  id,
  as: Heading = "h3",
  className,
}: {
  title: ReactNode
  muted?: ReactNode
  id?: string
  as?: "h2" | "h3" | "h4"
  className?: string
}) {
  return (
    <Heading
      id={id}
      className={cn(
        "font-system text-[28px] leading-[1.143] font-semibold tracking-[0.007em] text-balance md:text-[32px] md:leading-[1.125] md:tracking-[0.004em] lg:text-headline-sm",
        className
      )}
    >
      {title}
      {muted ? (
        <span className="block text-ink-faint on-dark:text-night-faint">
          {muted}
        </span>
      ) : null}
    </Heading>
  )
}
