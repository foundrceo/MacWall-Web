import { blogCoverAlt } from "@/lib/blog/cover-alt"
import Link from "next/link"
import { ArticleBody } from "@/components/articles/article-body"
import { ArticleCta } from "@/components/articles/article-cta.client"
import { ArticleHeader, MetaDot } from "@/components/articles/article-header"
import { ArticleFaq } from "@/components/articles/article-faq"
import { BlogThumb } from "@/components/articles/blog-thumb"
import { formatArticleDate } from "@/components/articles/date"
import { RelatedBlogArticles } from "@/components/articles/related"
import { BlogNav } from "@/components/articles/section-nav"
import { ChevronDownIcon } from "@/components/product/icons"
import { Container, Section } from "@/components/product/layout"
import { JsonLd } from "@/components/seo/json-ld"
import {
  blogArticleLastModified,
  getAllBlogSlugs,
  getBlogArticle,
} from "@/lib/blog"
import {
  getRelatedBlogArticles,
  getRelatedGuides,
} from "@/lib/blog/partition-articles"
import { blogArticleImageCrops, blogTilePoster } from "@/lib/blog/tile-media"
import {
  BLOG_CATEGORY_LABELS,
  type BlogArticle,
  type ContentVideoBlock,
} from "@/lib/content/types"
import {
  articleJsonLd,
  faqPageJsonLd,
  jsonLdGraph,
  videoObjectJsonLd,
  type ArticleCitation,
} from "@/lib/seo/json-ld-helpers"
import { createSeoPageMetadata } from "@/lib/seo/create-page-metadata"
import { canonicalSiteOrigin } from "@/lib/site-url"
import type { Metadata } from "next"
import { notFound } from "next/navigation"

type PageProps = {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  return getAllBlogSlugs().map((slug) => ({ slug }))
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params
  const article = getBlogArticle(slug)
  if (!article) return {}

  const poster = blogTilePoster(slug, article.category, "og")
  const posterUrl = poster.startsWith("http")
    ? poster
    : `${canonicalSiteOrigin()}${poster}`

  return createSeoPageMetadata(article, {
    openGraphType: "article",
    publishedTime: article.publishedAt,
    modifiedTime: blogArticleLastModified(article),
    // Use the same illustration as the article, cropped for social previews.
    image: {
      url: posterUrl,
      width: 1200,
      height: 630,
      alt: blogCoverAlt[slug] ?? article.headline,
    },
  })
}

const MARKDOWN_LINK = /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/

/**
 * The external pages a post's "Sources" list links to, for the Article's
 * `citation`: the first link of each item after the "Sources" heading.
 */
function articleCitations(article: BlogArticle): ArticleCitation[] {
  const heading = article.sections.findIndex(
    (block) => block.type === "h2" && block.text === "Sources"
  )
  const list = heading === -1 ? undefined : article.sections[heading + 1]
  if (!list || list.type !== "ul") return []
  return list.items.flatMap((item) => {
    const link = item.match(MARKDOWN_LINK)
    return link ? [{ name: link[1], url: link[2] }] : []
  })
}

function videoBlocks(article: BlogArticle): ContentVideoBlock[] {
  return article.sections.filter(
    (block): block is ContentVideoBlock => block.type === "video"
  )
}

export default async function BlogArticlePage({ params }: PageProps) {
  const { slug } = await params
  const article = getBlogArticle(slug)
  if (!article) notFound()

  const origin = canonicalSiteOrigin()
  const videos = videoBlocks(article)
  const structuredData = jsonLdGraph(
    articleJsonLd({
      origin,
      pathname: article.pathname,
      headline: article.headline,
      description: article.description,
      datePublished: article.publishedAt,
      dateModified: blogArticleLastModified(article),
      image: blogArticleImageCrops(slug),
      citation: articleCitations(article),
      mentions: "#softwareapplication",
    }),
    article.faq && article.faq.length > 0 ? faqPageJsonLd(article.faq) : null,
    ...videos.map((video, index) =>
      videoObjectJsonLd({
        origin,
        pathname: article.pathname,
        name: video.caption,
        description: video.caption,
        thumbnailUrl: video.poster,
        uploadDate: video.uploadDate,
        contentUrl: video.src,
        duration: video.durationIso,
        width: video.width,
        height: video.height,
        clips: video.clips,
        fragment: index === 0 ? "video" : `video-${index + 1}`,
      })
    )
  )

  const relatedArticles = getRelatedBlogArticles(slug)
  const relatedGuides = getRelatedGuides(slug)
  const coverSrc = blogTilePoster(slug, article.category, "tile")

  const contents = article.sections.flatMap((block) =>
    block.type === "h2" && block.id ? [{ id: block.id, label: block.text }] : []
  )
  if (article.faq?.length)
    contents.push({ id: "article-faq", label: "Frequently asked questions" })

  const showUpdated = Boolean(
    article.updatedAt && article.updatedAt > article.publishedAt
  )

  return (
    <>
      <JsonLd payload={structuredData} />
      <BlogNav />
      <ArticleHeader
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Blog", href: "/blog" },
          { label: article.title, href: article.pathname },
        ]}
        eyebrow={BLOG_CATEGORY_LABELS[article.category]}
        title={article.headline}
        lead={<p>{article.description}</p>}
        meta={
          <>
            {/* Who stands behind the blog, not who wrote this post: the
                structured data keeps the company as author. */}
            <span>
              <Link href="/about" className="hover:underline" prefetch={false}>
                MacWall team
              </Link>
              , led by founder and CEO foundrceo
            </span>
            <MetaDot />
            <span>{article.readMinutes} min read</span>
            <MetaDot />
            <span>
              Published{" "}
              <time dateTime={article.publishedAt}>
                {formatArticleDate(article.publishedAt)}
              </time>
            </span>
            {showUpdated && article.updatedAt ? (
              <>
                <MetaDot />
                <span>
                  Updated{" "}
                  <time dateTime={article.updatedAt}>
                    {formatArticleDate(article.updatedAt)}
                  </time>
                </span>
              </>
            ) : null}
          </>
        }
        media={
          <BlogThumb
            src={coverSrc}
            alt={blogCoverAlt[slug] ?? article.headline}
            sizes="(min-width: 1120px) 980px, 88vw"
            priority
            className="rounded-tile squircle"
          />
        }
      />
      <Section tone="light" space="none" className="pb-20 md:pb-28">
        {contents.length > 2 ? (
          <Container width="copy" className="mb-8 font-system">
            <details className="group border-y border-line">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-sm py-4 text-[17px] leading-[1.24] font-semibold tracking-[-0.022em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action [&::-webkit-details-marker]:hidden">
                In this article
                <ChevronDownIcon className="size-4 shrink-0 text-ink-soft transition-transform duration-300 ease-apple group-open:rotate-180 motion-reduce:transition-none" />
              </summary>
              <nav aria-label="In this article">
                <ol className="space-y-2.5 pt-1 pb-5 text-[17px] leading-[1.29] tracking-[-0.022em] text-ink-soft">
                  {contents.map(({ id, label }) => (
                    <li key={id}>
                      <a href={`#${id}`} className="rounded-sm hover:text-ink-strong hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action">
                        {label}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            </details>
          </Container>
        ) : null}
        <ArticleBody
          sections={article.sections}
          afterFirstSection={<ArticleCta slug={article.slug} pageType="blog" />}
        />
      </Section>
      {article.faq && article.faq.length > 0 ? (
        <ArticleFaq faq={article.faq} />
      ) : null}
      <RelatedBlogArticles
        articles={relatedArticles}
        guides={relatedGuides}
        tone={article.faq && article.faq.length > 0 ? "light" : "alt"}
      />
    </>
  )
}
