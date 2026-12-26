import type { Focus, Size } from "@/lib/tools/geometry"

/** Layout for the collage maker: whole pixels, no DOM, so tests can run it. */

export const COLLAGE_MIN = 2
export const COLLAGE_MAX = 9

export type CollageLayout = "even" | "large"
export type Cell = { x: number; y: number; width: number; height: number }

const ROWS: Readonly<Record<number, readonly number[]>> = {
  1: [1],
  2: [2],
  3: [3],
  4: [2, 2],
  5: [3, 2],
  6: [3, 3],
  7: [4, 3],
  8: [4, 4],
  9: [3, 3, 3],
}

/** Beside one large photo the space is tall, so the rest stack in short rows. */
const SIDE_ROWS: Readonly<Record<number, readonly number[]>> = {
  2: [1, 1],
  3: [1, 1, 1],
  4: [2, 2],
  5: [2, 2, 1],
  6: [2, 2, 2],
  7: [2, 2, 2, 1],
  8: [2, 2, 2, 2],
}

/** Photos per row, top to bottom. */
export function collageRows(count: number): readonly number[] {
  return ROWS[count] ?? []
}

/**
 * Splits a length into parts with a gap between them. The edges are rounded,
 * not the parts, so nothing drifts and no hairline shows.
 */
function split(start: number, length: number, parts: number, gap: number) {
  const part = (length - gap * (parts - 1)) / parts
  return Array.from({ length: parts }, (_, i) => {
    const from = Math.round(start + i * (part + gap))
    const to = Math.round(start + i * (part + gap) + part)
    return { from, size: to - from }
  })
}

function grid(area: Cell, rows: readonly number[], gap: number): Cell[] {
  return split(area.y, area.height, rows.length, gap).flatMap((row, r) =>
    split(area.x, area.width, rows[r], gap).map((column) => ({
      x: column.from,
      y: row.from,
      width: column.size,
      height: row.size,
    }))
  )
}

/** Where each photo goes. `top` stays empty, for the menu bar beside a notch. */
export function collageCells({
  width,
  height,
  top,
  gap,
  count,
  layout,
}: Size & {
  top: number
  gap: number
  count: number
  layout: CollageLayout
}): Cell[] {
  const area: Cell = {
    x: gap,
    y: top + gap,
    width: width - gap * 2,
    height: height - top - gap * 2,
  }
  if (layout === "even" || count < 3) return grid(area, collageRows(count), gap)
  const [left, right] = split(area.x, area.width, 2, gap)
  return [
    { x: left.from, y: area.y, width: left.size, height: area.height },
    ...grid(
      { ...area, x: right.from, width: right.size },
      SIDE_ROWS[count - 1],
      gap
    ),
  ]
}

/** The cell under a point, or null in a gap. */
export function cellAt(point: Focus, cells: readonly Cell[]): number | null {
  const index = cells.findIndex(
    (cell) =>
      point.x >= cell.x &&
      point.x < cell.x + cell.width &&
      point.y >= cell.y &&
      point.y < cell.y + cell.height
  )
  return index < 0 ? null : index
}
