import type { Metadata } from "next"
import type { ReactNode } from "react"

import { TrackedPricingButton } from "@/components/analytics/tracked-marketing-buttons"
import { CommerceGlyph, type GlyphName } from "@/components/commerce/glyphs"
import { actionVariants } from "@/components/product/action"
import { Faq } from "@/components/product/faq"
import { Container, Section } from "@/components/product/layout"
import { PageHeader } from "@/components/product/page-header"
import { SectionTitle } from "@/components/product/section-title"
import { JsonLd } from "@/components/seo/json-ld"
import { webPageWithBreadcrumbsJsonLd } from "@/lib/legal-page-json-ld"
import { macwallAffiliatePortalURL } from "@/lib/macwall-affiliate"
import {
  AFFILIATE_COMMISSION_PERCENT,
  macwallAffiliateCopy as copy,
} from "@/lib/macwall-affiliate-copy"
import { macwall, mailtoSupport } from "@/lib/macwall-site"
import { createSimplePageMetadata } from "@/lib/seo/create-page-metadata"
import { canonicalSiteOrigin } from "@/lib/site-url"
import { cn } from "@/lib/utils"

import { AffiliateEstimate } from "./_components/estimate.client"
import { CompanyNav } from "@/components/company/company-nav"

const PAGE_TITLE = copy.pageTitle
const PAGE_DESCRIPTION = `${copy.metaLead} Share one link in a Reel, your bio or with a friend and get paid for each purchase it brings.`

export const metadata: Metadata = createSimplePageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/affiliate",
})

/** Every partner button goes to the Affonso portal, tracked as before. */
function PartnerAction({
  location,
  ariaLabel,
  variant = "primary",
  className,
  children,
}: {
  location: string
  ariaLabel: string
  variant?: "primary" | "secondary" | "secondary-night"
  className?: string
  children: ReactNode
}) {
  return (
    <TrackedPricingButton
      href={macwallAffiliatePortalURL}
      location={location}
      external
      ariaLabel={ariaLabel}
      className={cn(actionVariants({ variant, size: "lg" }), className)}
    >
      {children}
    </TrackedPricingButton>
  )
}

const PERK_GLYPHS: Record<(typeof copy.perks)[number]["id"], GlyphName> = {
  commission: "infinity",
  channels: "link",
  cookie: "trial",
  payouts: "catalog",
}

const WAY_GLYPHS: Record<(typeof copy.ways)[number]["id"], GlyphName> = {
  reel: "video",
  friend: "people",
  sleep: "moon",
}

/**
 * /affiliate as an Apple program page: header with the partner pill, the
 * commission as one big figure, the four perks, three ways to earn, the
 * three steps (dark band), the earnings estimate, the FAQ and a closing
 * band. Copy from lib/macwall-affiliate-copy; partner links and their
 * analytics locations (affiliate_hero_partner, affiliate_steps_apply,
 * affiliate_bottom_cta) as on the legacy page.
 */
export default function AffiliatePage() {
  const jsonLd = webPageWithBreadcrumbsJsonLd({
    origin: canonicalSiteOrigin(),
    pathname: "/affiliate",
    pageTitle: PAGE_TITLE,
    headline: `${macwall.name} Affiliate Program`,
    description: PAGE_DESCRIPTION,
  })

  return (
    <>
      <JsonLd payload={jsonLd} />
      <CompanyNav current="/affiliate" />

      <PageHeader
        eyebrow={`${macwall.name} ${copy.pageTitle}`}
        size="display"
        title={`${copy.heroTitleLines[0]} ${copy.heroTitleLines[1]}`}
        intro={<p>{copy.heroLead}</p>}
        actions={
          <PartnerAction
            location="affiliate_hero_partner"
            ariaLabel="Get your free MacWall affiliate link"
          >
            {copy.primaryCta}
          </PartnerAction>
        }
        media={
          <div
            data-tone="dark-tile"
            className="relative isolate flex min-h-[22rem] flex-col items-center justify-center overflow-hidden rounded-tile bg-night px-6 py-16 text-center font-system text-night-ink squircle md:min-h-[30rem]"
          >
            {/* A soft brand glow behind the figure: decoration only. */}
            <div
              aria-hidden
              className="absolute inset-0 -z-10 bg-[radial-gradient(60%_70%_at_50%_100%,rgb(103_237_236/0.28),transparent_70%)]"
            />
            <p className="text-[96px] leading-none font-semibold tracking-[-0.03em] tabular-nums md:text-[160px] lg:text-[200px]">
              {AFFILIATE_COMMISSION_PERCENT}%
            </p>
            <p className="mt-4 text-[17px] leading-[1.47] tracking-[-0.022em] text-night-soft md:text-[21px] md:leading-[1.381] md:tracking-[0.011em]">
              on every sale you refer
            </p>
          </div>
        }
      />

      {/* The four perks */}
      <Section
        tone="light"
        space="none"
        aria-label="What you get"
        className="pb-20 md:pb-28"
      >
        <Container width="wide">
          <ul className="grid grid-cols-1 gap-x-8 gap-y-10 border-t border-line pt-10 font-system sm:grid-cols-2 lg:grid-cols-4">
            {copy.perks.map((perk) => (
              <li key={perk.id}>
                <CommerceGlyph
                  name={PERK_GLYPHS[perk.id]}
                  className="size-10 md:size-10"
                />
                <p className="mt-5 text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-soft">
                  {perk.before}
                  <strong className="font-semibold text-ink-strong">
                    {perk.highlight}
                  </strong>
                  {perk.after}
                </p>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      {/* Three ways to earn */}
      <Section tone="alt" aria-labelledby="affiliate-ways">
        <SectionTitle
          id="affiliate-ways"
          title={copy.waysTitle}
          intro={copy.waysLead}
        />
        <Container width="wide" className="mt-10 md:mt-14">
          <ul className="grid grid-cols-1 gap-4 font-system md:grid-cols-3 lg:gap-5">
            {copy.ways.map((way) => (
              <li
                key={way.id}
                className="flex min-h-[22rem] flex-col rounded-tile bg-paper p-7 squircle md:p-10"
              >
                <CommerceGlyph name={WAY_GLYPHS[way.id]} />
                <h3 className="mt-10 text-[24px] leading-[1.167] font-semibold tracking-[0.009em] text-balance md:text-title">
                  {way.title}
                </h3>
                <p className="mt-3 text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-soft">
                  {way.body}
                </p>
                <p className="mt-auto pt-8 text-[17px] leading-[1.47] font-semibold tracking-[-0.022em] text-[#248a3d]">
                  {way.earn}
                </p>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      {/* Live in three steps */}
      <Section tone="dark" aria-labelledby="affiliate-steps">
        <SectionTitle
          id="affiliate-steps"
          title={copy.socialProofTitle}
          link={
            <PartnerAction
              location="affiliate_steps_apply"
              ariaLabel="Join the MacWall affiliate program"
              variant="secondary-night"
            >
              {copy.secondaryCta}
            </PartnerAction>
          }
        />
        <Container width="wide" className="mt-10 md:mt-14">
          <ol className="grid grid-cols-1 gap-4 font-system md:grid-cols-3 lg:gap-5">
            {copy.steps.map((step) => (
              <li
                key={step.id}
                className="flex min-h-[18rem] flex-col rounded-tile bg-night-tile p-7 squircle md:min-h-[21rem] md:p-10"
              >
                <span
                  aria-hidden
                  className="text-[64px] leading-none font-semibold tracking-[-0.02em] text-night-faint tabular-nums md:text-[80px]"
                >
                  {step.id}
                </span>
                <h3 className="mt-auto pt-10 text-[24px] leading-[1.167] font-semibold tracking-[0.009em] text-balance md:text-title">
                  <span className="sr-only">Step {Number(step.id)}: </span>
                  {step.title}
                </h3>
                <p className="mt-3 text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-night-soft">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
        </Container>
      </Section>

      {/* Earnings estimate */}
      <Section tone="light" aria-labelledby="affiliate-estimate">
        <Container width="page" className="text-center font-system">
          <h2
            id="affiliate-estimate"
            className="text-[32px] leading-[1.125] font-semibold tracking-[0.004em] text-balance md:text-[48px] md:leading-[1.08] md:tracking-[-0.003em] lg:text-headline"
          >
            {copy.estimateTitle}
          </h2>
          <p className="mx-auto mt-5 max-w-copy text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-soft md:mt-6 md:text-[21px] md:leading-[1.381] md:tracking-[0.011em]">
            {copy.estimateLead}
          </p>
        </Container>
        <Container width="page" className="mt-12 md:mt-16">
          <AffiliateEstimate />
        </Container>
      </Section>

      <Faq items={copy.faq} title={copy.faqTitle} tone="alt">
        {/* The legacy FAQ's contact line, same words. */}
        <p className="mt-10 font-system text-[17px] tracking-[-0.022em] text-ink-soft">
          Something else? Write to{" "}
          <a
            href={mailtoSupport}
            className="text-link hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
          >
            {macwall.supportEmail}
          </a>
          .
        </p>
      </Faq>

      {/* Closing band */}
      <Section tone="light" space="loose" aria-labelledby="affiliate-cta-title">
        <Container width="page" className="text-center font-system">
          <h2
            id="affiliate-cta-title"
            className="mx-auto max-w-[20ch] text-[32px] leading-[1.125] font-semibold tracking-[0.004em] text-balance md:text-[48px] md:leading-[1.0834] md:tracking-[-0.003em] lg:text-[56px] lg:leading-[1.0715] lg:tracking-[-0.005em]"
          >
            {copy.bottomTitle}
          </h2>
          <p className="mx-auto mt-5 max-w-copy text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-soft md:mt-6 md:text-[21px] md:leading-[1.381] md:tracking-[0.011em]">
            {copy.bottomLead}
          </p>
          <div className="mt-8 flex justify-center md:mt-10">
            <PartnerAction
              location="affiliate_bottom_cta"
              ariaLabel="Get your free MacWall affiliate link"
            >
              {copy.primaryCta}
            </PartnerAction>
          </div>
        </Container>
      </Section>
    </>
  )
}
