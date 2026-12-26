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
  "lamine-yamal",
  "mudryk",
  // Cricket and tennis
  "dhoni",
  "kohli",
  "federer",
  // Motorsport
  "verstappen",
  "charles-leclerc",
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

/** Matches any of the entries as whole words of folded text. */
function anyOf(entries: readonly string[]): RegExp {
  return new RegExp(`(?:^|-)(?:${entries.join("|")})(?:-|$)`)
}

const PERSON = anyOf(REAL_PEOPLE)
const FULL_NAMES = REAL_PEOPLE.filter((entry) => entry.includes("-")).map(
  (entry) => entry.split("-")
)

/**
 * Surnames that are also the name of something else: Yamal is a peninsula in
 * Siberia, Leclerc a French tank. Words around the name decide. When none do,
 * a catalog record is held and a bare slug is not judged.
 */
const SHARED_SURNAMES = [
  {
    name: anyOf(["yamal"]),
    person: anyOf([
      "lamine",
      "football",
      "soccer",
      "barcelona",
      "barca",
      "spain",
      "fifa",
      "world-cup",
    ]),
    other: anyOf([
      "peninsula",
      "nenets",
      "siberian?",
      "russian?",
      "arctic",
      "tundra",
      "reindeer",
      "icebreaker",
    ]),
  },
  {
    name: anyOf(["leclerc"]),
    person: anyOf([
      "charles",
      "ferrari",
      "scuderia",
      "f1",
      "formula",
      "racing",
      "grand-prix",
      "lap",
      "driver",
    ]),
    other: anyOf(["tanks?", "amx", "mbt", "army", "military", "armou?red"]),
  },
]

/**
 * A title about a thing, not a person. Uploads often tag a stadium, a crest
 * or a car with the player or driver linked to it, so a name found only in
 * the tags doesn't hold these. A name in the title or slug always does.
 */
const THING = anyOf([
  "stadium",
  "arena",
  "logo",
  "emblem",
  "crest",
  "flag",
  "ball",
  "car",
  "livery",
])

/**
 * Makes and models that say which car a Cars title is about. A Cars title
 * without one ("Sunset Lap") is generic, so its tags count.
 */
const NAMED_CAR = anyOf([
  "911",
  "alfa-romeo",
  "alpine",
  "amg",
  "aston-martin",
  "audi",
  "aventador",
  "bentley",
  "bmw",
  "bugatti",
  "cadillac",
  "challenger",
  "charger",
  "chevrolet",
  "corvette",
  "cybertruck",
  "delorean",
  "dodge",
  "ferrari",
  "ford",
  "gt-?r",
  "haas",
  "honda",
  "huracan",
  "jaguar",
  "koenigsegg",
  "lamborghini",
  "lexus",
  "lotus",
  "maserati",
  "mazda",
  "mclaren",
  "mercedes",
  "mitsubishi",
  "mustang",
  "nissan",
  "pagani",
  "porsche",
  "range-rover",
  "red-bull",
  "rolls-royce",
  "subaru",
  "supra",
  "tesla",
  "toyota",
  "volkswagen",
  "volvo",
  "williams",
])

/** Lowercase words joined by hyphens, accents removed. */
function fold(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

export type WallpaperHold = "source" | "likeness"

/** Whether `text` names a real person; `context` settles a shared surname. */
function namesPerson(text: string, context: string): boolean {
  return (
    PERSON.test(text) ||
    SHARED_SURNAMES.some(
      ({ name, person, other }) =>
        name.test(text) && (person.test(context) || !other.test(context))
    )
  )
}

/**
 * The hold a URL shows by itself. It misses a person named only in the title
 * or tags, or by a shared surname alone: use `wallpaperHold` with a record.
 */
export function wallpaperSlugHold(slug: string): WallpaperHold | null {
  if (SOURCE_SUFFIX.test(slug)) return "source"
  const words = fold(slug)
  const person =
    PERSON.test(words) ||
    SHARED_SURNAMES.some(
      (surname) => surname.name.test(words) && surname.person.test(words)
    )
  return person ? "likeness" : null
}

/** The hold on a catalog record: its canonical slug, then name, then tags. */
export function wallpaperHold(
  slug: string,
  wallpaper: { name: string; tags: readonly string[]; category: string }
): WallpaperHold | null {
  const bySlug = wallpaperSlugHold(slug)
  if (bySlug) return bySlug
  const title = `${fold(slug)}-${fold(wallpaper.name)}`
  const tags = wallpaper.tags.map(fold)
  const context = [title, ...tags].join("-")
  if (namesPerson(title, context)) return "likeness"
  if (
    THING.test(title) ||
    (wallpaper.category.toLowerCase() === "cars" && NAMED_CAR.test(title))
  ) {
    return null
  }
  return tags.some((tag) => namesPerson(tag, context)) ||
    // Older uploads split a name into one tag per word: "sydney", "sweeney".
    FULL_NAMES.some((name) => name.every((word) => tags.includes(word)))
    ? "likeness"
    : null
}
