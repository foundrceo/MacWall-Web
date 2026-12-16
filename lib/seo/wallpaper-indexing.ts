/**
 * Detail URLs held out of search by the catalog review rules. Apply this
 * only to the canonical slug, never category names, free-form tags or the
 * whole football collection. A stadium is not a player's likeness.
 *
 * Also used by the standalone SEO checker, so keep this file dependency-free.
 */
const SOURCE_SUFFIX =
  /-(?:moewalls|wallhaven)-com(?:-[0-9a-f]{8}(?:-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})?)?$/i
const PLAYER_NAME =
  /(?:^|-)(?:ronaldo|cristiano|cr7|messi|mbapp[eé]?|neymar|haaland)(?:-|$)/i

export function wallpaperSlugHold(slug: string): "source" | "likeness" | null {
  if (SOURCE_SUFFIX.test(slug)) return "source"
  if (PLAYER_NAME.test(slug)) return "likeness"
  return null
}
