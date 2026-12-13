import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

import { Action } from "./action"
import { FaqList, type FaqItem } from "./faq.client"
import { Container, Section } from "./layout"

export type { FaqItem }

/**
 * Apple's FAQ block ("Questions, answered."): a centred 48/52 headline (owner, 2026-12-13)
 * on the 1260 column over a centred ~800px list where one answer opens at a
 * time. Pass the same items you feed to faqPageJsonLd, so the visible FAQ
 * and the structured data match.
 *
 * Props:
 *   items        { q: string; a: string | ReactNode }[]
 *   title        headline (default "Questions, answered."); null for no
 *                headline (questions then become h2s)
 *   id           section id (default "faq"); the headline gets `${id}-title`
 *   tone         "light" (default) | "alt" | "dark" | "dark-alt"
 *   space        Section padding (default "default")
 *   more         optional closing line, e.g. { lead: "Still wondering about
 *                something?", label: "Read the full FAQ", href: "/faq" }
 *   defaultOpen  index of the answer open on first render
 *   children     extra content under the list (inside the list column)
 */
export function Faq({
  items,
  title = "Questions, answered.",
  id = "faq",
  tone = "light",
  space = "default",
  more,
  defaultOpen = null,
  className,
  children,
}: {
  items: readonly FaqItem[]
  title?: ReactNode | null
  id?: string
  tone?: "light" | "alt" | "dark" | "dark-alt"
  space?: "none" | "tight" | "default" | "loose"
  more?: { lead?: ReactNode; label: ReactNode; href: string }
  defaultOpen?: number | null
  className?: string
  children?: ReactNode
}) {
  const titleId = `${id}-title`
  const dark = tone === "dark" || tone === "dark-alt"
  return (
    <Section
      tone={tone}
      space={space}
      aria-labelledby={title ? titleId : undefined}
      aria-label={title ? undefined : "Frequently asked questions"}
      id={id}
      className={className}
    >
      {title ? (
        <Container width="wide">
          <h2
            id={titleId}
            className="text-center font-system text-[32px] leading-[1.125] font-semibold tracking-[0.004em] text-balance md:text-[48px] md:leading-[1.08] md:tracking-[-0.003em] lg:text-headline"
          >
            {title}
          </h2>
        </Container>
      ) : null}
      <Container
        className={cn(
          "max-w-[calc(50rem+3rem)] lg:max-w-[50rem]",
          title ? "mt-10 md:mt-14" : null
        )}
      >
        <FaqList
          items={items}
          questionAs={title ? "h3" : "h2"}
          defaultOpen={defaultOpen}
        />
        {more ? (
          <p className="mt-10 font-system text-[17px] tracking-[-0.022em] text-ink-soft on-dark:text-night-soft">
            {more.lead ? <>{more.lead} </> : null}
            <Action
              href={more.href}
              variant={dark ? "link-night" : "link"}
              chevron
            >
              {more.label}
            </Action>
          </p>
        ) : null}
        {children}
      </Container>
    </Section>
  )
}
