import type { Metadata } from "next"

import { CompanyNav } from "@/components/company/company-nav"
import { ContactBento } from "@/components/contact/contact-bento"
import { PageHeader } from "@/components/product/page-header"
import { JsonLd } from "@/components/seo/json-ld"
import { macwall } from "@/lib/macwall-site"
import { createSimplePageMetadata } from "@/lib/seo/create-page-metadata"
import {
  breadcrumbListNode,
  jsonLdGraph,
  siteEntityIds,
} from "@/lib/seo/json-ld-helpers"
import { canonicalSiteOrigin } from "@/lib/site-url"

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
 * The ways to get help as a bento (`ContactBento`, owner's pick 2026-12-09):
 * Email support big, the resend-key form (#resend-key, linked from emails
 * and the app) wide, one tile per channel, the community card last.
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
      <CompanyNav current="/contact" />
      <PageHeader
        id="contact-title"
        title={<>Contact {macwall.name} support</>}
        intro={
          <p>
            Questions about your license, activation or a payment? We&apos;re
            here to help.
          </p>
        }
      />

      <ContactBento />
    </>
  )
}
