/**
 * The cover each collection wears on /wallpapers/collections, picked by eye
 * (2026-12-20): it shows the topic itself, has an edge against a white page,
 * and no two collections share one. The most-liked member alone gave eight
 * pairs of twins and a Porsche on McLaren.
 *
 * Values are catalog wallpaper ids. A pick that leaves the catalog or stops
 * matching its collection is skipped, and `chooseCovers` falls back.
 */
export const COLLECTION_COVER_IDS: Readonly<Record<string, string>> = {
  // Gojo Sunglasses (Jujutsu Kaisen)
  gojo: "gojo-sunglasses-monochrome-jujutsu-kaisen-moewalls-com",
  // Jujutsu Kaisen Mystic Sukuna
  "jujutsu-kaisen": "jujutsu-kaisen-mystic-sukuna",
  // Sukuna Crimson Curse
  sukuna: "sukuna-crimson-curse",
  // Kakashi Hatake Naruto
  naruto: "kakashi-hatake-naruto",
  // Goku Fiery Stare
  goku: "goku-fiery-stare",
  // Monkey D Luffy Straw Hat
  "one-piece": "750f9ef7-0d4d-4e1c-9c09-7fbec4fce4b3",
  // Zenitsu Golden Blade
  "demon-slayer": "ec23e9f7-5c7b-4e2b-ae1a-6eeeac673fb8",
  // Itachi Sharingan Red Moon
  itachi: "itachi-sharingan-red-moon",
  // Sakura Street Anime Girl
  "anime-girl": "89e8bbc7-8a55-4fcf-b37a-dc3f2572df7e",
  // Spider-Man From Below
  "spider-man": "20f62a43-b35b-436c-9a03-49bc22a3c4e3",
  // Avengers Assemble Fan Edit
  marvel: "b2a76966-3756-4c65-8f5e-39eeab686c97",
  // Batman Arkham Knight Raining Midnight
  batman: "6b2deba6-048c-4975-9b99-09d60680614d",
  // Miles Morales Spider-Verse Crouch
  "miles-morales": "eb8d4109-c354-4902-b359-56f46863e1f7",
  // Night Walk Cyberpunk City Pixel
  "pixel-art": "night-walk-cyberpunk-city-pixel-d5b0812a",
  // Nissan GT-R Sunset
  jdm: "nissan-gtr-sunset",
  // BMW M4 Rainy Bamboo Road
  bmw: "85afae04-b409-4f50-bbf7-9968ff3da38d",
  // Porsche Mountain Road
  porsche: "porsche-mountain-road",
  // Ferrari 812 Superfast Tunnel Run
  supercars: "6986bbf8-7741-4db3-9b2b-7f8362fc1b44",
  // Yellow Lamborghini At Night
  lamborghini: "yellow-supercar-at-night",
  // Red Ferrari Neon Lights
  ferrari: "red-ferrari-neon-lights",
  // Sky Blue McLaren Spider
  mclaren: "d411e9b1-30a8-4731-bede-75ba0ca4b7fc",
  // Mercedes-AMG SL Courtyard
  "mercedes-amg": "3228456e-beb3-4059-b7b5-45e3cdbf0360",
  // Crimson Formula Racer
  f1: "wallpaper-1770634944",
  // Rainy Forest Convenience Shop
  rain: "rainy-forest-convenience-shop",
  // Hong Kong Night Skyline
  city: "c809ba1b-9fbf-4ff2-862b-ca058e1f4a0c",
  // Cyberpunk City Skyline
  cyberpunk: "cyberpunk-city-skyline",
  // Sunset Lantern Torii
  japanese: "japanese-torii",
  // Crimson Ronin Silhouette
  samurai: "red-planet-wanderer",
  // Lo-fi Anime Study Desk
  lofi: "b3c6077f-7861-419b-960a-66c9c865c668",
  // Windmill Sunset Drive
  sunset: "wallpaper-windmillsbyvisualdon60fpslivewallpaper",
  // Zen Bamboo Forest Path
  forest: "b8b6c772-df82-4cca-bf5e-bbfd557b17d0",
  // Autumn Forest Sunset
  autumn: "aa80c74b-86c8-4fda-a255-49cd4bd189da",
  // Winter Snow Street
  snow: "winter-snow-street-8b639558",
  // Aerial Ocean Waves
  ocean: "aa843ca9-0715-4fdb-9ad4-39263bd392e7",
  // Milky Way Galaxy
  galaxy: "milky-way-galaxy",
  // Interstellar Black Hole
  "black-hole": "3f095383-fe5a-43c5-91d7-c90577ecfb6e",
  // Moonlit Car Drift
  moon: "man-sitting-on-car-floating-in-the-ocean",
  // Matrix Digital Rain
  hacker: "95858e1e-1ffd-4bf4-a717-4dccc11edd3f",
  // Hogwarts Moonlit Castle
  "dark-fantasy": "c8308488-aeb4-4c1e-b5b9-7b545777c24f",
  // Snowy Peak Rolling Clouds
  mountain: "11fbf8e7-aa14-4ac8-b73e-741045243bab",
  // Sunlit Orange Cat
  cat: "sunlit-orange-cat",
  // Christmas Eve At Home
  christmas: "christmas-eve-at-home",
  // Mountain Cabin Retreat
  aesthetic: "mountain-cabin-retreat",
  // Retro Ocean Sunset
  neon: "retro-ocean-sunset",
  // Large Sakura Tree
  "cherry-blossom": "large-sakura-tree",
  // macOS Tahoe Glass Wave
  purple: "77e53a62-5bdd-4779-af82-ef5f73d293f4",
  // The Batman
  red: "wallpaper-the-batman",
  // Black Liquid Texture
  black: "wallpaper-black-liquid-texture",
  // Moonlit Train Station
  blue: "moonlit-train-station",
  // Pink Porsche GT3 RS
  pink: "wallpaper-pink-porsche-gt3-rs",
  // Gentle Fern Leaves
  green: "gentle-fern-leaves",
  // Goku Sunset Meditation
  orange: "e9c71063-ef75-4a53-93a1-8d845dc86923",
  // Black Cat Moonlit Water
  teal: "black-cat-moonlit-water",
  // Floating Torii At Dawn
  white: "floating-torii-at-dawn",
}

/**
 * One cover per collection, never the same picture twice while there is a
 * choice: the picked one, else the first member nobody else shows. Entries
 * keep their order; each `members` list is most-liked first.
 */
export function chooseCovers<T extends { id: string }>(
  entries: readonly { slug: string; members: readonly T[] }[],
  picks: Readonly<Record<string, string>> = COLLECTION_COVER_IDS
): (T | null)[] {
  const picked = entries.map(
    ({ slug, members }) =>
      members.find((member) => member.id === picks[slug]) ?? null
  )
  const used = new Set(picked.flatMap((cover) => (cover ? [cover.id] : [])))
  return entries.map(({ members }, index) => {
    const cover =
      picked[index] ??
      members.find((member) => !used.has(member.id)) ??
      members[0] ??
      null
    if (cover) used.add(cover.id)
    return cover
  })
}
