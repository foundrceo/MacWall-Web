import type { ReactNode } from "react"

import { Action } from "@/components/product/action"
import { ChevronRightIcon } from "@/components/product/icons"
import { Container, Section } from "@/components/product/layout"
import { SectionTitle } from "@/components/product/section-title"
import { Tile } from "@/components/product/tile"
import { displayRelatedLinks } from "@/lib/seo/display-pages"
import {
  COLLECTION_GROUP_LABELS,
  WALLPAPER_COLLECTIONS_HUB_PATH,
  wallpaperCollectionPath,
  type WallpaperCollection,
} from "@/lib/seo/wallpaper-collections"
import { loneTile } from "@/lib/lone-tile"
import { cn } from "@/lib/utils"

/** Links a long strip shows on phones (49 text rows made the page 15,000px). */
const PHONE_LINKS = 10

export type LinkTile = { href: string; label: string; caption?: ReactNode }

/**
 * A crawlable set of links (collections, displays, related pages) as a grid
 * of small Apple tiles under a left-aligned section title: the label in
 * 17px semibold, an optional grey caption, and a chevron. Links never
 * prefetch (Tile's default), since a strip can hold dozens of them.
 *
 * Props:
 *   title   section headline (an h2)
 *   id      heading id
 *   links   { href, label, caption? }[]
 *   more    optional { label, href } shown right of the title
 *   tone    band: "light" (tiles in grey) | "alt" (tiles in white)
 */
export function LinkTiles({
  title,
  id,
  links,
  more,
  tone = "light",
  space = "default",
  className,
}: {
  title: ReactNode
  id: string
  links: readonly LinkTile[]
  more?: { label: ReactNode; href: string }
  tone?: "light" | "alt"
  space?: "tight" | "default"
  className?: string
}) {
  if (links.length === 0) return null
  // Long strips (every collection) get a denser grid and shorter tiles.
  const dense = links.length > 16
  return (
    <Section tone={tone} space={space} className={className}>
      <nav aria-labelledby={id}>
        <SectionTitle
          id={id}
          title={title}
          link={
            more ? (
              <Action href={more.href} variant="link" chevron>
                {more.label}
              </Action>
            ) : undefined
          }
        />
        <Container width="wide" className="mt-8 md:mt-12">
          <ul
            className={cn(
              "grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 md:grid-cols-3 md:gap-4",
              dense ? "lg:grid-cols-4 xl:grid-cols-5" : "xl:grid-cols-4"
            )}
          >
            {links.map((link, index) => (
              <li
                key={link.href}
                className={cn(
                  "min-w-0",
                  dense
                    ? loneTile(links.length, "md:3", "lg-xl:4", "xl:5")
                    : loneTile(links.length, "xs:2", "md-xl:3", "xl:4"),
                  // A phone gets the first ten and "All collections"; the
                  // rest stay in the HTML for wider screens and crawlers.
                  dense && index >= PHONE_LINKS && "max-md:hidden"
                )}
              >
                <Tile
                  href={link.href}
                  tone={tone === "alt" ? "paper" : "alt"}
                  padding="none"
                  className={cn(
                    "h-full flex-row items-center justify-between gap-3 rounded-tile-sm! px-5 md:px-6 squircle",
                    dense ? "min-h-[68px] py-3" : "min-h-[84px] py-4"
                  )}
                >
                  <span className="min-w-0">
                    <span className="block text-[17px] leading-[1.24] font-semibold tracking-[-0.022em] text-pretty">
                      {link.label}
                    </span>
                    {link.caption ? (
                      <span className="mt-1 block text-[14px] leading-[1.29] tracking-[-0.016em] text-ink-soft">
                        {link.caption}
                      </span>
                    ) : null}
                  </span>
                  <ChevronRightIcon className="size-4 shrink-0 text-ink-faint transition-colors duration-200 group-hover:text-link" />
                </Tile>
              </li>
            ))}
          </ul>
        </Container>
      </nav>
    </Section>
  )
}

/** Topic collections: "{name} wallpapers", plus "All collections". */
export function CollectionLinkTiles({
  title,
  id = "collection-links",
  collections,
  tone,
}: {
  title: string
  id?: string
  collections: readonly WallpaperCollection[]
  tone?: "light" | "alt"
}) {
  if (collections.length === 0) return null
  return (
    <LinkTiles
      title={title}
      id={id}
      tone={tone}
      more={{ label: "All collections", href: WALLPAPER_COLLECTIONS_HUB_PATH }}
      links={collections.map((entry) => ({
        href: wallpaperCollectionPath(entry.slug),
        label: `${entry.name} wallpapers`,
        caption: COLLECTION_GROUP_LABELS[entry.group],
      }))}
    />
  )
}

/** "By Mac display": the MacBook hub, every display page and the index. */
export function DisplayLinkTiles({
  title = "By Mac display",
  id = "display-links",
  exclude,
  tone,
  className,
}: {
  title?: string
  id?: string
  /** The current page's path, left out of the list. */
  exclude?: string
  tone?: "light" | "alt"
  className?: string
}) {
  return (
    <LinkTiles
      title={title}
      id={id}
      tone={tone}
      className={cn(className)}
      links={displayRelatedLinks(exclude)}
    />
  )
}
