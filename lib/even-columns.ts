/**
 * Columns for a grid that shows four across on a wide screen: four, unless
 * three leaves a fuller last row (9 tiles make 3 x 3, not 4 + 4 + 1).
 */
export function evenColumns(count: number): 3 | 4 {
  const lastRow = (columns: number) => (count % columns || columns) / columns
  return lastRow(3) > lastRow(4) ? 3 : 4
}
