import type { ContentBlock, ContentTableBlock } from "@/lib/content/types"

import { parseLinkItem } from "./inline"

/**
 * Splits a page's content blocks (lib/seo copy) into the lead (everything
 * before the first H2) and one group per H2, so a page can lay each group
 * out as its own band while the words stay exactly the data's.
 */

export type ContentGroup = {
  heading: string
  /** The H2 block's own `id`, when the copy sets one for deep links. */
  id?: string
  blocks: ContentBlock[]
}

export function splitSections(blocks: readonly ContentBlock[]): {
  lead: ContentBlock[]
  groups: ContentGroup[]
} {
  const lead: ContentBlock[] = []
  const groups: ContentGroup[] = []
  for (const block of blocks) {
    if (block.type === "h2") {
      groups.push({ heading: block.text, id: block.id, blocks: [] })
    } else if (groups.length === 0) {
      lead.push(block)
    } else {
      groups[groups.length - 1].blocks.push(block)
    }
  }
  return { lead, groups }
}

/** A two-product table: an empty corner header, then the two products. */
export function isVersusTable(block: ContentTableBlock): boolean {
  return block.columns.length === 3 && block.columns[0].trim() === ""
}

export function isSourcesGroup(group: ContentGroup): boolean {
  return group.heading === "Sources"
}

/** "Pick Backdrop if" / "Pick MacWall if": a single list under the heading. */
export function isPickGroup(group: ContentGroup): boolean {
  return (
    /^Pick .+ if$/.test(group.heading) &&
    group.blocks.length === 1 &&
    group.blocks[0].type === "ul"
  )
}

/** A group that is only a list of internal links ("Head-to-head comparisons"). */
export function isLinkListGroup(group: ContentGroup): boolean {
  return (
    group.blocks.length === 1 &&
    group.blocks[0].type === "ul" &&
    group.blocks[0].items.length > 1 &&
    group.blocks[0].items.every((item) => parseLinkItem(item) !== null)
  )
}

export function hasTable(group: ContentGroup): boolean {
  return group.blocks.some((block) => block.type === "table")
}

/** A group's heading id: the copy's own `id`, else the slugified heading. */
export function groupId(group: ContentGroup): string {
  return group.id ?? slugifyHeading(group.heading)
}

/** "How they differ" → "how-they-differ", for heading ids. */
export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}
