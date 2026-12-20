import type { Metadata } from "next"

import { JsonLd } from "@/components/seo/json-ld"
import { CtaBand } from "@/components/product/cta-band"
import { Faq } from "@/components/product/faq"
import { Section } from "@/components/product/layout"
import { PageHeader } from "@/components/product/page-header"
import { Em } from "@/components/product/story-header"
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

import { PLANS_ANCHOR_ID } from "./_components/anchors"
import { PricingCompare } from "./_components/compare-table"
import { PricingIncentives } from "./_components/incentives"
import { PricingPlans } from "./_components/plans.client"
import { PricingUnlocks } from "./_components/unlocks"

const MAX_MACS = MACS_PER_KEY + maxExtraSeats(1)

const PAGE_DESCRIPTION = `Get ${macwall.name} Pro for ${MACS_PER_KEY} to ${MAX_MACS} Macs with one payment. Try ${macwallCatalog.liveCountLabel} live wallpapers and your own videos free for ${macwallTrial.hours} hours. All updates are included.`

export const metadata: Metadata = createSimplePageMetadata({
  title: macwallPricingCopy.pageTitle,
  description: PAGE_DESCRIPTION,
  path: "/pricing",
})

/**
 * /pricing in the format of Apple's buy + product pages: header, the Pro
 * card with its Mac-count slider (the client island with every checkout
 * link), everything in the app, a plan comparison table, the buying policies, the pricing FAQ
 * and the closing call to action.
 */
export default function PricingPage() {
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

      <PageHeader
        eyebrow="Pricing"
        size="display"
        title={macwallPricingCopy.heroH1}
        intro={
          <p className="text-balance">
            {macwallCatalog.liveCountLabel} live wallpapers, a live Lock
            Screen and your own videos, on every Mac you use. One license
            covers {MACS_PER_KEY} to {MAX_MACS} Macs.{" "}
            <Em>Pay once, keep every future update</Em>, and{" "}
            <Em>
              try the catalog and Lock Screen free for {macwallTrial.hours}{" "}
              hours first
            </Em>
            .
          </p>
        }
        meta={
          <>
            {macwall.pro.socialProofDownloads} downloads
            <span aria-hidden> · </span>
            {macwall.refundWindowDays}-day money-back
            <span aria-hidden> · </span>
            Key by email
          </>
        }
        className="pb-10 md:pb-14"
      />

      <Section
        tone="alt"
        space="none"
        id={PLANS_ANCHOR_ID}
        aria-label="Plans"
        className="scroll-mt-16 py-14 md:py-20 lg:py-24"
      >
        <PricingPlans />
      </Section>

      <PricingUnlocks />
      <PricingCompare />
      <PricingIncentives />

      <Faq
        items={macwallPricingCopy.faq}
        title="Good questions."
        tone="alt"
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
