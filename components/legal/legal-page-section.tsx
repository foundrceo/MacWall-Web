import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

export type LegalSectionProps = {
  /** Anchor for the heading; the on-page contents link to it. */
  id: string
  /** Heading text; also the label in the on-page contents. */
  title: string
  children: ReactNode
  className?: string
}

/**
 * One numbered section of a legal document (inside `LegalPage`). The number
 * comes from the CSS counter the document body resets, so pages carry no
 * numbers of their own; `LegalPage` reads these elements to build the
 * contents rail in the same order.
 *
 * Typography is the surrounding <Prose>: h2 28/32 (32/36 from md), body
 * 17/25, lists, links, code.
 */
export function LegalSection({
  id,
  title,
  children,
  className,
}: Readonly<LegalSectionProps>) {
  return (
    <section
      aria-labelledby={id}
      className={cn("pt-8 md:pt-10 [&>*+*]:mt-[1.1em]", className)}
    >
      <h2
        id={id}
        className="scroll-mt-4! [counter-increment:legal-section] before:content-[counter(legal-section)_'._']"
      >
        {title}
      </h2>
      {children}
    </section>
  )
}
