import type { BlogArticle } from "@/lib/content/types"

type Searchable = Pick<
  BlogArticle,
  "headline" | "title" | "excerpt" | "keywords"
> & { topic: string }

function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
}

export function filterArticles<T extends Searchable>(
  posts: T[],
  filter: string,
  search: string
): T[] {
  const terms = normalize(search).split(" ").filter(Boolean)
  return posts.filter((post) => {
    if (filter && filter !== post.topic) return false
    if (!terms.length) return true
    const text = normalize(
      [
        post.headline,
        post.title,
        post.topic,
        post.excerpt,
        ...post.keywords,
      ].join(" ")
    )
    return terms.every((term) => text.includes(term))
  })
}
