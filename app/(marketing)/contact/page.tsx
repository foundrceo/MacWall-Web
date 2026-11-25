import type { Metadata } from "next"
import Link from "next/link"

import { legalLinkProse } from "@/components/legal/legal-classes"
import {
  landingPageH1,
  landingPageLead,
} from "@/components/macwall-marketing/landing-type"
import {
  MarketingBodySection,
  MarketingTitleSection,
} from "@/components/macwall-marketing/marketing-inner-page"
import { ResendKeyForm } from "@/components/macwall-marketing/resend-key-form"
import { macwall } from "@/lib/macwall-site"
import { JsonLd } from "@/components/seo/json-ld"
import { createSimplePageMetadata } from "@/lib/seo/create-page-metadata"
import {
  breadcrumbListNode,
  jsonLdGraph,
  siteEntityIds,
} from "@/lib/seo/json-ld-helpers"
import { canonicalSiteOrigin } from "@/lib/site-url"
import { cn } from "@/lib/utils"

const PAGE_TITLE = `Contact ${macwall.name} Support`
const PAGE_DESCRIPTION = `Contact ${macwall.name} support: license keys, activation, billing and refunds. We reply by email within 1 to 2 business days.`

export const metadata: Metadata = createSimplePageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/contact",
})

/**
 * Customer-service contact page: payment processors expect support details,
 * the legal business name and an address to be easy to find on the site.
 */
export default function ContactPage() {
  const origin = canonicalSiteOrigin()
  const ids = siteEntityIds(origin)
  const breadcrumb = breadcrumbListNode({
    origin,
    pathname: "/contact",
    name: "Contact",
  })
  return (
    <>
      <JsonLd
        payload={jsonLdGraph(breadcrumb, {
          "@type": "ContactPage",
          "@id": `${origin}/contact#webpage`,
          url: `${origin}/contact`,
          name: PAGE_TITLE,
          description: PAGE_DESCRIPTION,
          inLanguage: "en-US",
          isPartOf: { "@id": ids.website },
          breadcrumb: { "@id": breadcrumb["@id"] },
          // The Organization node itself lives in the root layout's graph.
          mainEntity: { "@id": ids.organization },
        })}
      />
      <MarketingTitleSection
        className="text-center"
        aria-labelledby="contact-title"
      >
        <h1 id="contact-title" className={cn(landingPageH1, "md:text-4xl")}>
          Contact {macwall.name} support
        </h1>
        <p className={cn(landingPageLead, "mx-auto text-center")}>
          Questions about your license, activation or a payment? We&apos;re here
          to help.
        </p>
      </MarketingTitleSection>
      <MarketingBodySection>
        <div
          className={cn(
            "mx-auto max-w-2xl space-y-6 px-6 py-10 text-muted-foreground lg:px-8",
            legalLinkProse
          )}
        >
          <section className="space-y-2">
            <h2 className="text-lg font-medium text-foreground">Support</h2>
            <p>
              Email{" "}
              <a href={`mailto:${macwall.supportEmail}`}>
                {macwall.supportEmail}
              </a>
              . We reply within 1 to 2 business days, usually sooner. For
              license or payment questions, write from the email you paid with
              so we can find your purchase.
            </p>
          </section>

          <section id="resend-key" className="scroll-mt-24 space-y-3">
            <h2 className="text-lg font-medium text-foreground">
              Lost your license key?
            </h2>
            <p>
              Enter the email you paid with, or the receipt number from your
              Stripe receipt. We&apos;ll email the key to the address used at
              checkout.
            </p>
            <ResendKeyForm />
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-medium text-foreground">
              Billing and refunds
            </h2>
            <p>
              {macwall.name} Pro is a one-time purchase with no subscription. If
              something is wrong with a charge, email us and we&apos;ll fix it,
              usually within 1 to 2 business days. See the{" "}
              <Link href="/legal/refund">Refund Policy</Link> and{" "}
              <Link href="/legal/terms">Terms of Service</Link>.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-medium text-foreground">Help docs</h2>
            <p>
              Setup, activation and moving a license to a new Mac are covered in
              the <Link href="/docs">docs</Link>.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-medium text-foreground">Company</h2>
            <p>
              Our terms and policies, including who sells {macwall.name}, are in
              the <Link href="/legal">legal center</Link>.
            </p>
          </section>
        </div>
      </MarketingBodySection>
    </>
  )
}
