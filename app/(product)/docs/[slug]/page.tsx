import { notFound } from "next/navigation"
import { ArticleBody } from "@/components/articles/article-body"
import { ArticleFaq } from "@/components/articles/article-faq"
import { ArticleHeader } from "@/components/articles/article-header"
import { formatArticleDate } from "@/components/articles/date"
import { GuideTileSection } from "@/components/articles/related"
import { HelpNav } from "@/components/articles/section-nav"
import { Section } from "@/components/product/layout"
import { JsonLd } from "@/components/seo/json-ld"
import { sourceCitations } from "@/lib/content/sources"
import {
  DOCS_SECTION_LABELS,
  docsPages,
  getAllDocsSlugs,
  getDocsPage,
} from "@/lib/docs/pages"
import { articleJsonLd, faqPageJsonLd } from "@/lib/seo/json-ld-helpers"
import { ogImageForPath } from "@/lib/seo/og-images"
import { createSeoPageMetadata } from "@/lib/seo/create-page-metadata"
import { canonicalSiteOrigin } from "@/lib/site-url"
import type { Metadata } from "next"

type RouteParams = { params: Promise<{ slug: string }> }

export function generateStaticParams(): { slug: string }[] {
  return getAllDocsSlugs().map((slug) => ({ slug }))
}

export async function generateMetadata({
  params,
}: RouteParams): Promise<Metadata> {
  const { slug } = await params
  const page = getDocsPage(slug)
  if (!page) return {}
  return createSeoPageMetadata(page, {
    openGraphType: "article",
    publishedTime: page.publishedAt,
    modifiedTime: page.updatedAt,
  })
}

export default async function DocsDetailPage({ params }: RouteParams) {
  const { slug } = await params
  const page = getDocsPage(slug)
  if (!page) notFound()

  const siblings = docsPages.filter(
    (candidate) =>
      candidate.section === page.section && candidate.slug !== page.slug
  )

  return (
    <>
      <JsonLd
        payload={articleJsonLd({
          origin: canonicalSiteOrigin(),
          pathname: page.pathname,
          headline: page.headline,
          description: page.description,
          datePublished: page.publishedAt,
          dateModified: page.updatedAt,
          image: ogImageForPath(page.pathname)?.url,
          section: { name: "Docs", pathname: "/docs" },
          breadcrumbName: page.navLabel,
          type: "TechArticle",
          about: "#softwareapplication",
          citation: sourceCitations(page.sources),
        })}
      />
      {page.faq && page.faq.length > 0 ? (
        <JsonLd payload={faqPageJsonLd(page.faq)} />
      ) : null}

      <HelpNav />
      <ArticleHeader
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Docs", href: "/docs" },
        ]}
        eyebrow={DOCS_SECTION_LABELS[page.section]}
        title={page.headline}
        lead={<p>{page.description}</p>}
        meta={
          <span>
            Updated{" "}
            <time dateTime={page.updatedAt}>
              {formatArticleDate(page.updatedAt)}
            </time>
          </span>
        }
      />
      <Section tone="light" space="none" className="pb-20 md:pb-28">
        <ArticleBody sections={page.sections} />
      </Section>
      {page.faq && page.faq.length > 0 ? <ArticleFaq faq={page.faq} /> : null}
      <GuideTileSection
        id="docs-more-title"
        title="More in this section"
        tone={page.faq && page.faq.length > 0 ? "light" : "alt"}
        items={siblings.map((sibling) => ({
          href: sibling.pathname,
          title: sibling.navLabel,
          description: sibling.description,
        }))}
      />
    </>
  )
}
