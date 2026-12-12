import { ReferenceNav } from "@/components/company/company-nav"
import { ReferenceArticle } from "@/components/company/reference-article"
import { Faq } from "@/components/product/faq"
import { PageHeader } from "@/components/product/page-header"
import { JsonLd } from "@/components/seo/json-ld"
import { getMacwallAiInfoPage } from "@/lib/ai/macwall-ai-info"
import { webPageWithBreadcrumbsJsonLd } from "@/lib/legal-page-json-ld"
import { macwall } from "@/lib/macwall-site"
import { createSeoPageMetadata } from "@/lib/seo/create-page-metadata"
import { faqPageJsonLd } from "@/lib/seo/json-ld-helpers"
import { canonicalSiteOrigin } from "@/lib/site-url"
import type { Metadata } from "next"

export function generateMetadata(): Metadata {
  return createSeoPageMetadata(getMacwallAiInfoPage())
}

/**
 * Prices on this page come from the sale-aware helper at render time; the
 * sale-boundary cron revalidates /ai-info when a sale starts or ends.
 */
export default function AiInfoPage() {
  const origin = canonicalSiteOrigin()
  const page = getMacwallAiInfoPage()

  return (
    <>
      <JsonLd
        payload={webPageWithBreadcrumbsJsonLd({
          origin,
          pathname: page.pathname,
          pageTitle: page.title,
          headline: page.headline,
          description: page.description,
          dateModifiedIso: macwall.productInfoLastReviewedIso,
          aboutId: "#softwareapplication",
          breadcrumbName: "AI product information",
        })}
      />
      {page.faq ? <JsonLd payload={faqPageJsonLd(page.faq)} /> : null}
      <ReferenceNav current="/ai-info" />
      <PageHeader
        align="start"
        title={page.headline}
        intro={<p>{page.description}</p>}
        meta={`Last reviewed ${macwall.productInfoLastReviewedLabel} · App version ${macwall.currentVersion}`}
      />
      <ReferenceArticle sections={page.sections} leadLabel="Product identity" />
      {page.faq && page.faq.length > 0 ? (
        <Faq
          tone="alt"
          title="Frequently asked questions"
          items={page.faq.map((item) => ({ q: item.question, a: item.answer }))}
        />
      ) : null}
    </>
  )
}
