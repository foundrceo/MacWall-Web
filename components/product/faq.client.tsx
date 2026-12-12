"use client"

import { useId, useState, type ReactNode } from "react"

import { cn } from "@/lib/utils"

import { ChevronDownIcon } from "./icons"

export type FaqItem = {
  q: string
  /** Plain text renders as one paragraph; a node renders as given. */
  a: ReactNode
}

/**
 * The FAQ list: one answer open at a time. Every answer is in the HTML from
 * the first render (only its `hidden` attribute changes), so search engines
 * and FAQPage structured data see all of them. Find-in-page does not search
 * closed answers (plain `hidden`, not "until-found").
 *
 * Props: items, questionAs ("h3" default; "h2" when the list has no title
 * above it), defaultOpen (index open on first render, none by default).
 */
export function FaqList({
  items,
  questionAs: Question = "h3",
  defaultOpen = null,
}: {
  items: readonly FaqItem[]
  questionAs?: "h2" | "h3" | "h4"
  defaultOpen?: number | null
}) {
  const [open, setOpen] = useState<number | null>(defaultOpen)
  const baseId = useId()

  return (
    <ul className="font-system">
      {items.map((item, index) => {
        const isOpen = open === index
        const buttonId = `${baseId}-q${index}`
        const panelId = `${baseId}-a${index}`
        return (
          <li
            key={item.q}
            className="border-b border-line on-dark:border-night-line"
          >
            <Question>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : index)}
                className="flex w-full items-center justify-between gap-6 py-6 text-left text-[19px] leading-[1.21] font-semibold tracking-[0.012em] text-ink-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action md:py-7 md:text-[24px] md:leading-[1.17] md:tracking-[0.009em] lg:text-[28px] lg:leading-[1.143] lg:tracking-[0.007em] on-dark:text-night-ink on-dark:focus-visible:outline-link-night"
              >
                <span className="text-pretty">{item.q}</span>
                <ChevronDownIcon
                  className={cn(
                    "size-5 shrink-0 text-ink-soft transition-transform duration-300 ease-apple motion-reduce:transition-none md:size-6 on-dark:text-night-soft",
                    isOpen && "rotate-180"
                  )}
                />
              </button>
            </Question>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              hidden={!isOpen}
              className="pr-10 pb-8 text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-soft md:pr-16 on-dark:text-night-soft [&_a]:text-link [&_a]:hover:underline on-dark:[&_a]:text-link-night [&_p+p]:mt-4 [&_strong]:font-semibold [&_strong]:text-ink-strong on-dark:[&_strong]:text-night-ink"
            >
              {typeof item.a === "string" ? <p>{item.a}</p> : item.a}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
