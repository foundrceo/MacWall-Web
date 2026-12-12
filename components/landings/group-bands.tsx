import type { ReactNode } from "react"

import {
  LinkTiles,
  PickTiles,
  TableBand,
  TopicRows,
  type BandTone,
} from "./bands"
import {
  hasTable,
  isLinkListGroup,
  isPickGroup,
  isSourcesGroup,
  type ContentGroup,
} from "./sections"

/**
 * Lays a page's H2 groups out as bands, in reading order:
 *   - consecutive "Pick X if" lists → PickTiles (side-by-side checklists)
 *   - a list of internal links      → LinkTiles
 *   - a group holding a table       → TableBand
 *   - any other run of groups       → TopicRows (heading left, copy right)
 * "Sources" is left out and returned, so the page can close with it.
 * Bands alternate tone from `startTone`; `endTone` is the next band's.
 */
export function layoutGroups(
  groups: readonly ContentGroup[],
  {
    startTone,
    tableLabel,
    rowsLabel,
  }: {
    startTone: BandTone
    /** Prefix for table names, e.g. "MacWall and Backdrop compared". */
    tableLabel: string
    /** Name for a TopicRows band that holds several headings. */
    rowsLabel: string
  }
): { bands: ReactNode[]; sources: ContentGroup | null; endTone: BandTone } {
  const bands: ReactNode[] = []
  let sources: ContentGroup | null = null
  let tone = startTone
  const take = () => {
    const current = tone
    tone = tone === "alt" ? "light" : "alt"
    return current
  }

  let index = 0
  while (index < groups.length) {
    const group = groups[index]
    if (isSourcesGroup(group)) {
      sources = group
      index += 1
      continue
    }
    if (isPickGroup(group)) {
      const picks: ContentGroup[] = []
      while (index < groups.length && isPickGroup(groups[index])) {
        picks.push(groups[index])
        index += 1
      }
      bands.push(
        <PickTiles key={`pick-${group.heading}`} groups={picks} tone={take()} />
      )
      continue
    }
    if (isLinkListGroup(group)) {
      const list = group.blocks[0]
      bands.push(
        <LinkTiles
          key={`links-${group.heading}`}
          heading={group.heading}
          items={list.type === "ul" ? list.items : []}
          tone={take()}
        />
      )
      index += 1
      continue
    }
    if (hasTable(group)) {
      bands.push(
        <TableBand
          key={`table-${group.heading}`}
          group={group}
          tone={take()}
          tableLabel={`${tableLabel}: ${group.heading}`}
        />
      )
      index += 1
      continue
    }
    const rows: ContentGroup[] = []
    while (
      index < groups.length &&
      !isSourcesGroup(groups[index]) &&
      !isPickGroup(groups[index]) &&
      !isLinkListGroup(groups[index]) &&
      !hasTable(groups[index])
    ) {
      rows.push(groups[index])
      index += 1
    }
    bands.push(
      <TopicRows
        key={`rows-${group.heading}`}
        groups={rows}
        tone={take()}
        tableLabel={tableLabel}
        label={rowsLabel}
      />
    )
  }

  return { bands, sources, endTone: tone }
}
