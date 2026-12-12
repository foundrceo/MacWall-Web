import { LocalNav } from "@/components/product/local-nav.client"

/**
 * The local navs of the help and reading pages. Render as the page's first
 * element, above the header.
 */

const HELP_LINKS = [
  { label: "Help center", href: "/docs" },
  { label: "FAQ", href: "/faq" },
  { label: "What’s new", href: "/changelog" },
  { label: "Contact", href: "/contact" },
] as const

/** "Help": /docs, /faq and the docs articles. */
export function HelpNav({ current }: { current?: string }) {
  return (
    <LocalNav
      title="Help"
      titleHref="/docs"
      links={HELP_LINKS}
      current={current}
    />
  )
}

const BLOG_LINKS = [
  { label: "All articles", href: "/blog" },
  { label: "Help center", href: "/docs" },
  { label: "What’s new", href: "/changelog" },
] as const

/** "Blog": the blog index and posts. */
export function BlogNav({ current }: { current?: string }) {
  return (
    <LocalNav
      title="Blog"
      titleHref="/blog"
      links={BLOG_LINKS}
      current={current}
    />
  )
}
