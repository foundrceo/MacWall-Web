import { creatorArticles } from "@/lib/blog/articles/creators"
import { fieldArticles } from "@/lib/blog/articles/field"
import { desktopArticles } from "@/lib/blog/articles/desktop"
import { performanceArticles } from "@/lib/blog/articles/performance"
import { listeningArticles } from "@/lib/blog/articles/listening"
import { discoveryArticles } from "@/lib/blog/articles/discovery"
import { controlsArticles } from "@/lib/blog/articles/controls"
import { musicArticles } from "@/lib/blog/articles/music"
import { scheduleArticles } from "@/lib/blog/articles/schedule"
import { comparisonArticles } from "@/lib/blog/articles/comparisons"
import { explainerArticles } from "@/lib/blog/articles/explainers"
import { featureArticles } from "@/lib/blog/articles/features"
import { guideArticles } from "@/lib/blog/articles/guides"
import { macosArticles } from "@/lib/blog/articles/macos"
import { researchArticles } from "@/lib/blog/articles/research"
import { softwareArticles } from "@/lib/blog/articles/software"
import { contentWordCount, readMinutesForWords } from "@/lib/content/word-count"
import type { BlogArticle, BlogArticleInput } from "@/lib/content/types"

/**
 * Front-of-blog order: the pillar guides first, everything else by date.
 * These are the posts that own a search intent (changing the wallpaper,
 * wallpaper sizes, the Lock Screen, macOS wallpapers,
 * dynamic wallpapers), so they get the top slots and the most internal links.
 */
const featuredSlugs = [
  "how-to-set-live-wallpaper-mac",
  "spotify-apple-music-lyrics-mac",
  "macbook-wallpaper-size",
  "macbook-notch-external-monitor",
  "how-to-change-lock-screen-on-mac",
  "macos-wallpapers",
  "dynamic-wallpaper-vs-live-wallpaper-mac",
] as const

function featuredRank(slug: string): number {
  const index = featuredSlugs.indexOf(slug as (typeof featuredSlugs)[number])
  return index === -1 ? featuredSlugs.length : index
}

/** Words in a post's body and FAQ, the figure read time is computed from. */
export function blogArticleWordCount(
  article: Pick<BlogArticleInput, "sections" | "faq">
): number {
  return contentWordCount(article.sections, article.faq)
}

/** Keep published deep links and assign a unique target to every other section. */
function withSectionIds(sections: BlogArticleInput["sections"]) {
  const taken = new Set(
    sections.flatMap((block) =>
      block.type === "h2" && block.id ? [block.id] : []
    )
  )
  return sections.map((block) => {
    if (block.type !== "h2" || block.id) return block
    const base =
      block.text
        .toLowerCase()
        .replace(/['’]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "section"
    let id = base
    for (let i = 2; taken.has(id); i++) id = base + "-" + i
    taken.add(id)
    return { ...block, id }
  })
}

function withReadTime(article: BlogArticleInput): BlogArticle {
  return {
    ...article,
    sections: withSectionIds(article.sections),
    readMinutes: readMinutesForWords(blogArticleWordCount(article)),
  }
}

/** Latest of the published and updated dates (YYYY-MM-DD). */
export function blogArticleLastModified(
  article: Pick<BlogArticleInput, "publishedAt" | "updatedAt">
): string {
  return article.updatedAt && article.updatedAt > article.publishedAt
    ? article.updatedAt
    : article.publishedAt
}

export const blogArticles: BlogArticle[] = [
  ...guideArticles,
  ...scheduleArticles,
  ...creatorArticles,
  ...fieldArticles,
  ...desktopArticles,
  ...performanceArticles,
  ...listeningArticles,
  ...discoveryArticles,

  ...musicArticles,
  ...controlsArticles,
  ...comparisonArticles,
  ...featureArticles,
  ...macosArticles,
  ...explainerArticles,
  ...softwareArticles,
  ...researchArticles,
]
  .map(withReadTime)
  .sort((a, b) => {
    const rankDiff = featuredRank(a.slug) - featuredRank(b.slug)
    if (rankDiff !== 0) return rankDiff
    return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  })

export function getBlogArticle(slug: string): BlogArticle | undefined {
  return blogArticles.find((article) => article.slug === slug)
}

export function getAllBlogSlugs(): string[] {
  return blogArticles.map((article) => article.slug)
}
