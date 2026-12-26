import { ComparisonArticle } from "@/components/landings/comparison-article"
import { COMPARISON_SOURCES } from "@/lib/seo/comparison-facts"
import { macwallVsWallperPage } from "@/lib/seo/landing-pages"
import { createSeoPageMetadata } from "@/lib/seo/create-page-metadata"

const page = macwallVsWallperPage

export const metadata = createSeoPageMetadata(page, {
  openGraphType: "article",
  publishedTime: page.publishedAt,
  modifiedTime: page.updatedAt,
})

export default function MacwallVsWallperPage() {
  return (
    <ComparisonArticle
      page={page}
      breadcrumbName="MacWall vs Wallper"
      compared={[
        {
          name: "Wallper",
          url: COMPARISON_SOURCES.wallper,
          operatingSystem: "macOS 14.6 or later",
        },
      ]}
    />
  )
}
