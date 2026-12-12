import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

import { Container, Section } from "./layout"

/**
 * The opening of a sub-page: eyebrow, the page's one <h1>, an intro, actions
 * and optional media, as a full Section with Apple's top spacing under the
 * global nav (the nav scrolls away; a LocalNav, if any, goes above this).
 *
 * Props:
 *   title     the page h1
 *   eyebrow   small 21px 600 line above (product or section name)
 *   intro     21/29 muted paragraph (17 on phones); wrap key phrases in <Em>
 *   actions   a row of CTAs (GetMacWall, Action, PricingAction…)
 *   align     "center" (default) | "start" (left, on the 1260 column)
 *   size      "display" 80/84 (64 md, 40 phones), product heroes
 *             "title"   56/60 (48 md, 32 phones), utility pages: docs,
 *                       legal, blog index, help (default)
 *             "compact" 40/44 (32 phones), small utility pages
 *   tone      Section tone: "light" (default) | "alt" | "dark" | "dark-alt"
 *   media     node under the header (MediaSlot, picture, gallery); sits on
 *             the same column as the text ("wide" for start, "wide" too
 *             for center so media can be big)
 *   id        id for the h1 (default "page-title"; the Section is
 *             aria-labelledby it)
 *   meta      small 14px line under the intro (dates, reading time…)
 *   className extra classes on the Section; children render after media
 */
export function PageHeader({
  title,
  eyebrow,
  intro,
  actions,
  align = "center",
  size = "title",
  tone = "light",
  media,
  meta,
  id = "page-title",
  className,
  children,
}: {
  title: ReactNode
  eyebrow?: ReactNode
  intro?: ReactNode
  actions?: ReactNode
  align?: "center" | "start"
  size?: "display" | "title" | "compact"
  tone?: "light" | "alt" | "dark" | "dark-alt"
  media?: ReactNode
  meta?: ReactNode
  id?: string
  className?: string
  children?: ReactNode
}) {
  const center = align === "center"
  return (
    <Section
      tone={tone}
      space="none"
      aria-labelledby={id}
      className={cn(
        size === "display"
          ? "pt-14 pb-16 md:pt-20 md:pb-24 lg:pt-24"
          : size === "title"
            ? "pt-12 pb-14 md:pt-16 md:pb-20 lg:pt-20"
            : "pt-10 pb-12 md:pt-14 md:pb-16",
        className
      )}
    >
      <Container
        width={center ? (size === "display" ? "wide" : "page") : "wide"}
        className="font-system"
      >
        <header className={center ? "mx-auto text-center" : "text-left"}>
          {eyebrow ? (
            <p className="mb-2 text-[17px] leading-[1.18] font-semibold tracking-[-0.022em] md:mb-3 md:text-eyebrow">
              {eyebrow}
            </p>
          ) : null}
          <h1
            id={id}
            className={cn(
              "font-semibold text-balance",
              center ? "mx-auto" : size === "display" && "max-w-[20ch]",
              size === "display" &&
                "text-[40px] leading-[1.1] tracking-[0em] md:text-[64px] md:leading-[1.0625] md:tracking-[-0.009em] lg:text-[80px] lg:leading-[1.05] lg:tracking-[-0.015em]",
              size === "title" &&
                "text-[32px] leading-[1.125] tracking-[0.004em] md:text-[48px] md:leading-[1.0834] md:tracking-[-0.003em] lg:text-[56px] lg:leading-[1.0715] lg:tracking-[-0.005em]",
              size === "compact" &&
                "text-[32px] leading-[1.125] tracking-[0.004em] md:text-headline-sm"
            )}
          >
            {title}
          </h1>
          {intro ? (
            <div
              className={cn(
                "mt-5 text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-soft md:mt-6 on-dark:text-night-faint",
                size !== "compact" &&
                  "md:text-[21px] md:leading-[1.381] md:tracking-[0.011em]",
                "max-w-copy",
                center && "mx-auto",
                "[&_a]:text-link [&_a]:hover:underline on-dark:[&_a]:text-link-night [&_p+p]:mt-4"
              )}
            >
              {intro}
            </div>
          ) : null}
          {meta ? (
            <p className="mt-4 text-[14px] leading-[1.43] tracking-[-0.016em] text-ink-soft on-dark:text-night-soft">
              {meta}
            </p>
          ) : null}
          {actions ? (
            <div
              className={cn(
                "mt-8 flex flex-wrap items-center gap-x-6 gap-y-4",
                center && "justify-center"
              )}
            >
              {actions}
            </div>
          ) : null}
        </header>
      </Container>
      {media ? (
        <Container width="wide" className="mt-10 md:mt-14 lg:mt-16">
          {media}
        </Container>
      ) : null}
      {children}
    </Section>
  )
}
