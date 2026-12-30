import type { Metadata } from "next"

import { JsonLd } from "@/components/seo/json-ld"
import { CtaBand } from "@/components/product/cta-band"
import { Faq } from "@/components/product/faq"
import { Container, Section } from "@/components/product/layout"
import { webPageWithBreadcrumbsJsonLd } from "@/lib/legal-page-json-ld"
import { macwallMarketingCopy } from "@/lib/macwall-marketing-copy"
import { macwallPricingCopy } from "@/lib/macwall-pricing-copy"
import {
  macwall,
  macwallCatalog,
  macwallTrial,
  mailtoSupport,
} from "@/lib/macwall-site"
import { MACS_PER_KEY, maxExtraSeats } from "@/lib/pricing/mac-seats"
import { MARKETING_GET_PRO_CTA } from "@/lib/pricing/marketing-pricing"
import { canonicalSiteOrigin } from "@/lib/site-url"
import { createSimplePageMetadata } from "@/lib/seo/create-page-metadata"
import { faqPageJsonLd } from "@/lib/seo/json-ld-helpers"
import { getDownloadsLabel } from "@/lib/social-proof/downloads"

import { AffiliateCallout } from "./_components/affiliate-callout"
import { AllFeatures } from "./_components/all-features"
import { PLANS_ANCHOR_ID } from "./_components/anchors"
import { PricingCompare } from "./_components/compare-table"
import { PricingPlans } from "./_components/plans.client"
import { PricingShowcase } from "./_components/showcase"

const MAX_MACS = MACS_PER_KEY + maxExtraSeats(1)

/** "MacWall pricing:" and "pay once, keep it": one heading, two tones. */
const [H1_NAME, H1_PROMISE] = macwallPricingCopy.heroH1.split(/(?<=:) /)

const PAGE_DESCRIPTION = `Get ${macwall.name} Pro for ${MACS_PER_KEY} to ${MAX_MACS} Macs with one payment. Try ${macwallCatalog.liveCountLabel} live wallpapers and your own videos free for ${macwallTrial.days} days. All updates are included.`

export const metadata: Metadata = createSimplePageMetadata({
  title: macwallPricingCopy.pageTitle,
  description: PAGE_DESCRIPTION,
  path: "/pricing",
})

/**
 * /pricing, laid out like Droppy's purchase page (owner, 2026-12-20): a Mac on
 * black plays what the license brings, and the panel beside it does the
 * buying. Then every feature on a card of its own, the trial and Pro side by side, the
 * pricing FAQ, the affiliate row and the closing call to action.
 */
/** The downloads count moves on by itself (lib/social-proof/downloads.ts). */
export const revalidate = 3600

export default async function PricingPage() {
  const downloads = await getDownloadsLabel()
  const origin = canonicalSiteOrigin()
  const jsonLd = webPageWithBreadcrumbsJsonLd({
    origin,
    pathname: "/pricing",
    pageTitle: macwallPricingCopy.pageTitle,
    headline: macwallPricingCopy.heroH1,
    description: PAGE_DESCRIPTION,
    breadcrumbName: "Pricing",
    aboutId: "#softwareapplication",
  })
  // The questions shown on this page, marked up here (answers lose their Markdown).
  const faqJsonLd = faqPageJsonLd(
    macwallPricingCopy.faq.map((item) => ({ question: item.q, answer: item.a }))
  )

  return (
    <>
      <link rel="preconnect" href="https://checkout.stripe.com" />
      <link rel="dns-prefetch" href="https://checkout.stripe.com" />
      <link rel="preconnect" href="https://js.stripe.com" />
      <link rel="dns-prefetch" href="https://js.stripe.com" />
      <JsonLd payload={jsonLd} />
      <JsonLd payload={faqJsonLd} />

      <Section
        tone="light"
        space="none"
        id={PLANS_ANCHOR_ID}
        aria-label="Buy"
        className="scroll-mt-4 pt-12 pb-20 md:pt-18 md:pb-28"
      >
        <Container width="wide">
          {/* A bold part and a grey one, as in the buy panel's own titles. */}
          <header className="text-center font-system">
            <h1 className="text-[40px] leading-[1.08] font-semibold text-balance md:text-headline lg:text-[56px] lg:leading-[1.07] lg:tracking-[-0.008em] xl:text-[64px] xl:leading-[1.05] xl:tracking-[-0.012em]">
              {H1_NAME} <span className="text-ink-soft">{H1_PROMISE}</span>
            </h1>
            <p className="mt-3.5 text-[19px] leading-[1.42] tracking-[0.012em] text-balance text-ink-soft md:mt-4 md:text-[21px] md:leading-[1.38] md:tracking-[0.011em]">
              Every feature and every update, on{" "}
              <span className="whitespace-nowrap">
                {MACS_PER_KEY} to {MAX_MACS} Macs.
              </span>{" "}
              <span className="font-semibold text-ink-strong">
                {downloads} downloads.
              </span>
            </p>
          </header>
          {/* Choices and Buy come first in the source, so phones open on
              them; from lg the Mac stands on the left. */}
          <div className="mt-10 grid grid-cols-1 gap-5 md:mt-14 lg:grid-cols-[minmax(0,13fr)_minmax(0,10fr)]">
            <div className="lg:order-2">
              <PricingPlans />
            </div>
            <div className="lg:order-1">
              <PricingShowcase />
            </div>
          </div>
        </Container>
      </Section>

      <AllFeatures />
      <PricingCompare />

      <Faq
        items={macwallPricingCopy.faq}
        title="Good questions."
        tone="light"
        defaultOpen={0}
        more={{
          lead: "Still wondering about something?",
          label: "Read the full FAQ",
          href: "/faq",
        }}
      >
        {/* The legacy FAQ's contact line, same words. */}
        <p className="mt-3 font-system text-[17px] tracking-[-0.022em] text-ink-soft">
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

      <Section tone="light" space="none" className="pb-20 md:pb-28">
        <Container width="wide">
          <AffiliateCallout />
        </Container>
      </Section>

      <CtaBand
        tone="dark"
        title={macwallMarketingCopy.underFooter.title}
        intro={macwallMarketingCopy.underFooter.lead}
        location="bottom_cta"
        primaryLabel="Download for Mac"
        pricing={{ label: MARKETING_GET_PRO_CTA, href: `#${PLANS_ANCHOR_ID}` }}
      />
    </>
  )
}
