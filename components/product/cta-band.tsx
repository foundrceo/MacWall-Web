import type { ReactNode } from "react"

import { cn } from "@/lib/utils"
import { macwallMinimumMacOSVersion, macwallTrial } from "@/lib/macwall-site"

import { GetMacWall } from "./get-macwall"
import { Container, Section } from "./layout"
import { PricingAction } from "./tracked-action"

/**
 * The closing call to action at the end of a page: optional eyebrow, a
 * centred 48/56 headline, an intro, the platform-aware primary pill
 * (GetMacWall: Download on Macs, Send to my Mac elsewhere) beside a
 * "See pricing" text link, and the requirements note.
 *
 * Props:
 *   title            the headline (an h2)
 *   eyebrow, intro   optional; wrap key intro phrases in <Em>
 *   location         analytics location for the download / send-to-Mac
 *                    pill and the pricing link (keep the old page's string)
 *   pricingLocation  override for the pricing link only
 *   tone             "light" | "alt" (default) | "dark"
 *   primaryLabel     Mac pill label (default "Download")
 *   pricing          { label?, href? } for the link (default "See pricing",
 *                    /pricing); false hides it
 *   note             replaces the requirements line; null hides it. Default:
 *                    "Free for 24 hours. Requires macOS 15 or later."
 *   id               heading id (default "cta-title")
 *   backdrop         optional layer behind the content (the closing CTA's
 *                    AsciiWake); the words carry `data-wake-clear` so it
 *                    can keep clear of them
 *   children         extra content under the note
 */
export function CtaBand({
  title,
  eyebrow,
  intro,
  location,
  pricingLocation,
  tone = "alt",
  primaryLabel = "Download",
  pricing,
  note,
  id = "cta-title",
  className,
  backdrop,
  children,
}: {
  title: ReactNode
  eyebrow?: ReactNode
  intro?: ReactNode
  location: string
  pricingLocation?: string
  tone?: "light" | "alt" | "dark"
  primaryLabel?: ReactNode
  pricing?: { label?: ReactNode; href?: string } | false
  note?: ReactNode | null
  id?: string
  className?: string
  backdrop?: ReactNode
  children?: ReactNode
}) {
  const dark = tone === "dark"
  const requirements =
    note === undefined
      ? `Free for ${macwallTrial.hours} hours. Requires ${macwallMinimumMacOSVersion} or later.`
      : note
  return (
    <Section
      tone={tone}
      space="loose"
      aria-labelledby={id}
      // The gallery's floating bars give way to this band.
      data-closing-cta=""
      className={cn(
        backdrop ? "relative isolate overflow-hidden" : null,
        className
      )}
    >
      {backdrop}
      <Container width="page" className="relative text-center font-system">
        {eyebrow ? (
          <p className="mb-2 text-[17px] leading-[1.18] font-semibold tracking-[-0.022em] md:mb-3 md:text-eyebrow">
            {eyebrow}
          </p>
        ) : null}
        <h2
          data-wake-clear
          id={id}
          className="mx-auto max-w-[20ch] text-[32px] leading-[1.125] font-semibold tracking-[0.004em] text-balance md:text-[48px] md:leading-[1.0834] md:tracking-[-0.003em] lg:text-[56px] lg:leading-[1.0715] lg:tracking-[-0.005em]"
        >
          {title}
        </h2>
        {intro ? (
          <div
            data-wake-clear
            className="mx-auto mt-5 max-w-copy text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-soft md:mt-6 md:text-[21px] md:leading-[1.381] md:tracking-[0.011em] on-dark:text-night-faint"
          >
            {intro}
          </div>
        ) : null}
        <div
          data-wake-clear
          className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 md:mt-10"
        >
          <GetMacWall location={location} size="lg">
            {primaryLabel}
          </GetMacWall>
          {pricing === false ? null : (
            <PricingAction
              location={pricingLocation ?? location}
              href={pricing?.href}
              variant={dark ? "link-night" : "link"}
              size="text"
              chevron
            >
              {pricing?.label ?? "See pricing"}
            </PricingAction>
          )}
        </div>
        {requirements ? (
          <p
            data-wake-clear
            className="mt-6 text-fine text-ink-soft md:text-[14px] md:leading-[1.43] md:tracking-[-0.016em] on-dark:text-night-soft"
          >
            {requirements}
          </p>
        ) : null}
        {children}
      </Container>
    </Section>
  )
}
