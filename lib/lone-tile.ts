/**
 * Class for the last tile of a grid when it would sit alone on its row: it
 * takes the whole row, so no grid ends in one card and a hole. One call per
 * breakpoint range and column count; the strings are spelled out because
 * Tailwind reads them from the source.
 */
const SPAN = {
  "xs:2": "min-[420px]:max-md:last:col-span-2",
  "sm:2": "sm:max-lg:last:col-span-2",
  "md:3": "md:max-lg:last:col-span-3",
  "md-xl:3": "md:max-xl:last:col-span-3",
  "lg:3": "lg:last:col-span-3",
  "lg-xl:4": "lg:max-xl:last:col-span-4",
  "xl:4": "xl:last:col-span-4",
  "xl:5": "xl:last:col-span-5",
} as const

export type GridRange = keyof typeof SPAN

export function loneTile(
  count: number,
  ...ranges: readonly GridRange[]
): string {
  return ranges
    .filter((range) => {
      const columns = Number(range.split(":")[1])
      return count > columns && count % columns === 1
    })
    .map((range) => SPAN[range])
    .join(" ")
}
