import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

import { Reveal } from "./reveal.client"

/**
 * The opening of a product-page story: a small eyebrow naming the topic, a
 * big headline, and an optional intro paragraph whose key phrases are set in
 * ink (wrap them in <Em>) against a muted body.
 */
export function StoryHeader({
  eyebrow,
  title,
  intro,
  align = "center",
  size = "headline",
  as: Heading = "h2",
  className,
}: {
  eyebrow?: ReactNode
  title: ReactNode
  intro?: ReactNode
  align?: "center" | "start"
  size?: "hero" | "headline" | "section" | "headline-sm"
  as?: "h1" | "h2" | "h3"
  className?: string
}) {
  return (
    // Eases up the first time it scrolls into view (Reveal); the page's
    // first screen and the server HTML are never hidden.
    <Reveal
      as="header"
      className={cn(
        "font-system",
        align === "center" ? "mx-auto text-center" : "text-left",
        className
      )}
    >
      {eyebrow ? (
        <p className="mb-2 text-[17px] leading-[1.18] font-semibold tracking-[-0.022em] md:mb-3 md:text-[21px] md:leading-[1.1] md:tracking-[0.011em]">
          {eyebrow}
        </p>
      ) : null}
      <Heading
        className={cn(
          "font-system text-balance",
          // Story headlines (eyebrow + big two-liner): Apple's 80/84.
          (size === "hero" || size === "headline") &&
            "text-[40px] leading-[1.1] font-semibold tracking-[0em] md:text-[64px] md:leading-[1.0625] md:tracking-[-0.009em] lg:text-[80px] lg:leading-[1.05] lg:tracking-[-0.015em]",
          // Left-aligned section titles ("Take a closer look."): 48/52.
          size === "section" &&
            "text-[32px] leading-[1.125] font-semibold tracking-[0.004em] md:text-[40px] md:leading-[1.1] md:tracking-[0em] lg:text-[48px] lg:leading-[1.0834] lg:tracking-[-0.003em]",
          size === "headline-sm" &&
            "text-[32px] leading-[1.125] font-semibold md:text-headline-sm"
        )}
      >
        {title}
      </Heading>
      {intro ? (
        <div
          className={cn(
            "mt-6 text-[17px] leading-[1.47] font-normal tracking-[-0.022em] text-pretty text-ink-soft md:mt-8 md:text-[21px] md:leading-[1.381] md:tracking-[0.011em] on-dark:text-night-faint",
            align === "center" ? "mx-auto max-w-copy" : "max-w-copy"
          )}
        >
          {intro}
        </div>
      ) : null}
    </Reveal>
  )
}

/** A highlighted phrase inside a muted intro paragraph. */
export function Em({ children }: { children: ReactNode }) {
  return (
    <strong className="font-semibold text-ink-strong on-dark:text-night-ink">
      {children}
    </strong>
  )
}
