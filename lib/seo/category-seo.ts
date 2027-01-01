import { macwall, macwallCatalog } from "@/lib/macwall-site"
import {
  getWallpaperCollection,
  wallpaperCollectionPath,
  type WallpaperCollection,
} from "@/lib/seo/wallpaper-collections"
import type { ContentBlock, ContentFaq } from "@/lib/content/types"

/**
 * The only source of copy for the gallery hubs: /wallpapers and the nine
 * /wallpapers/{category} pages. Titles target what people search for ("car
 * live wallpaper", "superhero wallpaper"), each intro is written for its
 * category, and no FAQ quotes a price (prices change with sales and region;
 * /pricing is the one place they live).
 *
 * Product facts here match the shipped app (4.3.2): macOS 15 or later on
 * Apple silicon and Intel, Lock Screen and screen saver on macOS 26 or
 * later, "Set Wallpaper" with a per-display menu, imports in MP4, MOV or
 * M4V during the trial or with Pro.
 */

export type CategorySeo = {
  /** Category name as the catalog and the app use it ("Others"). */
  name: string
  slug: string
  /** Label on the web: "More" for the catch-all "Others". */
  displayLabel: string
  /** One wallpaper, for instructions: "an anime wallpaper". */
  oneItem: string
  /** Many, for the count line: "anime loops". */
  items: string
  /** `<title>` without the " | MacWall" suffix. */
  title: string
  /** H1. */
  headline: string
  /** Meta description, under 160 characters. */
  description: string
  keywords: string[]
  /**
   * Answer-first opening paragraph, 80–120 words, inline Markdown. Rendered
   * once per hub, near the H1 (see `categoryHubIntro`).
   */
  intro: string
  /** Two or three questions specific to the category; never a price. */
  faq: ContentFaq[]
  /** Collections to link from the hub, most useful first. Generic or franchise topics only, never a real person. */
  collectionSlugs: string[]
}

const CATALOG = macwallCatalog.liveCountLabel

/** "A, B and C", the site's list style. */
function listPhrase(items: readonly string[]): string {
  if (items.length <= 1) return items.join("")
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`
}

export const categorySeo = {
  Anime: {
    name: "Anime",
    slug: "anime",
    displayLabel: "Anime",
    oneItem: "an anime wallpaper",
    items: "anime loops",
    title: "Anime Wallpapers for MacBook: 4K Live Loops",
    headline: "Anime live wallpapers for Mac",
    description:
      "Anime live wallpapers for Mac and MacBook: Jujutsu Kaisen, Naruto, One Piece, Demon Slayer and lofi scenes, most labeled 4K. Preview free, set in MacWall.",
    keywords: [
      "anime wallpaper macbook",
      "anime live wallpaper mac",
      "anime wallpaper mac",
      "animated anime wallpaper mac",
    ],
    intro: `**Anime live wallpapers for Mac and MacBook, most labeled 4K.** Jujutsu Kaisen, Naruto, One Piece, Demon Slayer and lofi scenes, the largest category in MacWall.`,
    faq: [
      {
        question: "Do anime live wallpapers work on a MacBook?",
        answer:
          "Yes. MacWall plays them on any Mac with macOS 15 Sequoia or later, MacBook Air and MacBook Pro included, on Apple silicon and Intel. On battery, Settings → Battery can pause the wallpaper or lower its quality.",
      },
      {
        question: "Can I use my Wallpaper Engine anime wallpapers on a Mac?",
        answer:
          "Not in MacWall: it can't open Wallpaper Engine projects. It has its own anime catalog. During the trial or with Pro, you can import MP4, MOV or M4V clips you made or have the rights to use.",
      },
      {
        question: "Are these official wallpapers from the anime studios?",
        answer:
          "No. MacWall isn't affiliated with the studios or publishers of the series shown, and the characters belong to their owners. The loops are for personal use in the MacWall app.",
      },
    ],
    collectionSlugs: [
      "jujutsu-kaisen",
      "naruto",
      "one-piece",
      "demon-slayer",
      "goku",
      "aesthetic",
      "anime-girl",
    ],
  },
  Nature: {
    name: "Nature",
    slug: "nature",
    displayLabel: "Nature",
    oneItem: "a nature wallpaper",
    items: "nature loops",
    title: "Nature Live Wallpapers for Mac: Rain and Forest",
    headline: "Nature live wallpapers for Mac",
    description:
      "Nature live wallpapers for Mac: rain, misty forests, ocean waves and cherry blossom as video loops. Preview each one, then set it with MacWall.",
    keywords: [
      "nature live wallpaper mac",
      "nature wallpaper mac",
      "rain live wallpaper mac",
      "forest live wallpaper mac",
    ],
    intro: `**Nature live wallpapers for Mac, labeled up to 4K.** Rain, waterfalls, sunsets, cherry blossom and more. For one kind of scenery, see the [forest](/wallpapers/collections/forest), [ocean](/wallpapers/collections/ocean), [snow](/wallpapers/collections/snow), [mountain](/wallpapers/collections/mountain) and [autumn](/wallpapers/collections/autumn) collections.`,
    faq: [
      {
        question: "Do nature live wallpapers drain a MacBook battery?",
        answer:
          "Any video wallpaper uses some power. While it is open, MacWall pauses behind full-screen apps by default. In Settings → Battery you can turn on Pause on battery, which holds the frame whenever your Mac is unplugged, or Lower quality on battery. Activity Monitor shows what it uses on your Mac.",
      },
      {
        question: "Can a nature wallpaper change with the time of day?",
        answer:
          "MacWall's Playlists picks a wallpaper by time of day, so a sunrise loop can play in the morning and a night scene later. It switches between whole loops; for one scene whose light shifts slowly, use Apple's built-in dynamic wallpapers.",
      },
    ],
    collectionSlugs: [
      "rain",
      "forest",
      "ocean",
      "snow",
      "autumn",
      "sunset",
      "mountain",
      "cherry-blossom",
    ],
  },
  Cars: {
    name: "Cars",
    slug: "cars",
    displayLabel: "Cars",
    oneItem: "a car wallpaper",
    items: "car loops",
    title: "Car Live Wallpapers for Mac",
    headline: "Car live wallpapers for Mac",
    description:
      "Car live wallpapers for Mac, most labeled 4K: JDM night drives, F1 cockpits, Porsche, BMW and supercar loops. Preview them free here, then set them in MacWall.",
    keywords: [
      "car live wallpaper",
      "car live wallpaper mac",
      "car wallpaper mac",
      "car wallpaper 4k mac",
    ],
    intro: `**Car live wallpapers for Mac, most labeled 4K.** JDM night drives, F1 cockpits, Porsche, BMW, Ferrari and Lamborghini, ready to set in MacWall.`,
    faq: [
      {
        question: "Can I put a different car on each display?",
        answer:
          "Yes. Open a wallpaper in MacWall, use the menu next to Set Wallpaper and choose the display. Each display plays its own loop, or the same one on all of them.",
      },
      {
        question: "Are these official wallpapers from the car brands?",
        answer:
          "No. MacWall isn't affiliated with any carmaker or racing team shown, and their names and logos belong to their owners. The loops are for personal use in the MacWall app.",
      },
    ],
    collectionSlugs: [
      "jdm",
      "f1",
      "porsche",
      "bmw",
      "supercars",
      "ferrari",
      "lamborghini",
    ],
  },
  Gaming: {
    name: "Gaming",
    slug: "gaming",
    displayLabel: "Gaming",
    oneItem: "a gaming wallpaper",
    items: "gaming loops",
    title: "Minecraft and Gaming Live Wallpapers for Mac",
    headline: "Gaming live wallpapers for Mac",
    description:
      "Gaming live wallpapers for Mac: Minecraft lakes, pixel art rooms, Pokémon, Genshin Impact, Red Dead and Halo loops, most labeled 4K. Set them with MacWall.",
    keywords: [
      "gaming live wallpaper mac",
      "gaming wallpaper mac",
      "minecraft live wallpaper mac",
      "pixel art live wallpaper mac",
    ],
    intro: `**Gaming live wallpapers for Mac, most labeled 4K.** Minecraft, Pokémon, Genshin Impact, Red Dead and pixel art, ready to set in MacWall.`,
    faq: [
      {
        question: "Does a live wallpaper slow down games on a Mac?",
        answer:
          "MacWall pauses the wallpaper behind full-screen apps by default. Settings → Battery also has Pause when your Mac is busy, which gives games, exports and builds the full processor. Activity Monitor shows what it uses on your Mac.",
      },
      {
        question: "Are these wallpapers from the game studios?",
        answer:
          "No. MacWall isn't affiliated with the studios or publishers of the games shown, and the characters belong to their owners. The loops are for personal use in the MacWall app.",
      },
    ],
    collectionSlugs: ["pixel-art"],
  },
  Space: {
    name: "Space",
    slug: "space",
    displayLabel: "Space",
    oneItem: "a space wallpaper",
    items: "space loops",
    title: "Space Live Wallpapers for Mac: Planets and Earth",
    headline: "Space live wallpapers for Mac",
    description:
      "Space live wallpapers for Mac: galaxies, nebulae, planets, moons and astronauts, most labeled 4K. Preview each one here, then set it with MacWall.",
    keywords: [
      "space live wallpaper mac",
      "space wallpaper 4k mac",
      "galaxy live wallpaper mac",
      "earth live wallpaper mac",
    ],
    intro: `**Space live wallpapers for Mac, most labeled 4K.** Galaxies, nebulae, planets, the Moon and Earth from orbit. Most scenes are dark, so they suit macOS dark mode.`,
    faq: [
      {
        question: "Are there live wallpapers of Earth from space?",
        answer:
          "Yes. This category includes city lights seen from orbit, auroras, a hurricane from above, the Nile at night and an orbital sunrise. Each one plays as a looping video on macOS 15 or later.",
      },
      {
        question: "Can I use a space wallpaper as my Mac screen saver?",
        answer:
          "Yes, on macOS 26 Tahoe or later: the wallpaper you set in MacWall also plays as the screen saver. macOS starts the screen saver after the idle time you choose in System Settings > Wallpaper > Screen Saver.",
      },
    ],
    collectionSlugs: ["galaxy", "black-hole", "moon"],
  },
  Heroes: {
    name: "Heroes",
    slug: "heroes",
    displayLabel: "Heroes",
    oneItem: "a superhero wallpaper",
    items: "superhero loops",
    title: "Superhero Live Wallpapers for Mac",
    headline: "Superhero live wallpapers for Mac",
    description:
      "Superhero live wallpapers for Mac: Spider-Man, Miles Morales, Batman, Iron Man and other Marvel and DC loops, most labeled 4K. Set them with MacWall.",
    keywords: [
      "superhero live wallpaper mac",
      "superhero wallpaper mac",
      "spider-man live wallpaper mac",
      "marvel live wallpaper mac",
    ],
    intro: `**Superhero live wallpapers for Mac, most labeled 4K.** Spider-Man, Miles Morales, Batman, Iron Man and more Marvel and DC, ready to set in MacWall.`,
    faq: [
      {
        question: "Are these official Marvel or DC wallpapers?",
        answer:
          "No. MacWall isn't affiliated with Marvel, DC or their studios, and the characters belong to their owners. The loops are for personal use in the MacWall app.",
      },
      {
        question: "Can I use a different superhero on the Lock Screen?",
        answer:
          "Yes, on macOS 26 Tahoe or later: set your desktop wallpaper first, then open another one and choose Lock Screen Only from the menu next to Set Wallpaper. On Intel Macs, Lock Screen video needs System Wallpaper playback.",
      },
    ],
    collectionSlugs: ["spider-man", "miles-morales", "batman", "marvel"],
  },
  Dark: {
    name: "Dark",
    slug: "dark",
    displayLabel: "Dark",
    oneItem: "a dark wallpaper",
    items: "dark loops",
    title: "Dark and Neon Live Wallpapers for Mac",
    headline: "Dark live wallpapers for Mac",
    description:
      "Dark live wallpapers for Mac: night cities, falling code, blood moons and gothic scenes as video loops, labeled up to 4K, that suit macOS dark mode.",
    keywords: [
      "dark live wallpaper mac",
      "dark wallpaper mac",
      "neon live wallpaper mac",
      "cyberpunk live wallpaper mac",
    ],
    intro: `**Dark live wallpapers for Mac, labeled up to 4K.** Night skylines, neon streets, falling code and gothic scenes that suit macOS dark mode. For one theme, see the [black](/wallpapers/collections/black), [moon](/wallpapers/collections/moon) and [hacker](/wallpapers/collections/hacker) collections.`,
    faq: [
      {
        question: "Do dark live wallpapers change with dark mode?",
        answer:
          "No. A MacWall wallpaper plays the same loop whichever appearance you choose, unlike Apple's dynamic wallpapers, which can switch between light and dark versions. Pick a dark loop to match dark mode.",
      },
      {
        question: "Can I keep a dark wallpaper for the Lock Screen only?",
        answer:
          "Yes, on macOS 26 Tahoe or later: set your desktop wallpaper first, then open the dark one and choose Lock Screen Only from the menu next to Set Wallpaper. The desktop keeps its own wallpaper.",
      },
    ],
    collectionSlugs: [
      "city",
      "cyberpunk",
      "neon",
      "hacker",
      "red",
      "black",
      "moon",
    ],
  },
  Abstract: {
    name: "Abstract",
    slug: "abstract",
    displayLabel: "Abstract",
    oneItem: "an abstract wallpaper",
    items: "abstract loops",
    title: "Abstract Live Wallpapers for Mac in 4K",
    headline: "Abstract live wallpapers for Mac",
    description:
      "Abstract live wallpapers for Mac: liquid, silk, marble, gradients and wave forms as video loops, most labeled 4K. Preview each one, then set it with MacWall.",
    keywords: [
      "abstract live wallpaper mac",
      "abstract wallpaper mac",
      "minimal live wallpaper mac",
      "liquid live wallpaper mac",
    ],
    intro: `**Abstract live wallpapers for Mac, most labeled 4K.** Liquid, silk, marble, gradients and layered paper waves, plus contour lines, dot fields and falling code.`,
    faq: [
      {
        question: "Can I make my own abstract live wallpaper?",
        answer:
          "Yes. Export your animation as an MP4, MOV or M4V file and import it in MacWall during the trial or with Pro. H.264 or HEVC video plays best. MacWall converts ProRes, AV1 or VP9 files your Mac can't play directly when you set them.",
      },
      {
        question: "Do abstract wallpapers work across two displays?",
        answer:
          "Yes. Set one loop on every display, or open the menu next to Set Wallpaper and give each display its own. Displays showing the same loop stay in sync.",
      },
    ],
    collectionSlugs: ["purple", "blue", "pink"],
  },
  Others: {
    name: "Others",
    slug: "others",
    displayLabel: "More",
    oneItem: "a wallpaper",
    items: "loops in this category",
    title: "More Live Wallpapers for Mac: Lofi, Cats and Code",
    headline: "More live wallpapers for Mac",
    description:
      "More live wallpapers for Mac: cozy lofi rooms, cats in the rain, scrolling code, sports and fantasy loops, most labeled 4K, outside the main categories.",
    keywords: [
      "lofi live wallpaper mac",
      "cat live wallpaper mac",
      "aesthetic live wallpaper mac",
      "coding live wallpaper mac",
    ],
    intro: `**More live wallpapers for Mac, most labeled 4K.** Cozy lofi rooms, cats, code screens, sports and dark fantasy, everything outside the eight themes.`,
    faq: [
      {
        question: "Why is this category called Others in the app?",
        answer:
          "MacWall's app sorts its catalog into nine categories, and Others holds the wallpapers outside the eight themes. The web gallery labels it More; the wallpapers are the same.",
      },
      {
        question: "Is there a lofi live wallpaper for Mac?",
        answer:
          "Yes. The Lofi collection gathers MacWall's cozy rooms, rainy windows and city nights. On macOS 26 Tahoe or later the one you set also plays on the Lock Screen and as the screen saver.",
      },
    ],
    collectionSlugs: ["lofi", "cat", "dark-fantasy"],
  },
} satisfies Record<string, CategorySeo>

export type CategorySeoName = keyof typeof categorySeo

/** All nine, in the catalog's order (`macwall.categories`). */
export const categorySeoEntries: readonly CategorySeo[] = macwall.categories
  .map((name) => categorySeoFor(name))
  .filter((entry): entry is CategorySeo => Boolean(entry))

export function categorySeoFor(name: string): CategorySeo | undefined {
  return (categorySeo as Record<string, CategorySeo>)[name]
}

/** Web label for a catalog category: "More" for "Others". */
export function categoryDisplayLabel(name: string): string {
  return categorySeoFor(name)?.displayLabel ?? name
}

/** The hub's collections, resolved; a slug that no longer exists is skipped. */
export function categoryCollections(name: string): WallpaperCollection[] {
  return (categorySeoFor(name)?.collectionSlugs ?? []).flatMap((slug) => {
    const entry = getWallpaperCollection(slug)
    return entry ? [entry] : []
  })
}

/**
 * The hub's opening paragraph. With the live total it adds how many loops
 * the page lists; the catalog-wide figure is always `liveCountLabel`.
 */
export function categoryHubIntro(name: string, total?: number): string {
  const entry = categorySeoFor(name)
  // Short and keyword-first (owner, 2026-12-09); `total` is no longer
  // spelled out here, the grid shows the wallpapers themselves.
  void total
  return (
    entry?.intro ??
    `**${name} live wallpapers for Mac, most labeled 4K.** Looping video from MacWall's catalog of ${CATALOG} live wallpaper entries.`
  )
}

/**
 * Body sections after the intro: how to set a wallpaper, and the hub's
 * collections. Rendered below the grid; the intro is not repeated here.
 */
export function categoryHubSections(name: string): ContentBlock[] {
  const entry = categorySeoFor(name)
  const oneItem = entry?.oneItem ?? `a ${name.toLowerCase()} wallpaper`
  const collections = categoryCollections(name)
  const blocks: ContentBlock[] = [
    { type: "h2", text: "How to set one on your Mac" },
    {
      type: "ol",
      items: [
        "[Download MacWall](/download) for macOS 15 or later and start the free 3-day trial; it asks for an email address, never a card.",
        `Open ${oneItem} on this page and click **Set on Mac**, or find it under ${name} in the app.`,
        "Click **Set Wallpaper**. To give another display its own loop, open the menu next to Set Wallpaper and choose the display.",
        "On macOS 26 Tahoe or later, the same loop also plays on the Lock Screen and as the screen saver. The [Lock Screen guide](/docs/live-lock-screen-and-screen-saver) covers the options.",
      ],
    },
  ]
  if (collections.length > 0) {
    blocks.push({
      type: "p",
      text: `Collections in this category: ${listPhrase(
        collections.map(
          (collection) =>
            `[${collection.name}](${wallpaperCollectionPath(collection.slug)})`
        )
      )}. Comparing apps first? See [live wallpaper apps for Mac, compared](/compare#live-wallpaper-apps).`,
    })
  }
  return blocks
}

export type GalleryIndexSeo = {
  title: string
  headline: string
  description: string
  keywords: string[]
  intro: string
  faq: ContentFaq[]
}

/** /wallpapers: the browse page for the whole gallery, aimed at "mac wallpapers". */
export const galleryIndexSeo: GalleryIndexSeo = {
  title: `Mac Wallpapers: Live Catalog, ${CATALOG} Entries`,
  headline: "Live wallpapers for Mac, most labeled 4K",
  description:
    "Browse Mac wallpapers that move: anime, cars, nature, space and more, most labeled 4K. Preview each video loop here, then set it on your Mac with MacWall.",
  keywords: [
    "mac wallpapers",
    "live wallpapers for mac",
    "wallpaper for mac",
    "live wallpapers mac",
  ],
  // Short and keyword-first (owner, 2026-12-09): the long how-it-works
  // paragraph moved out; the FAQ below still answers it.
  intro: `**Catalog of ${CATALOG} live wallpaper entries for Mac and MacBook, most labeled 4K.** Anime, nature, cars, gaming, space and more, ready to set in MacWall.`,
  faq: [
    {
      question: "Are these live wallpapers free?",
      answer: `Previewing them here is free. Setting them on your Mac needs MacWall, which starts with a free 3-day trial of the full catalog and then needs a one-time Pro license. The pricing page shows today's price.`,
    },
    {
      question: "Can I download these wallpapers as video files?",
      answer:
        "No. The wallpapers play inside the MacWall app and are for personal use there; they can't be redistributed. You can import your own MP4, MOV or M4V clips during the trial or with Pro.",
    },
    {
      question: "Can I get a still wallpaper instead?",
      answer:
        "Not from this catalog, which is made for motion. To make a still one, use the free wallpaper resizer in the Tools section of this site: it crops your own photo to your Mac's exact screen size.",
    },
    {
      question: "Do they work on Intel Macs?",
      answer:
        "Yes. MacWall runs on Apple silicon and Intel Macs with macOS 15 Sequoia or later. The live Lock Screen and screen saver need macOS 26 Tahoe or later, and on Intel Macs they need System Wallpaper playback.",
    },
  ],
}
