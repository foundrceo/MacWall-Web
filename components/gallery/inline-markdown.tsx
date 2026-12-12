import Link from "next/link"
import type { ReactNode } from "react"

/**
 * The catalog copy's inline Markdown (`**bold**` and `[label](href)`), as
 * plain elements that take their look from the block around them (PageHeader
 * intros, Prose, tiles). Bold renders in ink, like <Em>; internal links use
 * next/link without prefetch, external ones open in a new tab.
 */
const INLINE_TOKEN = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g
const INLINE_LINK = /^\[([^\]]+)\]\(([^)\s]+)\)$/

export function renderInlineMarkdown(
  text: string,
  keyPrefix = ""
): ReactNode[] {
  return text
    .split(INLINE_TOKEN)
    .filter(Boolean)
    .map((part, index) => {
      const key = `${keyPrefix}${index}`
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong
            key={key}
            className="font-semibold text-ink-strong on-dark:text-night-ink"
          >
            {renderInlineMarkdown(part.slice(2, -2), `${key}-`)}
          </strong>
        )
      }
      const link = part.match(INLINE_LINK)
      if (link) {
        const [, label, href] = link
        return href.startsWith("/") ? (
          <Link key={key} href={href} prefetch={false}>
            {label}
          </Link>
        ) : (
          <a key={key} href={href} target="_blank" rel="noopener noreferrer">
            {label}
          </a>
        )
      }
      return part
    })
}
