import type { ReactNode } from "react"

import { Container, Section } from "@/components/product/layout"
import { cn } from "@/lib/utils"

/**
 * The focused "status" layout used by the buying flow's utility pages
 * (/activate, /checkout/continue, /thank-you, /open, /unsubscribe/trial):
 * Apple's centred confirmation screen. One mark (app icon, spinner or
 * glyph), the page's only <h1>, one short paragraph, one row of actions and
 * an optional quiet footnote, centred in the window under the global nav.
 *
 * Plain markup with no hooks, so client pages can render it too.
 *
 * Props:
 *   mark      node above the title (SuccessMark, Spinner, StatusGlyph)
 *   title     the h1
 *   children  the paragraph(s) under the title (17/21 muted)
 *   actions   a row of pills / links
 *   footnote  small 14px line(s) under the actions (support email…)
 *   live      announce title and text changes politely (pages whose state
 *             changes after load: verifying, polling, retrying)
 *   id        h1 id (default "status-title")
 *   after     extra content under the footnote, outside the centred column
 *             (e.g. a steps list), still inside the Section
 */
export function StatusPage({
  mark,
  title,
  children,
  actions,
  footnote,
  live = false,
  id = "status-title",
  className,
  after,
}: {
  mark?: ReactNode
  title: ReactNode
  children?: ReactNode
  actions?: ReactNode
  footnote?: ReactNode
  live?: boolean
  id?: string
  className?: string
  after?: ReactNode
}) {
  return (
    <Section
      tone="light"
      space="none"
      aria-labelledby={id}
      className={cn(
        "flex min-h-[min(46rem,calc(100svh-44px))] flex-col justify-center py-20 md:py-28",
        className
      )}
    >
      <Container width="copy" className="text-center font-system">
        <div aria-live={live ? "polite" : undefined} aria-atomic={live || undefined}>
          {mark ? <div className="mb-6 flex justify-center md:mb-8">{mark}</div> : null}
          <h1
            id={id}
            className="mx-auto max-w-[18ch] text-[32px] leading-[1.125] font-semibold tracking-[0.004em] text-balance md:text-[48px] md:leading-[1.0834] md:tracking-[-0.003em]"
          >
            {title}
          </h1>
          {children ? (
            <div className="mx-auto mt-4 max-w-[34rem] text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-soft md:mt-5 md:text-[21px] md:leading-[1.381] md:tracking-[0.011em] [&_a]:text-link [&_a]:hover:underline [&_p+p]:mt-3">
              {children}
            </div>
          ) : null}
        </div>
        {actions ? (
          <div className="mt-8 flex flex-col items-center justify-center gap-x-6 gap-y-4 sm:flex-row sm:flex-wrap md:mt-10">
            {actions}
          </div>
        ) : null}
        {footnote ? (
          <div className="mx-auto mt-8 max-w-[28rem] text-[14px] leading-[1.43] tracking-[-0.016em] text-pretty text-ink-soft [&_a]:text-link [&_a]:hover:underline [&_a]:focus-visible:rounded-sm [&_a]:focus-visible:outline-2 [&_a]:focus-visible:outline-offset-2 [&_a]:focus-visible:outline-action [&_p+p]:mt-2">
            {footnote}
          </div>
        ) : null}
      </Container>
      {after}
    </Section>
  )
}
