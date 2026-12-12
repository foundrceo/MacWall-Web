import Link from "next/link"

import { Action } from "@/components/product/action"
import { Container, Section } from "@/components/product/layout"
import {
  LEGAL_DOCUMENTS,
  type LegalDocument,
  type LegalDocumentSlug,
} from "@/lib/legal/documents"
import { macwall } from "@/lib/macwall-site"
import { cn } from "@/lib/utils"

import { ArrowRight, ChevronRight, LegalGlyph } from "./legal-icons"

type Tone = "light" | "dark"

const CTA: Record<LegalDocumentSlug, string> = {
  terms: "Read the terms",
  privacy: "Read the policy",
  refund: "How refunds work",
  "acceptable-use": "Read the rules",
  cookies: "See the cookies",
  dmca: "Report an issue",
  security: "How we protect it",
  subprocessors: "See the list",
  gdpr: "Your EU rights",
  ccpa: "Your California rights",
}

/** What the big Terms tile lists: real section names of /legal/terms. */
const TERMS_POINTS = [
  "Your license key",
  "Prices, payment and taxes",
  "The free trial",
  "Refunds and disputed charges",
  "Catalog and community content",
  "Acceptable use",
]

function doc(slug: LegalDocumentSlug): LegalDocument {
  const found = LEGAL_DOCUMENTS.find((d) => d.slug === slug)
  if (!found) throw new Error(`Unknown legal document ${slug}`)
  return found
}

const cardBase =
  "group relative isolate flex h-full flex-col rounded-bento p-7 font-system squircle transition-colors duration-300 ease-apple focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none md:p-8"

const cardTone: Record<Tone, string> = {
  light:
    "bg-paper-alt text-ink-strong hover:bg-paper-sunk/70 focus-visible:outline-action",
  dark: "bg-night-tile text-night-ink hover:bg-white/[0.09] focus-visible:outline-link-night",
}

function LegalCard({
  slug,
  tone = "light",
  feature = false,
  className,
}: {
  slug: LegalDocumentSlug
  tone?: Tone
  /** A big tile: larger title and the longer summary. */
  feature?: boolean
  className?: string
}) {
  const d = doc(slug)
  const dark = tone === "dark"
  return (
    <li className={cn("flex", className)}>
      <Link
        href={d.href}
        prefetch={false}
        className={cn(cardBase, cardTone[tone], "w-full")}
      >
        <LegalGlyph
          name={slug}
          className={cn(
            feature ? "size-9" : "size-7",
            dark ? "text-night-ink" : "text-ink-strong"
          )}
        />
        <h3
          className={cn(
            "mt-5 font-semibold text-balance",
            feature
              ? "text-[28px] leading-[1.143] tracking-[0.007em] md:mt-8 md:text-[40px] md:leading-[1.1] md:tracking-[0em]"
              : "text-[21px] leading-[1.19] tracking-[0.011em] md:text-[24px] md:leading-[1.1667] md:tracking-[0.009em]"
          )}
        >
          {d.title}
        </h3>
        <span className="sr-only">: </span>
        <p
          className={cn(
            "mt-3 text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty",
            feature &&
              "md:mt-4 md:max-w-[30rem] md:text-[19px] md:leading-[1.42]",
            dark ? "text-night-soft" : "text-ink-soft"
          )}
        >
          {feature ? d.metaDescription : d.description}
        </p>
        {feature && slug === "terms" ? (
          <div className="mt-10 hidden max-w-[30rem] md:block">
            <p
              className={cn(
                "text-[14px] leading-[1.43] font-semibold tracking-[-0.016em]",
                dark ? "text-night-soft" : "text-ink-soft"
              )}
            >
              What’s inside
            </p>
            <ul
              className={cn(
                "mt-4 grid gap-3.5 text-[17px] leading-[1.24] tracking-[-0.022em]",
                dark ? "text-night-ink" : "text-ink-strong"
              )}
            >
              {TERMS_POINTS.map((point) => (
                <li key={point} className="flex items-center gap-3">
                  <span
                    aria-hidden
                    className={cn(
                      "size-1.5 shrink-0 rounded-full",
                      dark ? "bg-night-soft" : "bg-ink-strong/45"
                    )}
                  />
                  {point}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        <span
          aria-hidden
          className={cn(
            "mt-auto flex items-center gap-1.5 pt-8 text-[17px] leading-[1.24] font-semibold tracking-[-0.022em]",
            dark ? "text-night-ink" : "text-ink-strong"
          )}
        >
          {CTA[slug]}
          <ArrowRight className="size-4 transition-transform duration-300 ease-apple group-hover:translate-x-1 motion-reduce:transition-none" />
        </span>
      </Link>
    </li>
  )
}

/**
 * The last card of the /legal bento: questions about the policies go to
 * support (owner, 2026-12-09: a card, close to the tiles, not a band).
 */
function LegalContactCard() {
  return (
    <li className="flex sm:col-span-2 lg:col-span-4">
      <section
        aria-labelledby="legal-contact-title"
        className="w-full rounded-bento bg-paper-alt px-6 py-14 text-center font-system squircle md:px-12 md:py-20"
      >
        <h2
          id="legal-contact-title"
          className="mx-auto max-w-[24ch] text-[28px] leading-[1.143] font-semibold tracking-[0.007em] text-balance md:text-[40px] md:leading-[1.1] md:tracking-[0em]"
        >
          Questions about these policies?
        </h2>
        <p className="mx-auto mt-4 max-w-copy text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-soft md:text-[21px] md:leading-[1.381] md:tracking-[0.011em]">
          Ask us about the terms, your privacy, a refund or your data, and
          you’ll get an answer by email.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
          <Action
            href={`mailto:${macwall.supportEmail}`}
            variant="primary"
            size="lg"
          >
            Email support
          </Action>
          <Action href="/contact" variant="link" size="text">
            Other ways to reach us
            <ChevronRight className="size-[0.85em] translate-y-[0.03em]" />
          </Action>
        </div>
      </section>
    </li>
  )
}

/**
 * The /legal bento (owner's pick "B · Featured", 2026-12-09): Terms big with
 * its real sections listed, Privacy wide, the other documents as small
 * tiles, the two privacy-rights pages half width, and the contact card
 * across the last row.
 * Four columns from lg, two from sm, one on phones.
 */
export function LegalBento() {
  return (
    <Section
      space="none"
      aria-label="Legal documents"
      className="pb-20 md:pb-28"
    >
      <Container width="wide">
        <ul className="grid gap-4 sm:grid-cols-2 md:gap-5 lg:auto-rows-[minmax(15rem,auto)] lg:grid-cols-4">
          <LegalCard
            slug="terms"
            feature
            className="sm:col-span-2 lg:row-span-2"
          />
          <LegalCard slug="privacy" feature className="sm:col-span-2" />
          <LegalCard slug="refund" />
          <LegalCard slug="acceptable-use" />
          <LegalCard slug="cookies" />
          <LegalCard slug="dmca" />
          <LegalCard slug="security" />
          <LegalCard slug="subprocessors" />
          <LegalCard slug="gdpr" className="lg:col-span-2" />
          <LegalCard slug="ccpa" className="lg:col-span-2" />
          <LegalContactCard />
        </ul>
      </Container>
    </Section>
  )
}
