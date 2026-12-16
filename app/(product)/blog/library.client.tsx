"use client"

import { useState } from "react"
import { Search } from "lucide-react"
import {
  BlogTile,
  TileGrid,
  type BlogTileArticle,
} from "@/components/articles/article-tiles"
import { filterArticles } from "@/lib/blog/search"
import { cn } from "@/lib/utils"

type Entry = BlogTileArticle & { topic: string; keywords: string[] }

export function BlogLibrary({ posts }: { posts: Entry[] }) {
  const [filter, setFilter] = useState("")
  const [search, setSearch] = useState("")
  const topics = [...new Set(posts.map((post) => post.topic))]
  const filtered = filterArticles(posts, filter, search)
  const isFiltered = Boolean(filter || search)
  function clear() {
    setFilter("")
    setSearch("")
  }

  return (
    <>
      <div className="mb-7 flex flex-wrap items-center gap-x-5 gap-y-4 font-system">
        <div
          role="group"
          aria-label="Filter articles by topic"
          className="flex min-w-[min(100%,560px)] flex-1 flex-wrap gap-2"
        >
          {["", ...topics].map((topic) => (
            <button
              key={topic}
              type="button"
              aria-pressed={topic === filter}
              onClick={() => setFilter(topic)}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action",
                topic === filter
                  ? "bg-ink-strong text-paper"
                  : "bg-paper-alt text-ink-strong hover:bg-paper-sunk"
              )}
            >
              {topic || "All articles"}
            </button>
          ))}
        </div>
        <label className="flex w-full items-center gap-2 rounded-full border border-current/20 px-4 py-2 text-ink-soft focus-within:ring-2 focus-within:ring-action sm:w-56">
          <Search aria-hidden="true" size={17} className="shrink-0" />
          <input
            type="search"
            aria-label="Search articles"
            placeholder="Search articles"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="min-w-0 flex-1 bg-transparent text-base text-ink-strong outline-none placeholder:text-ink-soft"
          />
        </label>
      </div>
      <div
        className={
          isFiltered
            ? "mb-6 flex items-baseline gap-4 font-system text-sm text-ink-soft"
            : "sr-only"
        }
      >
        <span role="status">
          {filtered.length} {filtered.length === 1 ? "article" : "articles"}
          {filter ? " in " + filter : ""}
        </span>
        {isFiltered && (
          <button
            type="button"
            className="text-action hover:underline"
            onClick={clear}
          >
            Clear filters
          </button>
        )}
      </div>
      {filtered.length ? (
        <TileGrid>
          {filtered.map((article, index) => (
            <BlogTile
              key={article.slug}
              article={article}
              lead={!isFiltered && index === 0}
              headingAs="h2"
              excerpt
              priority={index === 0}
            />
          ))}
        </TileGrid>
      ) : (
        <p className="py-12 text-center font-system text-lg">
          No articles found. Try a shorter phrase or another topic.
        </p>
      )}
    </>
  )
}
