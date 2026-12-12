import { ComparisonArticle } from "@/components/landings/comparison-article"
import { COMPARISON_SOURCES } from "@/lib/seo/comparison-facts"
import { twentyFourHourWallpaperPage } from "@/lib/seo/compare-pages"
import { createSeoPageMetadata } from "@/lib/seo/create-page-metadata"

const page = twentyFourHourWallpaperPage

export const metadata = createSeoPageMetadata(page, {
  openGraphType: "article",
  publishedTime: page.publishedAt,
  modifiedTime: page.updatedAt,
})

export default function TwentyFourHourWallpaperPage() {
  return (
    <ComparisonArticle
      page={page}
      breadcrumbName="24 Hour Wallpaper vs MacWall"
      compared={[
        {
          name: "24 Hour Wallpaper",
          url: COMPARISON_SOURCES.twentyFourHour,
          operatingSystem: "macOS 15 or later",
        },
      ]}
    />
  )
}
