import Link from "next/link"
import type { ReactNode } from "react"

const LINK = /^\[([^\]]+)\]\(([^)]+)\)$/

/**
 * The tiny inline Markdown the content modules use (lib/seo/landing-pages
 * and friends): **bold** and [label](href). Internal links use next/link;
 * external ones open in a new tab. Unstyled: the surrounding Prose / intro
 * styles bold and links.
 */
export function InlineText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g)
  return (
    <>
      {parts.map((part, index): ReactNode => {
        if (!part) return null
        if (part.startsWith("**") && part.endsWith("**")) {
          return (
            <strong key={index}>
              <InlineText text={part.slice(2, -2)} />
            </strong>
          )
        }
        const link = part.match(LINK)
        if (link) {
          const [, label, href] = link
          return href.startsWith("/") ? (
            <Link key={index} href={href} prefetch={false}>
              {label}
            </Link>
          ) : (
            <a key={index} href={href} target="_blank" rel="noopener noreferrer">
              {label}
            </a>
          )
        }
        return part
      })}
    </>
  )
}

/** The same text with the Markdown marks removed (for aria labels, alt). */
export function plainText(text: string): string {
  return text
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
}
