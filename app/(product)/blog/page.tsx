import { BlogLibrary } from "./library.client"
import { blogTopic } from "@/lib/blog/topics"
import { BlogNav } from "@/components/articles/section-nav"
import { Container, Section } from "@/components/product/layout"
import { PageHeader } from "@/components/product/page-header"
import { JsonLd } from "@/components/seo/json-ld"
import { blogArticleLastModified, blogArticles } from "@/lib/blog"
import { createSimplePageMetadata } from "@/lib/seo/create-page-metadata"
import { collectionPageJsonLd } from "@/lib/seo/json-ld-helpers"
import type { Metadata } from "next"

const PAGE_DESCRIPTION =
  "Set live wallpapers, schedule scenes, add floating lyrics for Spotify and Apple Music, and use your MacBook notch and Lock Screen with MacWall."

export const metadata: Metadata = createSimplePageMetadata({
  title: "MacWall Guides for Wallpapers, Lyrics and Notch Hub",
  description: PAGE_DESCRIPTION,
  path: "/blog",
})

/** The newest publish or update date across the posts. */
function blogLastModified(): string | undefined {
  return blogArticles.map(blogArticleLastModified).sort().at(-1)
}

export default function BlogPage() {
  // Keep full article bodies and FAQs on the server.
  const posts = blogArticles.map(
    ({
      slug,
      category,
      publishedAt,
      title,
      headline,
      excerpt,
      description,
      readMinutes,
      keywords,
    }) => ({
      slug,
      category,
      publishedAt,
      title,
      headline,
      excerpt,
      // Tiles fall back to it only when a post has no excerpt.
      description: excerpt ? "" : description,
      readMinutes,
      keywords,
      topic: blogTopic(slug),
    })
  )

  return (
    <>
      <JsonLd
        payload={collectionPageJsonLd({
          pathname: "/blog",
          name: "MacWall Blog",
          description: PAGE_DESCRIPTION,
          breadcrumbLabel: "Blog",
          dateModified: blogLastModified(),
          items: blogArticles.map((article) => ({
            name: article.headline,
            pathname: article.pathname,
          })),
        })}
      />
      <BlogNav current="/blog" />
      <PageHeader
        id="blog-title"
        title="Blog"
        align="start"
        intro={
          <p>
            Explore {posts.length} guides to live wallpapers, music, Mac
            displays and everyday fixes.
          </p>
        }
        className="pb-10! md:pb-14!"
      />
      <Section
        tone="light"
        space="none"
        aria-label="All articles"
        className="pb-20 md:pb-28 lg:pb-32"
      >
        <Container width="wide">
          <BlogLibrary posts={posts} />
        </Container>
      </Section>
    </>
  )
}
