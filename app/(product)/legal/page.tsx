import type { Metadata } from "next"
import { JsonLd } from "@/components/seo/json-ld"
import { LegalBento } from "@/components/legal/legal-bento"
import { LegalLocalNav } from "@/components/legal/legal-local-nav"
import { PageHeader } from "@/components/product/page-header"
import { LEGAL_HUB_HREF } from "@/lib/legal/documents"
import { legalHubMetadata } from "@/lib/legal/metadata"
import { webPageWithBreadcrumbsJsonLd } from "@/lib/legal-page-json-ld"
import { macwall } from "@/lib/macwall-site"
import { canonicalSiteOrigin } from "@/lib/site-url"

export const metadata: Metadata = legalHubMetadata()

const PAGE_DESCRIPTION = `${macwall.name} legal center: terms, privacy, cookies, refunds, DMCA, GDPR, CCPA, security, and more.`

export default function LegalHubPage() {
  const jsonLd = webPageWithBreadcrumbsJsonLd({
    origin: canonicalSiteOrigin(),
    pathname: LEGAL_HUB_HREF,
    pageTitle: "Legal",
    headline: `${macwall.name} Legal`,
    description: PAGE_DESCRIPTION,
    dateModifiedIso: macwall.legalEffectiveDateIso,
  })

  return (
    <>
      <JsonLd payload={jsonLd} />
      <LegalLocalNav current={LEGAL_HUB_HREF} />
      <article aria-labelledby="legal-hub-title">
        <PageHeader
          id="legal-hub-title"
          title="Terms & policies"
          intro={`The agreement you accept when you use ${macwall.name}, how your data is handled, and the rights you have over it.`}
          meta={
            <>
              Effective{" "}
              <time dateTime={macwall.legalEffectiveDateIso}>
                {macwall.legalEffectiveDate}
              </time>
            </>
          }
          className="pb-10 md:pb-14"
        />
        <LegalBento />
      </article>
    </>
  )
}
