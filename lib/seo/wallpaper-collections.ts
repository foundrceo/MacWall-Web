import type { ContentFaq } from "@/lib/content/types"
import {
  macwall,
  macwallLockScreenMacOSVersion,
  macwallMinimumMacOSVersion,
} from "@/lib/macwall-site"
import { paletteMatches, type PaletteRule } from "@/lib/seo/color-name"
import { GALLERY_PAGE_SIZE } from "@/lib/seo/gallery-pages"

/**
 * Curated, keyword-researched wallpaper collections served at
 * `/wallpapers/collections/{slug}`.
 *
 * Catalog tags are free-form (mixed case, split words, near-duplicates), so raw
 * tags make poor landing pages. Each collection instead names the topic people
 * actually search for ("gojo wallpaper", "rain live wallpaper") and matches it
 * against wallpaper names and tags with case-insensitive patterns. Colour
 * collections also match the palette measured from each poster.
 *
 * Collections below `COLLECTION_MIN_WALLPAPERS` matches are served `noindex`
 * and left out of the sitemap, so a thin topic never ships as a doorway page.
 * Collections the rights gate holds back (`collectionPublishable`) are not
 * built at all.
 */

export const COLLECTION_MIN_WALLPAPERS = 6

/** Wallpapers per collection page, the gallery's page size, so `/page/{n}` lines up. */
export const COLLECTION_PAGE_SIZE = GALLERY_PAGE_SIZE

/** Wallpapers listed in a collection's Markdown twin, which has no pages. */
export const COLLECTION_GRID_LIMIT = 48

export type WallpaperCollectionGroup =
  | "anime"
  | "heroes"
  | "gaming"
  | "sports"
  | "cars"
  | "moods"
  | "space"
  | "colors"

export const COLLECTION_GROUP_LABELS: Record<WallpaperCollectionGroup, string> =
  {
    anime: "Anime",
    heroes: "Heroes & movies",
    gaming: "Gaming",
    sports: "Sports",
    cars: "Cars",
    moods: "Moods & places",
    space: "Space",
    colors: "Colors",
  }

/**
 * TEST, 2026-12-26: moods, places and colours come before the character and
 * brand groups on the collections hub and its Markdown twin. Set to `false`
 * to go back to the old order.
 */
export const GENERIC_COLLECTION_GROUPS_FIRST: boolean = true

const GENERIC_GROUPS = ["moods", "space", "colors"] as const
const CHARACTER_AND_BRAND_GROUPS = [
  "anime",
  "heroes",
  "gaming",
  "cars",
  "sports",
] as const

export const COLLECTION_GROUP_ORDER: readonly WallpaperCollectionGroup[] =
  GENERIC_COLLECTION_GROUPS_FIRST
    ? [...GENERIC_GROUPS, ...CHARACTER_AND_BRAND_GROUPS]
    : [...CHARACTER_AND_BRAND_GROUPS, ...GENERIC_GROUPS]

/**
 * What a collection's topic is: a generic subject (rain, neon, pixel art), a
 * fictional franchise, a brand, or a real person.
 */
export type CollectionRights =
  "generic" | "franchise" | "trademark" | "likeness"

export type WallpaperCollection = {
  slug: string
  /** Topic name as people type it: "Gojo", "Spider-Man", "Rain". */
  name: string
  group: WallpaperCollectionGroup
  rights: CollectionRights
  /** Every member passed the rights review. Generic topics don't need one. */
  rightsCleared: boolean
  /** `<title>` without the site suffix (root layout appends it). */
  title: string
  /** H1, when "{name} live wallpapers for Mac" misses what people search for. */
  headline?: string
  /** Meta description, 140–160 characters. */
  description: string
  keywords: string[]
  /** Unique opening paragraph (inline Markdown allowed). */
  intro: string
  /** Case-insensitive regex sources tested against the name and every tag. */
  patterns: string[]
  /** Name/tag patterns that disqualify a wallpaper (e.g. "dragon" but not Dragon Ball). */
  exclude?: string[]
  /** Colour collections: wallpapers whose measured palette fits also belong. */
  palette?: PaletteRule
  /**
   * While fewer than `minimum` wallpapers match `patterns`, wallpapers that
   * match these follow them, so a seasonal page isn't empty before its
   * loops are published.
   */
  fallback?: { minimum: number; patterns: string[]; exclude?: string[] }
  /** The thing the page is about, for structured data. Only unambiguous ones. */
  entity?: { name: string; sameAs: readonly string[] }
  /** Catalog category most of the collection lives in, for the internal link. */
  category: string
  /** One topic-specific question on top of the shared FAQ. */
  faq: ContentFaq
  related: string[]
}

/**
 * Ends every collection's intro, right under the H1: many visitors search for
 * PC and phone wallpapers, so they learn this before the grid.
 */
const MAC_ONLY_LINE = `For Mac only, on ${macwallMinimumMacOSVersion} or later. There is no Windows or phone version.`

function collection(entry: WallpaperCollection): WallpaperCollection {
  // A draft without an intro stays empty, so nothing links to it yet.
  const intro = entry.intro.trim()
  return { ...entry, intro: intro ? `${intro} ${MAC_ONLY_LINE}` : intro }
}

export const wallpaperCollections: WallpaperCollection[] = [
  collection({
    slug: "gojo",
    name: "Gojo",
    group: "anime",
    rights: "franchise",
    rightsCleared: false,
    title: "Gojo Wallpapers for Mac: 4K Live & Animated",
    description:
      "Satoru Gojo live wallpapers for Mac: Infinity, Hollow Purple and the blindfold as animated loops, most labeled 4K. Set one on your Mac desktop in one click.",
    keywords: [
      "gojo wallpaper",
      "gojo live wallpaper",
      "satoru gojo wallpaper mac",
      "gojo 4k wallpaper",
      "gojo animated wallpaper",
      "gojo wallpaper macbook",
    ],
    intro:
      "Satoru Gojo is the most requested character in the MacWall community, so this collection gathers every animated Gojo loop in the catalog: blindfold close-ups, Infinity glows, Hollow Purple charges, and quieter shots of the strongest sorcerer. Each one is a real video loop, not a still, so the six eyes actually glow on your desktop.",
    patterns: ["\\bgojo\\b", "\\bsatoru\\b", "hollow purple", "\\binfinity\\b"],
    category: "Anime",
    faq: {
      question: "Are these Gojo wallpapers animated or still images?",
      answer:
        "Every Gojo wallpaper here is an animated video loop. MacWall plays it at the desktop wallpaper layer with hardware decoding, so the motion is smooth without slowing your Mac down.",
    },
    related: ["jujutsu-kaisen", "naruto", "one-piece", "goku"],
  }),
  collection({
    slug: "jujutsu-kaisen",
    name: "Jujutsu Kaisen",
    group: "anime",
    rights: "franchise",
    rightsCleared: false,
    title: "Jujutsu Kaisen Wallpapers for Mac: 4K Live Loops",
    description:
      "Jujutsu Kaisen live wallpapers for Mac: animated Gojo, Sukuna, Yuji, and Megumi loops, most labeled 4K. Preview every JJK wallpaper and set it on your Mac desktop.",
    keywords: [
      "jujutsu kaisen wallpaper",
      "jujutsu kaisen live wallpaper",
      "jjk wallpaper mac",
      "sukuna live wallpaper",
      "jjk 4k wallpaper",
      "jujutsu kaisen wallpaper macbook",
    ],
    intro:
      "Domain expansions look better when they move. This Jujutsu Kaisen collection covers the whole cast in motion: Gojo and Sukuna face-offs, Yuji and Megumi fight cuts, cursed energy crackling across the frame. Set one per display if you want Gojo on the laptop and Sukuna on the external monitor.",
    patterns: [
      "jujutsu",
      "\\bjjk\\b",
      "\\bgojo\\b",
      "\\bsukuna\\b",
      "\\bitadori\\b",
      "\\byuji\\b",
      "\\bmegumi\\b",
      "\\bnanami\\b",
      "\\btoji\\b",
    ],
    category: "Anime",
    faq: {
      question:
        "Can I set a different Jujutsu Kaisen wallpaper on each monitor?",
      answer:
        "Yes. MacWall assigns wallpapers per display, so each connected screen can play its own JJK loop, or you can sync one loop across every display.",
    },
    related: ["gojo", "naruto", "demon-slayer", "one-piece"],
  }),
  collection({
    slug: "naruto",
    name: "Naruto",
    group: "anime",
    rights: "franchise",
    rightsCleared: false,
    title: "Naruto Wallpapers for Mac: 4K Live & Animated",
    description:
      "Naruto live wallpapers for Mac: animated Itachi, Sasuke, Kakashi, and Akatsuki loops, most labeled 4K. Preview each Naruto wallpaper and set it on your Mac.",
    keywords: [
      "naruto wallpaper",
      "naruto live wallpaper",
      "naruto animated wallpaper",
      "itachi live wallpaper",
      "naruto wallpaper mac",
      "akatsuki wallpaper 4k",
    ],
    intro:
      "From Itachi under a blood moon to Kakashi's Sharingan and the Akatsuki cloaks, this collection brings the Hidden Leaf to your Mac desktop as moving wallpaper. The loops are cut to repeat cleanly, so a Rasengan spins without a visible jump every few seconds.",
    patterns: [
      "\\bnaruto\\b",
      "\\bitachi\\b",
      "\\bsasuke\\b",
      "\\bkakashi\\b",
      "akatsuki",
      "\\bmadara\\b",
      "sharingan",
      "\\bboruto\\b",
      "\\bminato\\b",
    ],
    category: "Anime",
    faq: {
      question: "Which Naruto characters are in the collection?",
      answer:
        "Naruto, Itachi, Sasuke, Kakashi, and the Akatsuki appear most often. New fan-favourite loops are added as the community uploads them, and this page updates automatically.",
    },
    related: ["jujutsu-kaisen", "one-piece", "goku", "demon-slayer"],
  }),
  collection({
    slug: "goku",
    name: "Goku",
    group: "anime",
    rights: "franchise",
    rightsCleared: false,
    title: "Goku Wallpapers for Mac: Dragon Ball 4K Live Loops",
    description:
      "Goku live wallpapers for Mac: animated Dragon Ball loops of Super Saiyan transformations, Ultra Instinct, and Vegeta rivalries, most labeled 4K. Set one on your Mac.",
    keywords: [
      "goku wallpaper",
      "goku live wallpaper",
      "dragon ball live wallpaper",
      "ultra instinct wallpaper",
      "goku wallpaper mac",
      "dragon ball z wallpaper 4k",
    ],
    intro:
      "Power-up auras were made for live wallpaper. This Dragon Ball collection gathers Goku's Super Saiyan and Ultra Instinct loops, Vegeta face-offs, and ki blasts that pulse behind your windows. Hardware decoding keeps a 4K transformation smooth even on a MacBook Air.",
    patterns: [
      "\\bgoku\\b",
      "\\bvegeta\\b",
      "dragon ?ball",
      "\\bsaiyan\\b",
      "ultra instinct",
      "\\bgohan\\b",
    ],
    category: "Anime",
    faq: {
      question: "Will an animated Goku wallpaper drain my MacBook battery?",
      answer:
        "MacWall decodes video in hardware and pauses whenever a full-screen app covers the desktop, so an animated Goku wallpaper costs very little in everyday use.",
    },
    related: ["naruto", "one-piece", "jujutsu-kaisen", "demon-slayer"],
  }),
  collection({
    slug: "one-piece",
    name: "One Piece",
    group: "anime",
    rights: "franchise",
    rightsCleared: false,
    title: "One Piece Wallpapers for Mac: Luffy 4K Live Loops",
    description:
      "One Piece live wallpapers for Mac: animated Luffy Gear 5, Zoro, and Straw Hat loops, most labeled 4K. Preview every One Piece wallpaper and set it on your Mac.",
    keywords: [
      "one piece live wallpaper",
      "luffy wallpaper",
      "luffy live wallpaper",
      "gear 5 wallpaper",
      "one piece wallpaper mac",
      "zoro wallpaper 4k",
    ],
    intro:
      "Gear 5 Luffy bouncing across the sky, Zoro's three-sword stance, the Thousand Sunny on open water: this One Piece collection turns the Grand Line into desktop motion. Every loop is sized for Mac displays and plays behind your windows without getting in the way.",
    patterns: [
      "one piece",
      "\\bluffy\\b",
      "\\bzoro\\b",
      "gear ?5",
      "straw ?hat",
      "\\bshanks\\b",
      "\\bsanji\\b",
    ],
    category: "Anime",
    faq: {
      question: "Is there a Gear 5 Luffy live wallpaper for Mac?",
      answer:
        "Yes, Gear 5 loops appear in this collection when they are in the catalog. Open any of them to preview the motion, then use Set on Mac to apply it with the MacWall app.",
    },
    related: ["naruto", "goku", "jujutsu-kaisen", "demon-slayer"],
  }),
  collection({
    slug: "demon-slayer",
    name: "Demon Slayer",
    group: "anime",
    rights: "franchise",
    rightsCleared: false,
    title: "Demon Slayer Wallpapers for Mac: 4K Live Loops",
    description:
      "Demon Slayer live wallpapers for Mac: animated Tanjiro, Nezuko, Rengoku, and Hashira loops, most labeled 4K. Preview each wallpaper and set it on your Mac desktop.",
    keywords: [
      "demon slayer live wallpaper",
      "demon slayer wallpaper mac",
      "tanjiro live wallpaper",
      "nezuko wallpaper",
      "rengoku wallpaper 4k",
    ],
    intro:
      "Water breathing, flame breathing, and Nezuko's pink glow all read beautifully as motion. This Demon Slayer collection gathers the Kimetsu no Yaiba loops in the MacWall catalog, from quiet Tanjiro moments to full Hashira battle cuts.",
    patterns: [
      "demon ?slayer",
      "kimetsu",
      "\\btanjiro\\b",
      "\\bnezuko\\b",
      "\\brengoku\\b",
      "\\bzenitsu\\b",
      "\\binosuke\\b",
      "hashira",
    ],
    category: "Anime",
    faq: {
      question: "How often are new Demon Slayer wallpapers added?",
      answer:
        "The MacWall catalog grows with community uploads, and this page lists every matching loop automatically, so new Demon Slayer wallpapers appear here as soon as they are published.",
    },
    related: ["jujutsu-kaisen", "naruto", "one-piece", "japanese"],
  }),
  collection({
    slug: "spider-man",
    name: "Spider-Man",
    group: "heroes",
    rights: "franchise",
    rightsCleared: false,
    title: "Spider-Man Wallpapers for Mac: 4K Live & Animated",
    description:
      "Spider-Man live wallpapers for Mac: animated Miles Morales, Spider-Verse, and web-swinging loops, most labeled 4K. Preview each one and set it on your Mac desktop.",
    keywords: [
      "spiderman wallpaper",
      "spider man live wallpaper",
      "miles morales live wallpaper",
      "spider verse wallpaper",
      "spiderman wallpaper mac",
      "spider-man 4k wallpaper",
    ],
    intro:
      "Web-swinging over a night skyline is about the best thing you can put behind a Dock. This collection covers Peter Parker, Miles Morales, and the Spider-Verse art styles, with loops that range from calm rooftop perches to full-speed swings through the city.",
    patterns: [
      "spider[- ]?man",
      "spider[- ]?verse",
      "miles morales",
      "\\bpeter parker\\b",
      "\\bgwen\\b",
      "\\bvenom\\b",
    ],
    category: "Heroes",
    faq: {
      question: "Are there Miles Morales wallpapers in this collection?",
      answer:
        "Yes. Miles Morales and Spider-Verse style loops are among the most popular Spider-Man wallpapers in the MacWall catalog and are included here.",
    },
    related: ["marvel", "batman", "city", "cyberpunk"],
  }),
  collection({
    slug: "marvel",
    name: "Marvel",
    group: "heroes",
    rights: "franchise",
    rightsCleared: false,
    title: "Marvel Live Wallpapers for Mac: 4K Hero Loops",
    description:
      "Marvel live wallpapers for Mac: animated Spider-Man, Iron Man, Venom and Avengers loops, up to 4K. Preview each one here. For Mac only, not Windows or phones.",
    keywords: [
      "marvel live wallpaper",
      "marvel wallpaper mac",
      "iron man live wallpaper",
      "avengers wallpaper 4k",
      "venom live wallpaper",
    ],
    intro:
      "Arc reactors, symbiotes, and web-slingers: the Marvel collection gathers every hero loop in the MacWall catalog in one place. It is a good starting point if you want a desktop that feels like a title sequence without the noise of a trailer.",
    patterns: [
      "marvel",
      "spider[- ]?man",
      "spider[- ]?verse",
      "miles morales",
      "iron ?man",
      "avengers",
      "\\bthor\\b",
      "\\bvenom\\b",
      "deadpool",
      "wolverine",
      "captain america",
      "\\bhulk\\b",
      "\\bloki\\b",
      "black panther",
    ],
    category: "Heroes",
    faq: {
      question: "Are these official Marvel wallpapers?",
      answer:
        "No. MacWall is not affiliated with Marvel. If you own rights in a wallpaper listed here, report it from its detail page or send a notice under our DMCA policy and we will take it down.",
    },
    related: ["spider-man", "batman", "cyberpunk", "city"],
  }),
  collection({
    slug: "batman",
    name: "Batman",
    group: "heroes",
    rights: "franchise",
    rightsCleared: false,
    title: "Batman Live Wallpapers for Mac: Dark 4K Loops",
    description:
      "Batman live wallpapers for Mac: animated Gotham rooftops, Joker scenes, and Dark Knight silhouettes, most labeled 4K. Preview each loop and set it on your Mac.",
    keywords: [
      "batman live wallpaper",
      "batman wallpaper mac",
      "dark knight wallpaper 4k",
      "joker live wallpaper",
      "gotham wallpaper",
    ],
    intro:
      "Batman wallpapers suit a Mac in dark mode better than almost anything: rain on Gotham rooftops, a cape against a searchlight, the Joker in neon. These loops keep most of the frame dark, which also keeps desktop icons readable.",
    patterns: [
      "batman",
      "\\bjoker\\b",
      "gotham",
      "dark knight",
      "\\bbruce wayne\\b",
    ],
    category: "Heroes",
    faq: {
      question:
        "Do dark wallpapers like Batman work well with macOS dark mode?",
      answer:
        "Yes. Mostly-dark loops keep contrast low behind your icons and menu bar, so text stays readable and the wallpaper feels like part of the system appearance.",
    },
    related: ["spider-man", "marvel", "rain", "city"],
  }),
  collection({
    slug: "football",
    name: "Football",
    group: "sports",
    rights: "likeness",
    rightsCleared: false,
    title: "Football Live Wallpapers for Mac: Ronaldo & Messi",
    description:
      "Football live wallpapers for Mac: Ronaldo, Messi, Mbappé, Neymar, and Real Madrid loops, most labeled 4K. Preview every soccer wallpaper and set it on your Mac.",
    keywords: [
      "football live wallpaper",
      "soccer live wallpaper",
      "football wallpaper mac",
      "messi live wallpaper",
      "mbappe wallpaper",
      "real madrid live wallpaper",
    ],
    intro:
      "Celebrations, free kicks, and stadium lights in slow motion. The football collection is one of the largest in the MacWall catalog, with loops of Ronaldo, Messi, Mbappé, Neymar, and the biggest clubs. Put your team on the desktop and it stays there all season.",
    patterns: [
      "football",
      "soccer",
      "ronaldo",
      "cristiano",
      "\\bcr7\\b",
      "\\bmessi\\b",
      "mbapp",
      "neymar",
      "haaland",
      "real madrid",
      "\\bfifa\\b",
      "barcelona",
      "\\bmadrid\\b",
    ],
    category: "Others",
    faq: {
      question: "Can I use a football wallpaper on my Lock Screen too?",
      answer: `Yes. With MacWall Pro, any catalog loop, including football wallpapers, can play on the Lock Screen and as a Screen Saver on ${macwallLockScreenMacOSVersion} or later.`,
    },
    related: ["ronaldo", "f1", "supercars", "city"],
  }),
  collection({
    slug: "ronaldo",
    name: "Cristiano Ronaldo",
    group: "sports",
    rights: "likeness",
    rightsCleared: false,
    title: "Cristiano Ronaldo Live Wallpapers for Mac in 4K",
    description:
      "Cristiano Ronaldo live wallpapers for Mac: CR7 celebrations, Real Madrid, Portugal, and Al Nassr loops, most labeled 4K. Set any Ronaldo wallpaper on your Mac.",
    keywords: [
      "cristiano ronaldo wallpaper",
      "ronaldo live wallpaper",
      "cr7 wallpaper",
      "ronaldo wallpaper mac",
      "ronaldo siu wallpaper",
    ],
    intro:
      "The Siu, the free-kick stance, the Real Madrid years: this collection gathers every Cristiano Ronaldo loop in the MacWall catalog. They are short, seamless clips, so the celebration lands every time the loop comes around.",
    patterns: ["ronaldo", "cristiano", "\\bcr7\\b", "\\bsiu+\\b"],
    category: "Others",
    faq: {
      question: "Are Ronaldo wallpapers free on MacWall?",
      answer: `MacWall starts with a free 3-day trial of the full catalog. After that, the full catalog, including every Ronaldo loop, stays unlocked with a one-time Pro license, with no subscription.`,
    },
    related: ["football", "f1", "supercars", "bmw"],
  }),
  collection({
    slug: "jdm",
    name: "JDM",
    group: "cars",
    rights: "trademark",
    rightsCleared: false,
    title: "JDM Live Wallpapers for Mac: Supra, GT-R & Drift",
    description:
      "JDM live wallpapers for Mac: animated Toyota Supra, Nissan GT-R, Skyline, RX-7, and drift loops, most labeled 4K. Preview every car wallpaper and set it on your Mac.",
    keywords: [
      "jdm wallpaper",
      "jdm live wallpaper",
      "car live wallpaper",
      "supra live wallpaper",
      "nissan gtr wallpaper",
      "drift live wallpaper",
    ],
    intro:
      "Night-time touge runs, smoke-filled drifts, and neon-lit parking garages. The JDM collection covers Supras, GT-Rs, Skylines, RX-7s, and Civics in motion, the kind of loop that makes a desktop feel like a car meet at 2 a.m.",
    patterns: [
      "\\bjdm\\b",
      "nissan",
      "toyota",
      "\\bsupra\\b",
      "gt-?r\\b",
      "nissan skyline",
      "skyline (?:gt|r3[234])",
      "\\br3[234]\\b",
      "\\bdrift",
      "\\bhonda\\b",
      "\\bmazda\\b",
      "rx-?7",
      "\\bsilvia\\b",
      "\\bae86\\b",
      "initial d",
    ],
    category: "Cars",
    faq: {
      question: "Do car wallpapers look good on an ultrawide monitor?",
      answer:
        "Wide cinematic car shots suit ultrawide displays well. MacWall scales each loop to fill the screen, and you can set a separate car wallpaper on every connected display.",
    },
    related: ["supercars", "bmw", "porsche", "f1"],
  }),
  collection({
    slug: "bmw",
    name: "BMW",
    group: "cars",
    rights: "trademark",
    rightsCleared: false,
    title: "BMW Live Wallpapers for Mac: M3, M4 & M5 4K Loops",
    description:
      "BMW live wallpapers for Mac: animated M3, M4, M5, and E30 loops, most labeled 4K, from night drives to track days. Preview each BMW wallpaper and set it on your Mac.",
    keywords: [
      "bmw wallpaper",
      "bmw live wallpaper",
      "bmw m4 wallpaper",
      "bmw m3 live wallpaper",
      "bmw wallpaper mac",
    ],
    intro:
      "Angel eyes in the rain, an M4 sliding through a corner, an E30 under streetlights. The BMW collection is one of the most popular car sets in the MacWall catalog, and it pairs especially well with dark mode.",
    patterns: [
      "\\bbmw\\b",
      "\\be30\\b",
      "\\bm3\\b",
      "\\bm4\\b",
      "\\bm5\\b",
      "\\bm8\\b",
    ],
    category: "Cars",
    faq: {
      question:
        "Can I set a BMW wallpaper on my MacBook and external display at once?",
      answer:
        "Yes. MacWall can sync one BMW loop across every display or give each screen its own wallpaper, with playback decoded in hardware.",
    },
    related: ["jdm", "supercars", "porsche", "f1"],
  }),
  collection({
    slug: "porsche",
    name: "Porsche",
    group: "cars",
    rights: "trademark",
    rightsCleared: false,
    title: "Porsche Live Wallpapers for Mac: 911 & GT3 in 4K",
    description:
      "Porsche live wallpapers for Mac: animated 911, GT3 RS, and Taycan loops, most labeled 4K. Preview every Porsche wallpaper and set it on your Mac.",
    keywords: [
      "porsche wallpaper",
      "porsche live wallpaper",
      "porsche 911 wallpaper",
      "gt3 rs wallpaper",
      "porsche wallpaper mac",
    ],
    intro:
      "The 911 silhouette is instantly recognisable even as a tiny slice of desktop behind your windows. This collection gathers Porsche loops from the MacWall catalog, from GT3 RS track footage to calm golden-hour drives.",
    patterns: ["porsche", "\\b911\\b", "\\bgt3\\b", "taycan", "\\bcayman\\b"],
    category: "Cars",
    faq: {
      question: "What resolution are the Porsche wallpapers?",
      answer:
        "Most catalog loops are 4K or 1440p. Each wallpaper page lists its exact resolution, duration, and file size before you set it.",
    },
    related: ["supercars", "bmw", "jdm", "f1"],
  }),
  collection({
    slug: "supercars",
    name: "Supercars",
    group: "cars",
    rights: "trademark",
    rightsCleared: false,
    title: "Supercar Live Wallpapers for Mac in 4K",
    description:
      "Supercar live wallpapers for Mac: Lamborghini, McLaren, Ferrari, and Bugatti loops, most labeled 4K. Preview each exotic car wallpaper and set it on your Mac.",
    keywords: [
      "supercar live wallpaper",
      "lamborghini live wallpaper",
      "mclaren wallpaper",
      "ferrari live wallpaper",
      "bugatti wallpaper 4k",
    ],
    intro:
      "Scissor doors, carbon aero, and exhaust flames in slow motion. The supercar collection brings Lamborghini, McLaren, Ferrari, Bugatti, and Koenigsegg loops together, cut to repeat seamlessly so the reveal never gets old.",
    patterns: [
      "lamborghini",
      "\\blambo\\b",
      "mclaren",
      "ferrari",
      "bugatti",
      "koenigsegg",
      "pagani",
      "supercar",
      "hypercar",
      "aventador",
      "huracan",
    ],
    category: "Cars",
    faq: {
      question: "Are there McLaren P1 and Lamborghini wallpapers?",
      answer:
        "Yes. McLaren and Lamborghini loops are included whenever they are in the catalog; open any wallpaper to see its resolution and loop length.",
    },
    related: ["jdm", "porsche", "bmw", "f1"],
  }),
  collection({
    slug: "f1",
    name: "F1",
    group: "sports",
    rights: "trademark",
    rightsCleared: false,
    title: "F1 Live Wallpapers for Mac: Formula 1 4K Loops",
    description:
      "F1 live wallpapers for Mac: Formula 1 loops of Leclerc, Ferrari, McLaren, and night races, most labeled 4K. Preview each F1 wallpaper and set it on your Mac.",
    keywords: [
      "f1 live wallpaper",
      "formula 1 wallpaper",
      "f1 wallpaper mac",
      "leclerc wallpaper",
      "ferrari f1 wallpaper",
    ],
    intro:
      "Sunset laps, pit-lane glow, and onboard shots at 300 km/h. The F1 collection gathers Formula 1 loops from the MacWall catalog, including the Charles Leclerc sunset lap that became one of the most-searched wallpapers on the site.",
    patterns: [
      "\\bf1\\b",
      "formula",
      "leclerc",
      "verstappen",
      "hamilton",
      "grand prix",
      "red bull",
      "pit ?lane",
    ],
    category: "Cars",
    faq: {
      question: "Is the Leclerc sunset lap wallpaper available for Mac?",
      answer:
        "Yes. It is part of this collection when listed in the catalog. Open it to preview the loop, then use Set on Mac to apply it with MacWall.",
    },
    related: ["supercars", "football", "jdm", "porsche"],
  }),
  collection({
    slug: "rain",
    name: "Rain",
    group: "moods",
    rights: "generic",
    rightsCleared: false,
    title: "Rain Live Wallpapers for Mac: Rainy 4K Loops",
    description:
      "Rain live wallpapers for Mac: animated rainy windows, wet city streets, and storm loops, most labeled 4K. Calm, focus-friendly motion for your Mac desktop.",
    keywords: [
      "rain live wallpaper",
      "rainy live wallpaper",
      "rain wallpaper mac",
      "rainy window wallpaper",
      "rain animated wallpaper",
    ],
    intro:
      "Rain is the most-used focus wallpaper in the MacWall catalog for a reason: slow, repetitive motion that never demands attention. This collection covers rain on glass, neon streets after a storm, and quiet rainy nights, all muted by default so the only sound is whatever you are listening to.",
    patterns: [
      "\\brain",
      "\\bstorm",
      "thunder",
      "\\bdrizzle\\b",
      "monsoon",
      "umbrella",
    ],
    category: "Nature",
    faq: {
      question: "Are rain live wallpapers good for focus?",
      answer:
        "Slow, low-contrast motion like rain on a window sits in peripheral vision without pulling your eye, which is why many people use rain loops while working.",
    },
    related: ["lofi", "city", "japanese", "forest"],
  }),
  collection({
    slug: "city",
    name: "City",
    group: "moods",
    rights: "generic",
    rightsCleared: false,
    title: "City Live Wallpapers for Mac: Night Skylines in 4K",
    description:
      "City live wallpapers for Mac: night skylines, Tokyo streets, New York aerials, and urban timelapses, most labeled 4K. Preview each loop and set it on your Mac.",
    keywords: [
      "city live wallpaper",
      "city wallpaper mac",
      "night city live wallpaper",
      "tokyo live wallpaper",
      "new york wallpaper mac",
    ],
    intro:
      "Traffic trails, blinking skyscrapers, and wet streets under neon. The city collection is the largest mood set in the MacWall catalog, with night skylines from Tokyo to New York and slow aerials that look like a window onto somewhere else.",
    patterns: [
      "\\bcity\\b",
      "cityscape",
      "\\burban\\b",
      "skyline",
      "\\bstreet",
      "\\btokyo\\b",
      "new york",
      "\\bdowntown\\b",
      "\\bmetropolis\\b",
    ],
    exclude: ["nissan skyline", "skyline (?:gt|r3[234])"],
    category: "Dark",
    faq: {
      question: "Is there a New York live wallpaper for Mac?",
      answer:
        "Yes. New York aerials and street loops are part of the city collection, alongside Tokyo and other skylines.",
    },
    related: ["cyberpunk", "rain", "japanese", "lofi"],
  }),
  collection({
    slug: "cyberpunk",
    name: "Cyberpunk",
    group: "moods",
    rights: "franchise",
    rightsCleared: false,
    title: "Cyberpunk Wallpapers for Mac: Neon 4K Live Loops",
    description:
      "Cyberpunk live wallpapers for Mac: neon cities, futuristic streets, and synthwave glow, most labeled 4K. Preview every cyberpunk wallpaper and set it on your Mac.",
    keywords: [
      "cyberpunk wallpaper",
      "cyberpunk live wallpaper",
      "neon live wallpaper",
      "cyberpunk wallpaper mac",
      "futuristic city wallpaper",
    ],
    intro:
      "Neon signs flickering through rain, holograms over crowded streets, synthwave sunsets. The cyberpunk collection is built for dark-mode desktops, with saturated color at the edges and enough dark space in the middle to keep your icons readable.",
    patterns: [
      "cyberpunk",
      "\\bneon\\b",
      "futuristic",
      "synthwave",
      "\\bhud\\b",
      "blade ?runner",
    ],
    category: "Dark",
    faq: {
      question: "Do neon cyberpunk wallpapers use more power than calm ones?",
      answer:
        "Not meaningfully. Decode cost depends on resolution and frame rate, not on color, and MacWall pauses playback when a full-screen app covers the desktop.",
    },
    related: ["city", "hacker", "rain", "space"],
  }),
  collection({
    slug: "japanese",
    name: "Japanese",
    group: "moods",
    rights: "generic",
    rightsCleared: false,
    title: "Japanese Live Wallpapers for Mac: Torii & Sakura",
    description:
      "Japanese live wallpapers for Mac: torii gates, shrines, quiet streets and sakura as video loops, most labeled 4K. Preview each one, then set it with MacWall.",
    keywords: [
      "japanese live wallpaper",
      "torii gate wallpaper",
      "sakura live wallpaper",
      "japan wallpaper mac",
      "japanese aesthetic wallpaper",
    ],
    intro:
      "Torii gates in mist and at sunset, sakura beside a river house, Mount Fuji and quiet streets at night. Two to start with: Autumn Torii River, a gate over golden water, and Sunset Torii Reflection, a gate mirrored in still water.",
    patterns: [
      "japan",
      "\\btorii\\b",
      "\\bshrine\\b",
      "\\bsakura\\b",
      "cherry blossom",
      "\\blantern",
      "\\bkyoto\\b",
      "\\bfuji\\b",
      "\\btemple\\b",
    ],
    category: "Nature",
    faq: {
      question: "Are there torii gate wallpapers in the collection?",
      answer:
        "Yes. Torii gates are one of the most common scenes in the Japanese collection, along with sakura, shrines and quiet streets.",
    },
    related: ["samurai", "rain", "lofi", "forest"],
  }),
  collection({
    slug: "samurai",
    name: "Samurai",
    group: "moods",
    rights: "generic",
    rightsCleared: false,
    title: "Samurai Live Wallpapers for Mac: Katana & Ronin",
    description:
      "Samurai live wallpapers for Mac: lone ronin, katana and cherry blossom scenes as video loops, most labeled 4K. Preview each one here, then set it with MacWall.",
    keywords: [
      "samurai live wallpaper",
      "samurai wallpaper mac",
      "katana wallpaper",
      "ronin wallpaper 4k",
      "vagabond wallpaper",
    ],
    intro:
      "A lone samurai at sunset, a ronin against a red sky, a katana among white blossoms and a warrior drawn in ink. Many of these loops keep to black, red and grey. For gates, shrines and quiet streets, see the [Japanese collection](/wallpapers/collections/japanese).",
    patterns: [
      "samurai",
      "katana",
      "\\bronin\\b",
      "vagabond",
      "\\bshogun\\b",
      "musashi",
    ],
    category: "Anime",
    faq: {
      question: "Do samurai wallpapers work on the Lock Screen?",
      answer: `Yes, on ${macwallLockScreenMacOSVersion} or later, during the trial or with Pro. The samurai loop you set can also play on your Lock Screen and as the screen saver. On Intel Macs, Lock Screen video needs System Wallpaper playback.`,
    },
    related: ["japanese", "demon-slayer", "naruto", "dark-fantasy"],
  }),
  collection({
    slug: "lofi",
    name: "Lofi",
    group: "moods",
    rights: "generic",
    rightsCleared: false,
    title: "Lofi Live Wallpapers for Mac: Cozy Study Loops",
    description:
      "Lofi live wallpapers for Mac: cozy cabins, rainy windows and snowy city nights as calm video loops, up to 4K. Preview each one, then set it with MacWall.",
    keywords: [
      "lofi wallpaper",
      "lofi live wallpaper",
      "cozy live wallpaper",
      "study wallpaper mac",
      "aesthetic live wallpaper",
    ],
    intro:
      "Lofi and cozy loops for study sessions and long work blocks: a desk with headphones and a city view, a cafe in a rainy forest, a lantern-lit shop on a snowy night, a mountain cabin with the fire lit. Most have no sound. A few do, and MacWall plays it only when you turn it on, so your own playlist stays in charge.",
    patterns: [
      "lo-?fi",
      "\\bcozy\\b",
      "\\bcafe\\b",
      "\\bcoffee\\b",
      "\\bstudy",
      "\\bbedroom\\b",
      "\\bchill\\b",
    ],
    category: "Others",
    faq: {
      question: "Can a lofi wallpaper react to my music?",
      answer:
        "No, a lofi loop plays the same video whatever you listen to. MacWall's Music page can put your song on the desktop instead, in the album cover's colors and with its lyrics when they are available, for Apple Music and Spotify.",
    },
    related: ["rain", "aesthetic", "japanese", "city"],
  }),
  collection({
    slug: "sunset",
    name: "Sunset",
    group: "moods",
    rights: "generic",
    rightsCleared: false,
    title: "Sunset Live Wallpapers for Mac: Golden Hour in 4K",
    description:
      "Sunset live wallpapers for Mac: golden-hour cities, a ferry at sunset and a mountain lake sunrise as video loops, up to 4K. Preview each one, then set it.",
    keywords: [
      "sunset live wallpaper",
      "sunset wallpaper mac",
      "golden hour wallpaper",
      "aesthetic sunset wallpaper",
      "dusk live wallpaper",
    ],
    intro:
      "Gulls following a ferry, a train crossing a bridge, a city skyline from the water and a torii gate in the last light. The set also has sunrise and dusk scenes, and plenty of cars on evening roads. For open water, see the [ocean collection](/wallpapers/collections/ocean).",
    patterns: [
      "sunset",
      "\\bdusk\\b",
      "golden hour",
      "sunrise",
      "\\bsundown\\b",
      "afterglow",
    ],
    category: "Nature",
    faq: {
      question: "Do sunset wallpapers change with the time of day?",
      answer:
        "These are video loops, not time-shifting dynamic wallpapers. For the difference, see dynamic wallpaper vs live wallpaper on the MacWall blog.",
    },
    related: ["ocean", "forest", "city", "japanese"],
  }),
  collection({
    slug: "forest",
    name: "Forest",
    group: "moods",
    rights: "generic",
    rightsCleared: false,
    title: "Forest Live Wallpapers for Mac: Nature 4K Loops",
    description:
      "Forest live wallpapers for Mac: misty pines, waterfalls and autumn woods as video loops, up to 4K. Preview each one here, then set it with MacWall.",
    keywords: [
      "forest live wallpaper",
      "forest wallpaper mac",
      "nature live wallpaper",
      "misty forest wallpaper",
      "woods live wallpaper",
    ],
    intro:
      "Mist over pine ridges, rain on fir branches, a dark bamboo path and autumn woods with falling leaves. The forest collection also has torii paths and snowy trees. For one season, see the [autumn](/wallpapers/collections/autumn) and [snow](/wallpapers/collections/snow) collections.",
    patterns: [
      "\\bforest",
      "\\bwoods\\b",
      "\\btrees?\\b",
      "\\bpine",
      "\\bjungle\\b",
      "\\bmoss",
    ],
    category: "Nature",
    faq: {
      question: "What is the best nature live wallpaper for a MacBook Air?",
      answer:
        "Any forest loop in this collection plays on a MacBook Air with macOS 15 or later. To save power, turn on Lower quality on battery in Settings → Battery. With System Wallpaper playback it shows at most 30 frames a second while your Mac is unplugged. With MacWall App playback it scales the picture to at most 1,920 pixels on the long edge.",
    },
    related: ["rain", "snow", "sunset", "japanese"],
  }),
  collection({
    slug: "autumn",
    name: "Autumn",
    group: "moods",
    rights: "generic",
    rightsCleared: false,
    title: "Fall Desktop Wallpaper for Mac: Live Autumn Loops",
    headline: "Fall desktop wallpapers for Mac, live and up to 4K",
    description:
      "Fall desktop wallpapers for Mac that move: orange forests, a torii gate over a river and a cozy cabin as video loops, up to 4K, for MacBook and iMac.",
    keywords: [
      "fall desktop wallpaper",
      "fall macbook wallpaper",
      "autumn macbook wallpaper",
      "fall wallpaper mac",
      "autumn live wallpaper",
    ],
    intro:
      "Orange forests at sunset, a torii gate over an autumn river, a cabin bedroom with leaves blowing past the window, a knight resting in a quiet autumn wood. Every loop here is named or tagged for autumn in the catalog, so the palette runs to amber, rust and gold. They are video loops rather than stills, so the leaves actually fall behind your windows, and each one plays on the desktop of a MacBook, iMac or external display.",
    patterns: [
      "\\bautumn\\b",
      "fall foliage",
      "fall leaves",
      "autumn leaves",
      "\\bmaple\\b",
    ],
    entity: {
      name: "Autumn",
      sameAs: ["https://en.wikipedia.org/wiki/Autumn"],
    },
    category: "Nature",
    faq: {
      question: "Is there a fall wallpaper that changes with the season?",
      answer:
        "Not by season. A loop plays until you change it, or until Shuffle or Playlists switches it during the day. To follow the seasons, set an autumn loop now and pick one from the Christmas or snow collections in December.",
    },
    related: ["forest", "christmas", "snow", "orange"],
  }),
  collection({
    slug: "snow",
    name: "Snow",
    group: "moods",
    rights: "generic",
    rightsCleared: false,
    title: "Snow Wallpapers for Mac: Live 4K Winter Loops",
    description:
      "Snow wallpapers for Mac that move: falling snow, winter cabins and snowy mountains, most labeled 4K. Preview each loop here, then set it on your MacBook or iMac.",
    keywords: [
      "snow wallpaper for mac",
      "snow live wallpaper",
      "macbook snow live wallpaper",
      "winter live wallpaper",
      "snowfall wallpaper mac",
      "winter wallpaper mac",
      "cozy winter wallpaper",
    ],
    intro:
      "A snowy cabin at night, a frozen waterfall, clouds rolling over snowy peaks and lofi city streets in winter. Most of these loops are in 4K, and they fit the whole season, long after the holidays.",
    patterns: [
      "\\bsnow",
      "\\bwinter\\b",
      "\\bblizzard\\b",
      "\\bfrozen\\b",
      "\\bcabin\\b",
      "christmas",
    ],
    entity: {
      name: "Snow",
      sameAs: ["https://en.wikipedia.org/wiki/Snow"],
    },
    category: "Nature",
    faq: {
      question: "Is there a winter live wallpaper for Mac?",
      answer:
        "Yes. Snowfall, winter cabins and frozen landscapes are grouped here and update as new seasonal loops are added. For the holidays, see the Christmas collection. MacWall can also let snow fall over any wallpaper: turn on Snowfall in Settings → Desktop Extras.",
    },
    related: ["christmas", "forest", "mountain", "lofi"],
  }),
  collection({
    slug: "ocean",
    name: "Ocean",
    group: "moods",
    rights: "generic",
    rightsCleared: false,
    title: "Ocean Live Wallpapers for Mac: Waves in 4K",
    description:
      "Ocean live wallpapers for Mac: rolling waves, beaches, coastal villages and sea horizons as video loops, up to 4K. Preview each one, then set it with MacWall.",
    keywords: [
      "ocean wallpaper",
      "ocean live wallpaper",
      "beach live wallpaper",
      "waves wallpaper mac",
      "underwater live wallpaper",
    ],
    intro:
      "White surf seen from above, a tropical shore, a village path over the sea and a whale drifting underwater. The ocean collection covers open water, coasts and beaches, in realistic and illustrated styles. For evening light, see the [sunset collection](/wallpapers/collections/sunset).",
    patterns: [
      "\\bocean",
      "\\bsea\\b",
      "\\bbeach",
      "\\bwaves?\\b",
      "underwater",
      "\\bcoast",
      "\\bshore",
    ],
    category: "Nature",
    faq: {
      question: "Do ocean live wallpapers loop seamlessly?",
      answer:
        "Each loop repeats on its own for as long as it is set. How clean the join looks depends on the clip, so play the preview on its page before you set it.",
    },
    related: ["sunset", "forest", "galaxy", "rain"],
  }),
  collection({
    slug: "galaxy",
    name: "Galaxy",
    group: "space",
    rights: "generic",
    rightsCleared: false,
    title: "Galaxy Live Wallpapers for Mac: Nebulas in 4K",
    description:
      "Galaxy live wallpapers for Mac: nebulae, star fields and the Milky Way as video loops, most labeled 4K. Preview each one here, then set it with MacWall.",
    keywords: [
      "galaxy wallpaper",
      "galaxy live wallpaper",
      "nebula live wallpaper",
      "space live wallpaper",
      "milky way wallpaper mac",
    ],
    intro:
      "A spiral galaxy on black, an astronaut drifting through a nebula, a sky full of stars and the Milky Way over a mountain peak. For planets and Earth from orbit, see the [space category](/wallpapers/space); for glowing disks, the [black hole collection](/wallpapers/collections/black-hole).",
    patterns: [
      "galaxy",
      "nebula",
      "\\bcosmic\\b",
      "\\bcosmos\\b",
      "\\bstars\\b",
      "starfield",
      "milky ?way",
      "\\bplanet",
    ],
    category: "Space",
    faq: {
      question: "Are galaxy wallpapers good for OLED or mini-LED MacBooks?",
      answer:
        "Mostly-black galaxy loops look especially deep on mini-LED MacBook Pro displays, and the dark frame keeps desktop icons easy to read.",
    },
    related: ["black-hole", "ocean", "cyberpunk", "sunset"],
  }),
  collection({
    slug: "black-hole",
    name: "Black Hole",
    group: "space",
    rights: "generic",
    rightsCleared: false,
    title: "Black Hole Live Wallpaper 4K: Gargantua for Mac",
    description:
      "Black hole live wallpapers for Mac, most labeled 4K: glowing accretion disks and Gargantua-style loops. Preview each one here, then set it on your desktop.",
    keywords: [
      "black hole live wallpaper",
      "black hole wallpaper mac",
      "gargantua wallpaper",
      "interstellar live wallpaper",
      "accretion disk wallpaper",
    ],
    intro:
      "A glowing accretion disk bending light around a perfect black circle. This page lists every black hole loop in the MacWall catalog: Gargantua-style disks, a jet eruption, an eclipse and astronauts at the edge. Most are in 4K, and each wallpaper's page shows its exact resolution.",
    patterns: [
      "black.?hole",
      "singularity",
      "accretion",
      "gargantua",
      "event horizon",
      "interstellar",
      "wormhole",
    ],
    entity: {
      name: "Black hole",
      sameAs: ["https://en.wikipedia.org/wiki/Black_hole"],
    },
    category: "Space",
    faq: {
      question: "Is there an Interstellar Gargantua live wallpaper for Mac?",
      answer:
        "Yes. Gargantua-style black hole loops are included in this collection. Open one to preview the motion before setting it.",
    },
    related: ["galaxy", "cyberpunk", "hacker", "ocean"],
  }),
  collection({
    slug: "hacker",
    name: "Hacker",
    group: "moods",
    rights: "generic",
    rightsCleared: false,
    title: "Hacker Live Wallpapers for Mac: Matrix-Style Code",
    description:
      "Hacker live wallpapers for Mac: code rain, binary streams and terminal screens as video loops, up to 4K. Preview each one, then set it with MacWall.",
    keywords: [
      "hacker live wallpaper",
      "matrix live wallpaper",
      "code wallpaper mac",
      "programming wallpaper 4k",
      "terminal wallpaper mac",
    ],
    intro:
      "Falling code, binary and terminal loops for people who work in an editor all day: green glyph rain, blue number grids, scrolling source code and HUD-style overlays. Most sit on a black or near-black background. For night cities and other dark scenes, browse the [dark category](/wallpapers/dark).",
    patterns: [
      "\\bcode\\b",
      "coding",
      "hacker",
      "\\bmatrix\\b",
      "\\bbinary\\b",
      "terminal",
      "\\bhud\\b",
      "anonymous",
      "programming",
    ],
    category: "Dark",
    faq: {
      question: "Do hacker wallpapers slow down Xcode or builds?",
      answer:
        "Any video wallpaper uses some power. MacWall decodes video in hardware, and you can turn on Pause when your Mac is busy in Settings → Battery, so the wallpaper stops while a build or export needs the processor.",
    },
    related: ["cyberpunk", "black-hole", "city", "galaxy"],
  }),
  collection({
    slug: "dark-fantasy",
    name: "Dark Fantasy",
    group: "moods",
    rights: "generic",
    rightsCleared: false,
    title: "Dark Fantasy Live Wallpapers for Mac: 4K Loops",
    description:
      "Dark fantasy live wallpapers for Mac: knights, dragons, gothic crowns and ruined temples as video loops, most labeled 4K. Preview each one, then set it.",
    keywords: [
      "dark fantasy live wallpaper",
      "fantasy live wallpaper",
      "dragon live wallpaper",
      "knight wallpaper mac",
      "elden ring wallpaper",
    ],
    intro:
      "Every dark fantasy live wallpaper here is a video loop, not a still: an armored knight among flowers, a rider below a castle during an eclipse, a gothic crown on black and a knight in burning ruins. Most are in 4K. For swords and quieter scenes, see the [samurai collection](/wallpapers/collections/samurai).",
    patterns: [
      "dark fantasy",
      "\\bdragon\\b(?! ?ball)",
      "\\bknight\\b",
      "\\bcastle\\b",
      "elden ring",
      "dark souls",
      "\\bberserk\\b",
      "\\bguts\\b",
      "\\bgothic\\b",
      "\\belf\\b",
      "plague doctor",
    ],
    exclude: ["dragon ?ball", "\\bgoku\\b", "disney"],
    category: "Others",
    faq: {
      question: "Are there knight and dragon live wallpapers?",
      answer:
        "Yes. Knights are the most common subject here, alongside dragons, crowns and castles. The page updates as new dark fantasy loops are published.",
    },
    related: ["samurai", "black-hole", "batman", "japanese"],
  }),
  collection({
    slug: "miles-morales",
    name: "Miles Morales",
    group: "heroes",
    rights: "franchise",
    rightsCleared: false,
    title: "Miles Morales Live Wallpapers for Mac in 4K",
    description:
      "Miles Morales live wallpapers for Mac: animated Spider-Verse loops of Miles swinging, glitching, and posing in the rain, most labeled 4K. Set one on your Mac.",
    keywords: [
      "miles morales wallpaper",
      "miles morales live wallpaper",
      "spider verse wallpaper",
      "miles morales wallpaper 4k",
      "miles morales wallpaper mac",
    ],
    intro:
      "Glitch effects, halftone color, and a hoodie in the rain: Miles Morales loops carry the Spider-Verse art style better than any still. This collection gathers every Miles and Spider-Verse wallpaper in the MacWall catalog, from quiet winter streets to full-speed swings.",
    patterns: ["miles morales", "spider[- ]?verse"],
    category: "Heroes",
    faq: {
      question: "Are these Miles Morales wallpapers animated?",
      answer:
        "Yes. Each one is a looping video in the Spider-Verse style, played as your desktop wallpaper by MacWall with hardware decoding.",
    },
    related: ["spider-man", "marvel", "cyberpunk", "city"],
  }),
  collection({
    slug: "sukuna",
    name: "Sukuna",
    group: "anime",
    rights: "franchise",
    rightsCleared: false,
    title: "Sukuna Live Wallpapers for Mac: Jujutsu Kaisen",
    description:
      "Ryomen Sukuna live wallpapers for Mac: animated Malevolent Shrine, Fuga flames, and Gojo vs Sukuna domain clashes, most labeled 4K. Set one on your Mac desktop.",
    keywords: [
      "sukuna wallpaper",
      "sukuna live wallpaper",
      "sukuna 4k wallpaper",
      "ryomen sukuna wallpaper",
      "sukuna wallpaper mac",
    ],
    intro:
      "The King of Curses deserves motion. These Sukuna loops cover crimson cursed energy, Fuga flames, and the Gojo vs Sukuna domain clash, cut to repeat cleanly behind your windows.",
    patterns: ["\\bsukuna\\b", "malevolent shrine"],
    category: "Anime",
    faq: {
      question: "Is there a Gojo vs Sukuna live wallpaper?",
      answer:
        "Yes, the domain clash loop is part of this collection when it is in the catalog. Open it to preview the motion, then set it with MacWall.",
    },
    related: ["jujutsu-kaisen", "gojo", "itachi", "red"],
  }),
  collection({
    slug: "itachi",
    name: "Itachi",
    group: "anime",
    rights: "franchise",
    rightsCleared: false,
    title: "Itachi Wallpapers for Mac: 4K Live Sharingan Loops",
    description:
      "Itachi Uchiha live wallpapers for Mac: animated Sharingan, red moon, and crimson forest loops, most labeled 4K. Preview each Itachi wallpaper and set it on your Mac.",
    keywords: [
      "itachi wallpaper",
      "itachi live wallpaper",
      "itachi uchiha wallpaper",
      "itachi 4k wallpaper",
      "sharingan wallpaper",
    ],
    intro:
      "A spinning Sharingan, a silhouette against the red moon, crows scattering through a crimson forest. The Itachi collection is small and dark, which makes it one of the most readable anime sets for a dark-mode desktop.",
    patterns: ["\\bitachi\\b"],
    category: "Anime",
    faq: {
      question: "Do Itachi wallpapers work in dark mode?",
      answer:
        "Yes. The Itachi loops are mostly dark with red accents, so icons and menu bar text stay easy to read.",
    },
    related: ["naruto", "sukuna", "red", "moon"],
  }),
  collection({
    slug: "anime-girl",
    name: "Anime Girl",
    group: "anime",
    rights: "generic",
    rightsCleared: false,
    title: "Anime Girl Wallpapers for Mac: 4K Live & Aesthetic",
    description:
      "Anime girl live wallpapers for Mac: aesthetic animated loops of anime girls in rain, neon cities, and quiet rooms, most labeled 4K. Set one on your Mac desktop.",
    keywords: [
      "anime girl wallpaper",
      "anime girl live wallpaper",
      "aesthetic anime girl wallpaper",
      "anime girl wallpaper 4k",
      "anime girl wallpaper mac",
    ],
    intro:
      "Rain on a car window, a neon street at night, a quiet room with the lights low. The anime girl collection is one of the largest in the MacWall catalog, mostly calm, atmospheric loops rather than action scenes.",
    patterns: ["anime girl", "\\bgirl\\b", "waifu"],
    category: "Anime",
    faq: {
      question: "Are the anime girl wallpapers safe for work?",
      answer:
        "The catalog is moderated for a general audience. If any wallpaper looks out of place, report it from its detail page and the team reviews it.",
    },
    related: ["lofi", "rain", "japanese", "purple"],
  }),
  collection({
    slug: "lamborghini",
    name: "Lamborghini",
    group: "cars",
    rights: "trademark",
    rightsCleared: false,
    title: "Lamborghini Live Wallpapers for Mac, up to 4K",
    description:
      "Lamborghini live wallpapers for Mac: animated Aventador, Huracán, Urus, and Diablo loops, up to 4K. Preview every Lamborghini wallpaper and set it on your Mac.",
    keywords: [
      "lamborghini wallpaper",
      "lamborghini live wallpaper",
      "aventador wallpaper",
      "lamborghini wallpaper 4k",
      "lamborghini wallpaper mac",
    ],
    intro:
      "Aventadors in dark garages, a Diablo under green neon, an Urus climbing a mountain road. The Lamborghini collection gathers every raging bull in the MacWall catalog as a seamless 4K loop.",
    patterns: [
      "lamborghini",
      "\\blambo\\b",
      "aventador",
      "hurac[aá]n",
      "revuelto",
      "\\burus\\b",
    ],
    category: "Cars",
    faq: {
      question: "Which Lamborghini models are included?",
      answer:
        "Mostly Aventador loops, plus Huracán, Urus, and Diablo when they are in the catalog. The page updates automatically as new ones are published.",
    },
    related: ["supercars", "ferrari", "mclaren", "porsche"],
  }),
  collection({
    slug: "ferrari",
    name: "Ferrari",
    group: "cars",
    rights: "trademark",
    rightsCleared: false,
    title: "Ferrari Live Wallpapers for Mac: F1 & Road Cars",
    description:
      "Ferrari live wallpapers for Mac: animated F40, 812 Superfast, 458, and Scuderia Ferrari F1 loops, most labeled 4K. Preview each one and set it on your Mac desktop.",
    keywords: [
      "ferrari wallpaper",
      "ferrari live wallpaper",
      "ferrari f1 wallpaper",
      "ferrari wallpaper 4k",
      "ferrari wallpaper mac",
    ],
    intro:
      "Rosso Corsa in motion: an F40 on a night run, an 812 Superfast in a tunnel, the latest Scuderia Ferrari car on track. This collection covers both Ferrari road cars and Formula 1 loops.",
    patterns: ["ferrari", "scuderia", "\\bf40\\b", "\\b458\\b", "\\b812\\b"],
    category: "Cars",
    faq: {
      question: "Are there Ferrari F1 live wallpapers?",
      answer:
        "Yes. Scuderia Ferrari F1 loops sit alongside the road cars here. For every team, see the F1 collection.",
    },
    related: ["f1", "lamborghini", "mclaren", "supercars"],
  }),
  collection({
    slug: "mclaren",
    name: "McLaren",
    group: "cars",
    rights: "trademark",
    rightsCleared: false,
    title: "McLaren Live Wallpapers for Mac: P1 & 720S in 4K",
    description:
      "McLaren live wallpapers for Mac: animated P1, 720S, and McLaren F1 loops, most labeled 4K, from sunset drives to foggy garages. Set any one on your Mac desktop.",
    keywords: [
      "mclaren wallpaper",
      "mclaren p1 wallpaper",
      "mclaren live wallpaper",
      "mclaren f1 wallpaper",
      "mclaren wallpaper 4k",
    ],
    intro:
      "Papaya orange at sunset, a P1 under gas station lights, a 720S on a mountain road. The McLaren collection mixes hypercars and Formula 1, and the McLaren P1 loops are among the most searched car wallpapers on MacWall.",
    patterns: ["mclaren", "\\bp1\\b", "\\b720s\\b"],
    category: "Cars",
    faq: {
      question: "Is there a McLaren P1 live wallpaper for Mac?",
      answer:
        "Yes, several. Open any McLaren P1 loop on this page to preview it, then use Set on Mac to apply it with MacWall.",
    },
    related: ["supercars", "f1", "lamborghini", "ferrari"],
  }),
  collection({
    slug: "mercedes-amg",
    name: "Mercedes-AMG",
    group: "cars",
    rights: "trademark",
    rightsCleared: false,
    title: "Mercedes-AMG Wallpapers for Mac: 4K Live Loops",
    description:
      "Mercedes-AMG live wallpapers for Mac: animated C63, G63, drifting AMGs, and Mercedes F1 garage loops, up to 4K. Set any one on your Mac desktop.",
    keywords: [
      "mercedes amg wallpaper",
      "mercedes wallpaper",
      "amg live wallpaper",
      "g63 wallpaper",
      "mercedes f1 wallpaper",
    ],
    intro:
      "A G63 in the city, a C63 coupe sliding sideways, the Silver Arrows in the pit garage. The Mercedes-AMG collection covers road cars and Mercedes F1 in one place.",
    patterns: ["mercedes", "\\bamg\\b", "\\bg ?63\\b", "\\bc ?63\\b"],
    category: "Cars",
    faq: {
      question: "Does the Mercedes collection include F1 cars?",
      answer:
        "Yes. Mercedes F1 garage and pit-lane loops are included with the AMG road cars.",
    },
    related: ["bmw", "f1", "porsche", "supercars"],
  }),
  collection({
    slug: "moon",
    name: "Moon",
    group: "space",
    rights: "generic",
    rightsCleared: false,
    title: "Moon Live Wallpapers for Mac: Moonlit 4K Loops",
    description:
      "Moon live wallpapers for Mac: full moons, blood moons, moonlit water and the lunar surface as video loops, most labeled 4K. Preview each one, then set it.",
    keywords: [
      "moon wallpaper",
      "moon live wallpaper",
      "moonlight wallpaper",
      "blood moon wallpaper",
      "moon wallpaper mac",
    ],
    intro:
      "A full moon over the sea, a blood moon in red clouds, the cratered surface up close and a small moon over dark hills. Most of these are night scenes. For planets and stars, see the [space category](/wallpapers/space); for glowing disks, the [black hole collection](/wallpapers/collections/black-hole).",
    patterns: ["\\bmoon", "lunar", "eclipse"],
    exclude: ["moon knight"],
    category: "Space",
    faq: {
      question: "Are moon wallpapers good for dark mode?",
      answer:
        "Yes. Most of these loops are night scenes with large dark areas, so the menu bar and desktop icons are easy to read and the picture sits well next to dark windows.",
    },
    related: ["galaxy", "black", "japanese", "itachi"],
  }),
  collection({
    slug: "mountain",
    name: "Mountain",
    group: "moods",
    rights: "generic",
    rightsCleared: false,
    title: "Mountain Live Wallpapers for Mac: 4K Peaks & Lakes",
    description:
      "Mountain live wallpapers for Mac: snowy peaks, mountain lakes and misty ridges as video loops, up to 4K. Preview each one, then set it with MacWall.",
    keywords: [
      "mountain wallpaper",
      "mountain live wallpaper",
      "mountain wallpaper mac",
      "snowy mountain wallpaper",
      "landscape live wallpaper",
    ],
    intro:
      "Clouds rolling over a snowy peak, sunrise at a mountain lake, still water below a bare ridge and Mount Fuji under a red sky. Most of the set is landscape, with a few mountain roads and the cars on them.",
    patterns: [
      "mountain",
      "\\bpeaks?\\b",
      "\\balps\\b",
      "himalaya",
      "\\bsummit\\b",
    ],
    category: "Nature",
    faq: {
      question: "Do mountain wallpapers look good on an iMac?",
      answer:
        "Wide landscape loops suit large 16:9 displays like the iMac and Studio Display. MacWall scales each loop to fill the screen.",
    },
    related: ["forest", "snow", "sunset", "ocean"],
  }),
  collection({
    slug: "cat",
    name: "Cat",
    group: "moods",
    rights: "generic",
    rightsCleared: false,
    title: "Cat Live Wallpapers for Mac: Cozy Cat Loops",
    description:
      "Cat live wallpapers for Mac: kittens, sleepy cats and moonlit nights as calm video loops, up to 4K. Preview each one here, then set it with MacWall.",
    keywords: [
      "cat wallpaper",
      "cat live wallpaper",
      "cute cat wallpaper mac",
      "black cat wallpaper",
      "cozy cat wallpaper",
    ],
    intro:
      "A black cat asleep on a pink bed, a kitten watching the rain, a cat by a cabin fire and another under a shooting star. The cat collection is small and leans cozy, with plenty of night and rainy-day scenes.",
    patterns: ["\\bcats?\\b", "kitten", "kitty"],
    category: "Others",
    faq: {
      question: "Are there cute cat live wallpapers for Mac?",
      answer:
        "Yes. Kittens, sleeping cats and cats at the window are all here, along with moonlit night scenes. Each one is a video loop you can preview on its page.",
    },
    related: ["lofi", "rain", "moon", "anime-girl"],
  }),
  collection({
    slug: "purple",
    name: "Purple",
    group: "colors",
    rights: "generic",
    rightsCleared: false,
    title: "Purple Wallpapers for Mac: 4K Live & Aesthetic",
    description:
      "Purple live wallpapers for Mac: aesthetic violet nebulae, neon portraits, and purple night skies, most labeled 4K. Animated purple backgrounds for your Mac desktop.",
    keywords: [
      "purple wallpaper",
      "purple aesthetic wallpaper",
      "purple live wallpaper",
      "purple wallpaper mac",
      "violet wallpaper 4k",
    ],
    intro:
      "Violet nebulae, neon portraits, purple moonlit clouds. The purple collection gathers every loop named for purple, violet or lavender, plus every loop where purple or magenta leads the colours measured from its poster, and it pairs well with the purple accent color in macOS settings.",
    patterns: ["purple", "violet", "lavender", "magenta"],
    palette: { kind: "hue", hues: ["purple", "magenta"] },
    category: "Abstract",
    faq: {
      question: "Can I match my Mac accent color to a purple wallpaper?",
      answer:
        "Yes. Set a purple loop with MacWall, then choose Purple under System Settings > Appearance > Accent color for a matching interface.",
    },
    related: ["blue", "galaxy", "cyberpunk", "anime-girl"],
  }),
  collection({
    slug: "red",
    name: "Red",
    group: "colors",
    rights: "generic",
    rightsCleared: false,
    title: "Red Wallpapers for Mac: 4K Live & Dark Red Loops",
    description:
      "Red live wallpapers for Mac: crimson skies, red moons, Sharingan eyes, and red neon, most labeled 4K. Dark, dramatic animated red backgrounds for your Mac desktop.",
    keywords: [
      "red wallpaper",
      "dark red wallpaper",
      "red aesthetic wallpaper",
      "red live wallpaper",
      "crimson wallpaper",
    ],
    intro:
      "Crimson moonlit skies, red neon reflections, glowing Sharingan eyes. The red collection is the most dramatic color set in the catalog, mostly dark frames with red light, so it stays readable behind your windows.",
    patterns: ["\\bred\\b", "crimson", "scarlet"],
    exclude: ["red dead", "red bull"],
    palette: { kind: "hue", hues: ["red"] },
    category: "Dark",
    faq: {
      question: "Is a dark red wallpaper hard on the eyes?",
      answer:
        "Most loops in this collection are dark with red accents rather than solid red, which keeps brightness low. MacWall also pauses playback when a full-screen app is in front.",
    },
    related: ["black", "itachi", "sukuna", "moon"],
  }),
  collection({
    slug: "black",
    name: "Black",
    group: "colors",
    rights: "generic",
    rightsCleared: false,
    title: "Black and Monochrome Live Wallpapers for Mac",
    headline: "Black and monochrome live wallpapers for Mac",
    description:
      "Black and monochrome live wallpapers for Mac: black holes, dark silk and liquid, and near-black scenes as video loops, most labeled 4K. Preview, then set one.",
    keywords: [
      "black wallpaper",
      "black aesthetic wallpaper",
      "black and white wallpaper mac",
      "black live wallpaper",
      "monochrome wallpaper",
    ],
    intro:
      "Black holes, dark silk and liquid textures, gold lines on black and a torii gate in black and white. Most of these loops use little color and leave a lot of dark space around your icons. For more of one kind, see the [black hole collection](/wallpapers/collections/black-hole). For moody scenes with more colour, browse the [dark category](/wallpapers/dark).",
    patterns: ["\\bblack\\b", "monochrome", "amoled", "\\bnoir\\b"],
    exclude: ["black panther"],
    category: "Dark",
    faq: {
      question: "Do black live wallpapers save battery on a MacBook?",
      answer:
        "Only a little. MacBook panels are LCD or mini-LED, so black pixels save some power on a mini-LED MacBook Pro and almost none on LCD. The bigger savings come from MacWall's optional Pause on battery and Lower quality on battery settings.",
    },
    related: ["red", "moon", "black-hole", "white"],
  }),
  collection({
    slug: "blue",
    name: "Blue",
    group: "colors",
    rights: "generic",
    rightsCleared: false,
    title: "Blue MacBook Wallpapers: Live 4K Loops",
    description:
      "Blue wallpapers for Mac that move: ocean water, night skylines, code rain and deep space as video loops, most labeled 4K. Preview each one, then set it.",
    keywords: [
      "blue wallpaper",
      "blue aesthetic wallpaper",
      "dark blue wallpaper",
      "blue live wallpaper",
      "blue wallpaper mac",
    ],
    intro:
      "Ocean water, night skylines, blue code rain and Earth seen from space. The blue collection gathers every loop named for blue, plus every loop where blue or indigo leads the colours measured from its poster. For one subject at a time, see the [ocean](/wallpapers/collections/ocean) and [galaxy](/wallpapers/collections/galaxy) collections.",
    patterns: ["\\bblue\\b", "azure", "\\bcyan\\b"],
    exclude: ["blue archive", "blue lock"],
    palette: { kind: "hue", hues: ["blue", "indigo"] },
    category: "Abstract",
    faq: {
      question: "How are blue wallpapers picked?",
      answer:
        "By name and tags, and by the colours measured from each wallpaper's poster. A loop appears here when blue or indigo is one of its leading colours, even if the word blue isn't in its name.",
    },
    related: ["ocean", "purple", "galaxy", "hacker"],
  }),
  collection({
    slug: "pink",
    name: "Pink",
    group: "colors",
    rights: "generic",
    rightsCleared: false,
    title: "Pink MacBook Wallpaper: Live 4K Loops",
    description:
      "Pink MacBook wallpapers that move: cherry blossom trees, a lotus flower and sunset skies as video loops, most labeled 4K. Preview each one, then set it.",
    keywords: [
      "pink macbook wallpaper",
      "pink mac wallpaper",
      "aesthetic pink macbook wallpaper",
      "sakura wallpaper mac",
      "cherry blossom live wallpaper",
    ],
    intro:
      "Blossom-filled courtyards, sakura trees over still water, a lotus in bloom and sunset skies. This collection gathers every loop named for pink, sakura or cherry blossom, plus every loop where pink or magenta leads the colours measured from its poster. For blossom only, see the [cherry blossom collection](/wallpapers/collections/cherry-blossom).",
    patterns: ["\\bpink\\b", "\\bsakura\\b", "cherry blossom"],
    exclude: ["pink floyd"],
    palette: { kind: "hue", hues: ["pink", "magenta"] },
    category: "Abstract",
    faq: {
      question: "Are these pink wallpapers still images?",
      answer:
        "No. Each one is a short video loop that plays behind your windows in MacWall. Preview any of them here before you install the app.",
    },
    related: ["cherry-blossom", "aesthetic", "purple", "japanese"],
  }),
  collection({
    slug: "christmas",
    name: "Christmas",
    group: "moods",
    rights: "generic",
    rightsCleared: false,
    title: "Christmas MacBook Wallpaper: Live 4K Winter Loops",
    headline: "Christmas and winter live wallpapers for Mac",
    description:
      "Christmas wallpapers for MacBook and Mac that move: lit trees, candlelight and snowy forests as video loops, most labeled 4K. Preview each one, then set it.",
    keywords: [
      "christmas macbook wallpaper",
      "christmas live wallpaper",
      "christmas live wallpaper mac",
      "winter macbook wallpaper",
      "holiday wallpaper mac",
    ],
    intro:
      "A lit Christmas tree in a snowy forest, another beside the fire, and candlelight next to pine branches and oranges. Christmas loops come first. While that set is small, the catalog's snow and winter scenes follow, so there is more to choose from in December.",
    patterns: [
      "christmas",
      "\\bxmas\\b",
      "\\bsanta\\b",
      "\\breindeer\\b",
      "\\bsnowman\\b",
      "gingerbread",
      "\\bfestive\\b",
    ],
    fallback: {
      minimum: 10,
      patterns: ["\\bsnow(?:y|fall|lit)?\\b", "\\bwinter\\b", "\\bblizzard\\b"],
      exclude: [
        "jon snow",
        "snowbreak",
        "\\bsteam\\b",
        "\\bguts\\b",
        "nissan",
        "mclaren",
        "\\bbmw\\b",
      ],
    },
    entity: {
      name: "Christmas",
      sameAs: ["https://en.wikipedia.org/wiki/Christmas"],
    },
    category: "Nature",
    faq: {
      question: "Are there Christmas live wallpapers for Mac?",
      answer:
        "This page lists every holiday loop in the MacWall catalog. While there are fewer than ten of them, it also lists the catalog's snowy winter scenes, so a December desktop always has something to choose from.",
    },
    related: ["snow", "lofi", "autumn", "mountain"],
  }),
  collection({
    slug: "aesthetic",
    name: "Aesthetic",
    group: "moods",
    rights: "generic",
    rightsCleared: false,
    title: "Aesthetic MacBook Wallpapers: 4K Live Loops",
    headline: "Aesthetic live wallpapers for MacBook",
    description:
      "Aesthetic wallpapers for MacBook that move: cozy rooms, soft palettes and quiet scenes as video loops, up to 4K. Preview each one, then set it on your Mac.",
    keywords: [
      "aesthetic macbook wallpaper",
      "macbook wallpaper aesthetic",
      "aesthetic live wallpaper mac",
      "pastel wallpaper mac",
      "cozy aesthetic wallpaper",
    ],
    intro:
      "Soft light, pastel colour and quiet rooms: this collection gathers the catalog's cozy and dreamy loops, picked by tag and by measured colour. Expect a rainy window, a cabin lit up at night, purple clouds around the moon and a cabin bedroom in autumn.",
    patterns: [
      "^aesthetic\\b",
      "\\bcozy\\b",
      "\\bcute\\b",
      "pastel",
      "kawaii",
      "\\bdreamy\\b",
    ],
    palette: { kind: "pastel" },
    category: "Anime",
    faq: {
      question: "What makes a wallpaper aesthetic here?",
      answer:
        "A cozy, cute or dreamy tag, or a measured palette of light, soft colours. That is why some scenes appear here even when the word aesthetic isn't in their name.",
    },
    related: ["lofi", "pink", "cherry-blossom", "white"],
  }),
  collection({
    slug: "neon",
    name: "Neon",
    group: "moods",
    rights: "generic",
    rightsCleared: false,
    title: "Neon Live Wallpapers for Mac: Glowing 4K Loops",
    description:
      "Neon live wallpapers for Mac: glowing city skylines, lit-up garages and cars under neon light, as animated loops, most labeled 4K, for a dark, high-contrast desktop.",
    keywords: [
      "neon wallpaper",
      "neon live wallpaper",
      "neon wallpaper mac",
      "neon aesthetic wallpaper",
      "neon lights wallpaper 4k",
    ],
    intro:
      "Bright light on a dark background is what ties these loops together: cyberpunk skylines, neon garages, glowing portraits and night drives. They suit a desktop in macOS dark mode, where the colour stands out against everything around it.",
    patterns: ["\\bneon\\b"],
    entity: {
      name: "Neon lighting",
      sameAs: ["https://en.wikipedia.org/wiki/Neon_lighting"],
    },
    category: "Dark",
    faq: {
      question: "Do neon wallpapers suit macOS dark mode?",
      answer:
        "Yes. Most of these loops are bright accents on a dark background, so they sit well alongside dark mode windows, the Dock and the menu bar.",
    },
    related: ["cyberpunk", "city", "rain", "purple"],
  }),
  collection({
    slug: "pixel-art",
    name: "Pixel Art",
    group: "gaming",
    rights: "generic",
    rightsCleared: false,
    title: "Pixel Art Live Wallpapers for Mac: Animated Loops",
    description:
      "Pixel art live wallpapers for Mac: city night drives, collector rooms and retro game scenes as animated loops you set on your desktop in one click.",
    keywords: [
      "pixel art live wallpaper",
      "pixel art wallpaper mac",
      "animated pixel art wallpaper",
      "pixel wallpaper 4k",
      "retro pixel wallpaper",
    ],
    intro:
      "Pixel art has a look no other style matches, and it works especially well in motion. This collection gathers the catalog's pixel loops: city lights on a midnight drive, cluttered collector rooms and small retro game scenes, each one a real animation rather than a still.",
    patterns: ["pixel ?art", "\\bpixel(?:ated)?\\b", "8.?bit", "16.?bit"],
    entity: {
      name: "Pixel art",
      sameAs: ["https://en.wikipedia.org/wiki/Pixel_art"],
    },
    category: "Gaming",
    faq: {
      question: "Are these pixel art wallpapers animated?",
      answer:
        "Every wallpaper here is a video loop, not a still image. MacWall plays it at the desktop wallpaper layer, the same way as every other loop in the catalog.",
    },
    related: ["lofi", "neon", "rain", "city"],
  }),
  collection({
    slug: "cherry-blossom",
    name: "Cherry Blossom",
    group: "moods",
    rights: "generic",
    rightsCleared: false,
    title: "Cherry Blossom Live Wallpapers for Mac: Sakura 4K",
    description:
      "Cherry blossom live wallpapers for Mac: sakura trees, petals and spring courtyards as video loops, most labeled 4K. Preview each one, then set it on your Mac.",
    keywords: [
      "cherry blossom wallpaper",
      "cherry blossom live wallpaper",
      "sakura wallpaper mac",
      "sakura live wallpaper",
      "cherry blossom macbook wallpaper",
    ],
    intro:
      "Pick a cherry blossom live wallpaper for spring, or for any time of year: a sakura tree over a lake, a courtyard full of falling petals, blossom along a river or a single branch up close. For more, see the [Japanese](/wallpapers/collections/japanese) and [pink](/wallpapers/collections/pink) collections.",
    patterns: ["cherry", "\\bsakura\\b", "\\bblossoms?\\b", "\\bhanami\\b"],
    entity: {
      name: "Cherry blossom",
      sameAs: ["https://en.wikipedia.org/wiki/Cherry_blossom"],
    },
    category: "Nature",
    faq: {
      question: "Are these sakura wallpapers animated or still?",
      answer:
        "Every wallpaper here is a video loop, not a still image. MacWall plays it at the desktop wallpaper layer, the same way as every other loop in the catalog.",
    },
    related: ["pink", "japanese", "aesthetic", "anime-girl"],
  }),
  collection({
    slug: "green",
    name: "Green",
    group: "colors",
    rights: "generic",
    rightsCleared: false,
    title: "Green Live Wallpapers for Mac (4K)",
    description:
      "Green live wallpapers for Mac: ferns, meadows, forests and frogs on lily pads as video loops, up to 4K. Preview each one here, then set it with MacWall.",
    keywords: [
      "green wallpaper",
      "green aesthetic wallpaper",
      "green live wallpaper",
      "green wallpaper mac",
      "dark green wallpaper",
    ],
    intro:
      "Fern leaves, green meadows, an ivy-covered cafe and frogs on lily pads. What these loops share is colour: green is in the name, the tags or the colours measured from the poster, so some cars and characters appear too. For more scenery, see the [forest collection](/wallpapers/collections/forest) and the [nature category](/wallpapers/nature).",
    patterns: ["\\bgreen\\b", "\\bjade\\b"],
    palette: { kind: "hue", hues: ["green", "lime"] },
    category: "Nature",
    faq: {
      question: "How are green wallpapers picked?",
      answer:
        "By each wallpaper's measured colour palette as well as its name and tags, so a loop appears here when green is one of its main colours, not just a word in its title.",
    },
    related: ["forest", "teal", "hacker", "blue"],
  }),
  collection({
    slug: "orange",
    name: "Orange",
    group: "colors",
    rights: "generic",
    rightsCleared: false,
    title: "Orange Live Wallpapers for Mac (4K)",
    description:
      "Orange live wallpapers for Mac: sunset skies, autumn forests and warm-lit streets, picked by measured colour, as animated loops, most labeled 4K, for your desktop.",
    keywords: [
      "orange wallpaper",
      "orange aesthetic wallpaper",
      "orange live wallpaper",
      "orange wallpaper mac",
      "sunset orange wallpaper",
    ],
    intro:
      "Warm light is the theme here: sunsets, autumn forests and golden-hour streets, plus cars and characters lit in amber. Every loop has orange as a main colour in the frame, which gives a desktop an evening glow at any hour.",
    patterns: ["\\borange\\b"],
    palette: { kind: "hue", hues: ["orange", "amber"] },
    category: "Nature",
    faq: {
      question: "How are orange wallpapers picked?",
      answer:
        "By each wallpaper's measured colour palette as well as its name and tags, so a loop appears here when orange is one of its main colours, not just a word in its title.",
    },
    related: ["sunset", "autumn", "red", "galaxy"],
  }),
  collection({
    slug: "teal",
    name: "Teal",
    group: "colors",
    rights: "generic",
    rightsCleared: false,
    title: "Teal Live Wallpapers for Mac (4K)",
    description:
      "Teal live wallpapers for Mac: ocean waves, moonlit water and blue-green city lights, picked by measured colour, as animated loops, most labeled 4K, for your desktop.",
    keywords: [
      "teal wallpaper",
      "teal aesthetic wallpaper",
      "turquoise wallpaper",
      "teal live wallpaper",
      "teal wallpaper mac",
    ],
    intro:
      "Teal sits between blue and green, and these loops live in that range: aerial ocean waves, moonlit water, rainy streets and cool-lit garages. It is a calm colour that stays easy on the eyes behind a full day of windows.",
    patterns: ["\\bteal\\b", "turquoise", "aquamarine"],
    palette: { kind: "hue", hues: ["teal"] },
    category: "Nature",
    faq: {
      question: "How are teal wallpapers picked?",
      answer:
        "By each wallpaper's measured colour palette as well as its name and tags, so a loop appears here when teal is one of its main colours, not just a word in its title.",
    },
    related: ["ocean", "blue", "green", "rain"],
  }),
  collection({
    slug: "white",
    name: "White",
    group: "colors",
    rights: "generic",
    rightsCleared: false,
    title: "White Live Wallpapers for Mac: Light 4K Loops",
    headline: "White and light live wallpapers for Mac",
    description:
      "White and light live wallpapers for Mac: pale skies, torii gates at dawn and bright scenes, picked by measured colour, as loops, most labeled 4K, for your desktop.",
    keywords: [
      "white wallpaper",
      "white aesthetic wallpaper",
      "light wallpaper mac",
      "white live wallpaper",
      "minimalist white wallpaper",
    ],
    intro:
      "Not every desktop wants to be dark. These loops keep the frame pale and open: torii gates at dawn, bright skies and light-toned characters. They pair naturally with macOS light mode.",
    patterns: [],
    palette: { kind: "light" },
    category: "Anime",
    faq: {
      question: "How are white wallpapers picked?",
      answer:
        "By each wallpaper's measured colour palette as well as its name and tags, so a loop appears here when white is one of its main colours, not just a word in its title.",
    },
    related: ["black", "aesthetic", "japanese", "blue"],
  }),
]

const collectionBySlug = new Map(
  wallpaperCollections.map((entry) => [entry.slug, entry])
)

export function getWallpaperCollection(
  slug: string
): WallpaperCollection | undefined {
  return collectionBySlug.get(slug)
}

export function wallpaperCollectionPath(slug: string): string {
  return `/wallpapers/collections/${slug}`
}

export const WALLPAPER_COLLECTIONS_HUB_PATH = "/wallpapers/collections" as const

/**
 * Whether the page is built at all. Collections about a real person
 * (`likeness`) never are: their route 404s and nothing links them.
 */
export function collectionPublishable(entry: WallpaperCollection): boolean {
  return entry.rights !== "likeness"
}

/**
 * Collections other pages may promote (homepage, hubs, link strips): generic
 * topics, plus franchise and trademark topics whose members passed the
 * rights review. Never a likeness collection.
 */
export function promotableCollections(): WallpaperCollection[] {
  return wallpaperCollections.filter(
    (entry) =>
      collectionPublishable(entry) &&
      (entry.rights === "generic" || entry.rightsCleared)
  )
}

type MatchableWallpaper = { name: string; tags: readonly string[] }

type CompiledPatterns = { include: RegExp[]; exclude: RegExp[] }

const compiledPatterns = new Map<string, CompiledPatterns>()

function compile(
  key: string,
  patterns: readonly string[],
  exclude: readonly string[] = []
): CompiledPatterns {
  let compiled = compiledPatterns.get(key)
  if (!compiled) {
    compiled = {
      include: patterns.map((source) => new RegExp(source, "i")),
      exclude: exclude.map((source) => new RegExp(source, "i")),
    }
    compiledPatterns.set(key, compiled)
  }
  return compiled
}

function haystacksFor(wallpaper: MatchableWallpaper): string[] {
  // Tags are often hyphenated slugs ("spider-man"); match them as words.
  return [
    wallpaper.name,
    ...wallpaper.tags.map((tag) => tag.replace(/-/g, " ")),
  ]
}

/**
 * Name and tag patterns, plus, for colour collections, the measured palette
 * (most common colour first) when the caller has it. Excludes always win.
 */
export function wallpaperMatchesCollection(
  wallpaper: MatchableWallpaper,
  entry: WallpaperCollection,
  palette?: readonly string[]
): boolean {
  const haystacks = haystacksFor(wallpaper)
  const { include, exclude } = compile(
    entry.slug,
    entry.patterns,
    entry.exclude
  )
  const hit = (pattern: RegExp) => haystacks.some((text) => pattern.test(text))
  if (exclude.some(hit)) return false
  if (include.some(hit)) return true
  return Boolean(
    entry.palette && palette?.length && paletteMatches(palette, entry.palette)
  )
}

/** The `fallback` patterns of a seasonal collection (see `fallback`). */
export function wallpaperMatchesCollectionFallback(
  wallpaper: MatchableWallpaper,
  entry: WallpaperCollection
): boolean {
  if (!entry.fallback) return false
  const { include, exclude } = compile(
    `${entry.slug}#fallback`,
    entry.fallback.patterns,
    [...(entry.exclude ?? []), ...(entry.fallback.exclude ?? [])]
  )
  const haystacks = haystacksFor(wallpaper)
  const hit = (pattern: RegExp) => haystacks.some((text) => pattern.test(text))
  return include.some(hit) && !exclude.some(hit)
}

/**
 * Collections a single wallpaper belongs to. Topics named in the wallpaper's
 * own title come before tag-only matches, so "Leclerc Sunset Lap" leads with
 * F1 rather than Supercars (which it only reaches through a "ferrari" tag).
 */
export function collectionsForWallpaper(
  wallpaper: MatchableWallpaper
): WallpaperCollection[] {
  const matches = wallpaperCollections.filter(
    (entry) =>
      collectionPublishable(entry) &&
      wallpaperMatchesCollection(wallpaper, entry)
  )
  const byName = (entry: WallpaperCollection) =>
    wallpaperMatchesCollection({ name: wallpaper.name, tags: [] }, entry)
  return [
    ...matches.filter(byName),
    ...matches.filter((entry) => !byName(entry)),
  ]
}

/** Shared FAQ for every collection page, with the topic-specific entry first. */
export function collectionFaq(
  entry: WallpaperCollection,
  count: number
): ContentFaq[] {
  const topic = entry.name
  return [
    entry.faq,
    {
      question: `How do I set a ${topic} live wallpaper on my Mac?`,
      answer: `Download ${macwall.name}, open any ${topic} wallpaper on this page, and choose Set on Mac. The app opens that wallpaper and applies it to your desktop. You can also find it inside the app by searching for "${topic}".`,
    },
    {
      question: `How many ${topic} wallpapers are there?`,
      answer: `${count} ${topic} ${count === 1 ? "wallpaper is" : "wallpapers are"} in the ${macwall.name} catalog right now, and the list updates automatically as the community publishes new loops.`,
    },
    {
      question: `Do ${topic} live wallpapers work on MacBook Air and MacBook Pro?`,
      answer: `Yes. ${macwall.name} runs on Apple Silicon and Intel Macs with macOS 15 or later, decodes video in hardware, and pauses automatically behind full-screen apps.`,
    },
  ]
}
