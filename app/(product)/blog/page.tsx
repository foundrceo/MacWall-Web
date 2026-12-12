import { BlogTile, TileGrid } from "@/components/articles/article-tiles"
import { BlogNav } from "@/components/articles/section-nav"
import { Container, Section } from "@/components/product/layout"
import { PageHeader } from "@/components/product/page-header"
import { JsonLd } from "@/components/seo/json-ld"
import { blogArticleLastModified, blogArticles } from "@/lib/blog"
import { macwallLockScreenMacOSVersion } from "@/lib/macwall-site"
import { createSimplePageMetadata } from "@/lib/seo/create-page-metadata"
import { collectionPageJsonLd } from "@/lib/seo/json-ld-helpers"
import type { Metadata } from "next"

const PAGE_DESCRIPTION = `Guides, app comparisons and macOS news for live wallpapers on Mac, with ${macwallLockScreenMacOSVersion} Lock Screen tips and battery advice from the MacWall team.`

export const metadata: Metadata = createSimplePageMetadata({
  title: "Blog: Mac Live Wallpaper Guides and Comparisons",
  description: PAGE_DESCRIPTION,
  path: "/blog",
})

/** The newest publish or update date across the posts. */
function blogLastModified(): string | undefined {
  return blogArticles.map(blogArticleLastModified).sort().at(-1)
}

/**
 * The blog index in Apple Newsroom's format: the lead post as a wide tile,
 * then every other post as a mockup tile, in the blog's own order (pillar
 * guides first, then newest).
 */
export default function BlogPage() {
  const [lead, ...rest] = blogArticles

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
            Guides to wallpapers, the Lock Screen and screen savers on Mac, plus
            comparisons and macOS notes from the MacWall team.
          </p>
        }
        className="pb-10! md:pb-14!"
      />
      {lead ? (
        <Section tone="light" space="none" aria-label="All articles" className="pb-20 md:pb-28 lg:pb-32">
          <Container width="wide">
            <TileGrid>
              <BlogTile article={lead} lead headingAs="h2" priority />
              {rest.map((article, index) => (
                <BlogTile
                  key={article.slug}
                  article={article}
                  headingAs="h2"
                  excerpt
                  priority={index < 3}
                />
              ))}
            </TileGrid>
          </Container>
        </Section>
      ) : null}
    </>
  )
}
