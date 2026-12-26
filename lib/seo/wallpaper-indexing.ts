/**
 * Detail URLs held out of search by the catalog review rules. A held page
 * stays listed and working: it is only `noindex` and out of the sitemap.
 * Never apply this to category names or whole collections.
 *
 * Also used by the edge worker and the standalone SEO checker, so keep this
 * file dependency-free.
 */
const SOURCE_SUFFIX =
  /-(?:moewalls|wallhaven)-com(?:-[0-9a-f]{8}(?:-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})?)?$/i

/**
 * TEMPORARY, 2026-12-26 (owner decision): wallpapers about a real,
 * identifiable person stay out of search until the rights to use that
 * person's likeness are verified. To release a person once they are cleared,
 * remove their entry here.
 *
 * Each entry is matched as whole words against the folded slug, name and
 * tags ("Kylian Mbappé" reads as "kylian-mbappe"). List a surname alone only
 * when it can't mean anything else: "senna" is also a McLaren and a game
 * character, and "hamilton" is also a city. Fictional characters, including
 * ones played by an actor, and religious or mythological figures don't
 * belong here.
 */
const REAL_PEOPLE = [
  // Football
  "ronaldo",
  "cristiano",
  "cr7",
  "messi",
  // "mbapp": what an old slug keeps when the accented letter was dropped.
  "mbappe",
  "mbapp",
  "neymar",
  "haaland",
  "yamal",
  "mudryk",
  // Cricket and tennis
  "dhoni",
  "kohli",
  "federer",
  // Motorsport
  "verstappen",
  "leclerc",
  "lewis-hamilton",
  "lando-norris",
  "oscar-piastri",
  "ayrton-senna",
  "senna-formula",
  // Music, film and online
  "blackpink",
  "jennie-kim",
  "jenniekim",
  "gracie-abrams",
  "kanye",
  "sabrina-carpenter",
  "taylor-swift",
  "sydney-sweeney",
  "ishowspeed",
  "elon-musk",
] as const

const PERSON = new RegExp(`(?:^|-)(?:${REAL_PEOPLE.join("|")})(?:-|$)`)

/**
 * A title about a thing, not a person. Uploads often tag a stadium, a crest
 * or a car with the player or driver linked to it, so a name found only in
 * the tags doesn't hold these. A name in the title or slug always does.
 */
const THING =
  /(?:^|-)(?:stadium|arena|logo|emblem|crest|flag|ball|car|livery)(?:-|$)/

/** Lowercase words joined by hyphens, accents removed. */
function fold(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
}

export type WallpaperHold = "source" | "likeness"

/** The hold a URL shows by itself. Prefer `wallpaperHold` with a record. */
export function wallpaperSlugHold(slug: string): WallpaperHold | null {
  if (SOURCE_SUFFIX.test(slug)) return "source"
  if (PERSON.test(fold(slug))) return "likeness"
  return null
}

/** The hold on a catalog record: its canonical slug, then name, then tags. */
export function wallpaperHold(
  slug: string,
  wallpaper: { name: string; tags: readonly string[]; category: string }
): WallpaperHold | null {
  const bySlug = wallpaperSlugHold(slug)
  if (bySlug) return bySlug
  const name = fold(wallpaper.name)
  if (PERSON.test(name)) return "likeness"
  if (
    wallpaper.category.toLowerCase() === "cars" ||
    THING.test(name) ||
    THING.test(fold(slug))
  ) {
    return null
  }
  return wallpaper.tags.some((tag) => PERSON.test(fold(tag)))
    ? "likeness"
    : null
}
