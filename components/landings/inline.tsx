import Link from "next/link"
import type { ReactNode } from "react"

/**
 * The inline Markdown the SEO copy in lib/seo uses: **bold** and
 * [label](href). Internal hrefs ("/…") use next/link; external ones open in a
 * new tab. Bold renders as <strong>, which the surrounding text styles (ink
 * against a muted intro, semibold inside Prose).
 *
 * `rel` for external links: "noopener noreferrer" by default (the legacy
 * ContentBody's), "nofollow noopener" for tables that link out to every app
 * (the legacy /compare table's).
 */

const INLINE_TOKEN = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g
const INLINE_LINK = /^\[([^\]]+)\]\(([^)]+)\)$/

export type InlineOptions = {
  /** rel for external links. */
  externalRel?: string
  /** Classes for <strong>. */
  strongClassName?: string
}

export function renderInline(
  text: string,
  { externalRel = "noopener noreferrer", strongClassName }: InlineOptions = {}
): ReactNode[] {
  return text.split(INLINE_TOKEN).flatMap((part, index): ReactNode[] => {
    if (!part) return []
    if (part.startsWith("**") && part.endsWith("**")) {
      return [
        <strong key={index} className={strongClassName}>
          {renderInline(part.slice(2, -2), { externalRel })}
        </strong>,
      ]
    }
    const link = part.match(INLINE_LINK)
    if (link) {
      const [, label, href] = link
      if (href.startsWith("/")) {
        return [
          <Link key={index} href={href} prefetch={false}>
            {label}
          </Link>,
        ]
      }
      // A section of the same page: no new tab.
      if (href.startsWith("#")) {
        return [
          <a key={index} href={href}>
            {label}
          </a>,
        ]
      }
      return [
        <a key={index} href={href} target="_blank" rel={externalRel}>
          {label}
        </a>,
      ]
    }
    return [part]
  })
}

/** The text without its Markdown: "**MacWall**" → "MacWall". */
export function plainInline(text: string): string {
  return text
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
}

const LINK_ITEM = /^\[([^\]]+)\]\((\/[^)\s]*)\)(?::\s*(.+))?$/

/**
 * A list item that is only an internal link, optionally followed by
 * ": description" ("[MacWall vs Backdrop](/alternatives/…): free tier, …").
 */
export function parseLinkItem(
  item: string
): { label: string; href: string; description?: string } | null {
  const match = item.match(LINK_ITEM)
  if (!match) return null
  return { label: match[1], href: match[2], description: match[3] }
}

const LABELLED_ITEM = /^\*\*([^*]+)\*\*:\s*([\s\S]+)$/

/** "**System Wallpaper**: macOS plays…" → { label, body }. */
export function parseLabelledItem(
  item: string
): { label: string; body: string } | null {
  const match = item.match(LABELLED_ITEM)
  return match ? { label: match[1], body: match[2] } : null
}
