/**
 * "Take a closer look." content. Every item describes a feature that has
 * shipped. Keep each body short: on wide screens it opens inside the pill.
 *
 * Media (public/media/home): real captures of the app, 4:3, stills served as
 * AVIF, each window over the page's one house wallpaper. The viewer is 4:3
 * on every width, so a shot is never cropped by the box; a close-up is the
 * capture itself zoomed (`focus`), never a second file.
 */

export type CloserLookMedia = {
  /** The brief the shot was made from (what belongs here). */
  brief: string
  /** What the shot shows, for assistive tech. */
  alt: string
  /** A still. */
  src?: string
  /** A film that plays once when its pill opens. */
  video?: string
  /** The film's first and last frames. */
  poster?: string
  endFrame?: string
  /** A close-up of the shot from 768px up: `at` is the point that stays
   *  put (CSS transform-origin), `zoom` the scale. */
  focus?: CloserLookFocus
  /** The close-up on phones, where the viewer is 4:5: `at` also picks the
   *  part of the 4:3 shot the box shows (object-position). */
  phoneFocus?: CloserLookFocus
  /** Draw the menu bar strip the popover hangs from: the MacWall icon's
   *  centre, as a share of the shot's width. */
  menuBarIconAt?: number
}

export type CloserLookFocus = { at: string; zoom: number }

export type CloserLookItem = {
  id: string
  /** Pill label. */
  label: string
  /** One or two sentences, shown when the pill is open. */
  body: string
  media: CloserLookMedia
}

const m = (name: string) => `/media/home/${name}`

/** What the viewer shows while every pill is closed. */
export const CLOSER_LOOK_OVERVIEW: { media: CloserLookMedia; hint: string } = {
  media: {
    brief: "The whole MacWall window over the live desktop, on Explore",
    alt: "The MacWall window over a live wallpaper of clouds above a green hill, on the Explore tab: “Aerial Ocean Waves” featured with Preview, then All Wallpapers with its filters and categories",
    src: m("closer-look-explore-grid.avif"),
    phoneFocus: { at: "3% 60%", zoom: 1.1 },
  },
  hint: "Choose a feature to see it up close.",
}

/** The viewer's shape: every shot is exported at it. */
export const CLOSER_LOOK_MEDIA_SIZE = "2000×1500, subject centred"

export const CLOSER_LOOK_ITEMS: readonly CloserLookItem[] = [
  {
    id: "set-wallpaper",
    label: "Set Wallpaper",
    body: "One click downloads it and sets it. The button counts the download up, then reads In Use, and your desktop is already playing it.",
    media: {
      brief:
        "App close-up: a wallpaper page with the Set Wallpaper button mid-download, its progress filling the button, the 4K preview playing above it",
      alt: "The “Aerial Ocean Waves” page in MacWall: Set Wallpaper is clicked, the button counts the download up, turns to In Use, and the desktop behind the window changes to the ocean",
      video: m("closer-look-set-wallpaper-flush.mp4"),
      poster: m("closer-look-set-wallpaper-flush-poster.avif"),
      endFrame: m("closer-look-set-wallpaper-flush-end.avif"),
      phoneFocus: { at: "0% 100%", zoom: 1.3 },
    },
  },
  {
    id: "explore",
    label: "Explore & filters",
    body: "Pick a category, then narrow it to 4K, ultrawide or with sound. Sort by Newest, Most Loved, Name or Largest.",
    media: {
      brief: "Explore up close: the filters and the category line",
      alt: "MacWall’s Explore tab up close: 4K, Sound, Ultrawide and Fits My Displays beside the Newest menu, the categories from Anime to Others, and the first wallpapers below",
      src: m("closer-look-explore-grid.avif"),
      focus: { at: "50% 100%", zoom: 1.1 },
      phoneFocus: { at: "4% 88%", zoom: 1.45 },
    },
  },
  {
    id: "search",
    label: "Search ⌘K",
    body: "Press ⌘K to search live wallpapers, Stills and your library at once. ⌘↩ sets the highlighted result.",
    media: {
      brief:
        "The ⌘K search panel open over the app: “ocean” typed, suggestions and a list of matching wallpapers with their categories, one result highlighted",
      alt: "MacWall’s search opens over the Library, “ocean” is typed and 19 wallpapers appear; the arrow keys move to Ocean Wave, and setting it turns the desktop into a breaking wave",
      video: m("closer-look-search-clean.mp4"),
      poster: m("closer-look-search-clean-poster.avif"),
      endFrame: m("closer-look-search-clean-end.avif"),
      phoneFocus: { at: "36% 0%", zoom: 1 },
    },
  },
  {
    id: "library",
    label: "Library",
    body: "Everything you keep, under Favorites, Downloaded, In Use and My Uploads. Remove a download to free space and keep the wallpaper.",
    media: {
      brief:
        "Library tab: the All, Favorites, Downloaded, In Use and My Uploads filters across the top, Favorites selected, a grid of hearted wallpapers",
      alt: "MacWall’s Library: All, Favorites, Downloaded, In Use and My Uploads above wallpapers such as Seaside Cottage Garden, Aurora Over the Lake, Sunset at Mount Fuji and Mountain Lake Sunrise",
      src: m("closer-look-library.avif"),
      phoneFocus: { at: "2% 24%", zoom: 1.35 },
    },
  },
  {
    id: "menu-bar",
    label: "Menu bar",
    body: "The wallpaper, the song playing and its words, one click away. Below them, quick switches you choose yourself. ⌃⌥⌘P plays or pauses the wallpaper from any app.",
    media: {
      brief:
        "Menu bar popover open over a live desktop: the current wallpaper’s name with play/pause, skip, sound and speed controls",
      alt: "MacWall’s popover under the menu bar, over the live wallpaper “Stormy Horizon Vista”: like, previous, pause and next, recent wallpapers, the playing song with the line being sung and Show on desktop, and six quick switches",
      src: m("closer-look-menu-bar.avif"),
      menuBarIconAt: 0.673,
      phoneFocus: { at: "100% 0%", zoom: 1 },
    },
  },
  {
    id: "fit-speed",
    label: "Screen fit & speed",
    body: "Fill the screen edge to edge, or fit the whole picture in. Play any wallpaper from 0.5× to 2×.",
    media: {
      brief:
        "Settings › Wallpaper beside a playing wallpaper: Screen fit set to Fill, with Fit beside it",
      alt: "MacWall’s Settings › Wallpaper over the live desktop: Screen fit set to Fill, with Fit beside it, and Change wallpaper automatically below",
      src: m("closer-look-fit-speed.avif"),
      phoneFocus: { at: "79% 45%", zoom: 1 },
    },
  },
]
