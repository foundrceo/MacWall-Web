import {
  FAQ_HUB_PATH,
  faqHubPage,
  faqLastUpdated,
  type FaqAnswer,
} from "@/lib/faq/answers"
import {
  absoluteUrl,
  breadcrumbListNode,
  faqPageJsonLd,
  jsonLdGraph,
  organizationRef,
  siteEntityIds,
} from "@/lib/seo/json-ld-helpers"

/**
 * The hub as one graph: MacWall > FAQ breadcrumbs, and the page itself typed
 * FAQPage (a WebPage subtype) with every answer as a Question. Each answer is
 * the direct answer the hub shows under its question.
 */
export function faqHubJsonLd(answers: readonly FaqAnswer[], origin: string) {
  const base = origin.replace(/\/+$/, "")
  const url = absoluteUrl(base, FAQ_HUB_PATH)
  const ids = siteEntityIds(base)
  const breadcrumb = breadcrumbListNode({
    origin: base,
    pathname: FAQ_HUB_PATH,
    name: "FAQ",
  })
  const { mainEntity } = faqPageJsonLd(
    answers.map((answer) => ({
      question: answer.question,
      answer: answer.answer,
    }))
  )

  return jsonLdGraph(breadcrumb, {
    "@type": "FAQPage",
    "@id": `${url}#webpage`,
    url,
    name: faqHubPage.headline,
    description: faqHubPage.description,
    inLanguage: "en-US",
    isPartOf: { "@id": ids.website },
    publisher: organizationRef(base),
    about: { "@id": ids.softwareApplication },
    breadcrumb: { "@id": breadcrumb["@id"] },
    datePublished: faqHubPage.publishedAt,
    dateModified: faqLastUpdated(),
    // Each Question points at its own section of the hub (`/faq#{slug}`).
    mainEntity: mainEntity.map((question, index) => ({
      ...question,
      url: absoluteUrl(base, answers[index].pathname),
    })),
  })
}
