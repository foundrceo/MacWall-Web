import Link from "next/link"
import type { ReactNode } from "react"

const INLINE_LINK = /^\[([^\]]+)\]\(([^)]+)\)$/

/**
 * The inline Markdown the content modules (lib/blog, lib/docs, lib/faq) write in their text: `code`, **bold** and [label](href). Internal
 * hrefs (starting with "/") use next/link; everything else opens in a new
 * tab. A link may sit inside bold. Same grammar as the legacy renderers, new
 * markup: the surrounding <Prose> styles the strong, code and link elements.
 */
export function renderInline(text: string): ReactNode[] {
  const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g)
  return tokens.map((part, index) => {
    if (part.length > 2 && part.startsWith("`") && part.endsWith("`")) {
      return <code key={index}>{part.slice(1, -1)}</code>
    }

    if (part.length > 4 && part.startsWith("**") && part.endsWith("**")) {
      return <strong key={index}>{renderInline(part.slice(2, -2))}</strong>
    }

    const link = part.match(INLINE_LINK)
    if (link) {
      const [, label, href] = link
      if (href.startsWith("/")) {
        return (
          <Link key={index} href={href} prefetch={false}>
            {label}
          </Link>
        )
      }
      // A section of the same page: no new tab.
      if (href.startsWith("#")) {
        return (
          <a key={index} href={href}>
            {label}
          </a>
        )
      }
      return (
        <a key={index} href={href} target="_blank" rel="noopener noreferrer">
          {label}
        </a>
      )
    }

    return part
  })
}
