/**
 * "Take a closer look." content. Every item describes a feature that has
 * shipped (MacWall 4.1.1 or earlier). Keep each body short: on wide screens
 * it opens inside the pill.
 *
 * Media (public/media/home): real captures of the current app, 4:3, served
 * as AVIF; the stills were reshot on 2026-12-13 over the "Mac OS Tahoe"
 * catalog wallpaper (the films are from 2026-12-10). The app's windows are the 4.2 build's
 * (toolbar tabs); nothing in a shot claims a 4.2-only feature in the copy.
 * The viewer is 4:3 on every width, so a shot is never cropped by the box;
 * a close-up is the capture itself zoomed (`focus`), never a second file.
 * Window close-ups are cropped flush to the window (no strip of desktop
 * above the title bar).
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
    brief:
      "The whole MacWall window floating over a live desktop: Explore scrolled through a grid of bright nature wallpapers",
    alt: "The MacWall window floating over a blue desktop: the Explore tab scrolled through nature wallpapers such as Serene Sakura Tree Fantasy House, Winter Snow Street, Evening in Japan and Milky Way Aurora",
    src: m("closer-look-overview.avif"),
    phoneFocus: { at: "8% 32%", zoom: 1.25 },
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
      alt: "The “Aerial Ocean Waves” page in MacWall: Download and Set is clicked, the button counts the download up, turns to In Use, and the desktop behind the window changes to the ocean",
      video: m("closer-look-set-wallpaper-flush.mp4"),
      poster: m("closer-look-set-wallpaper-flush-poster.avif"),
      endFrame: m("closer-look-set-wallpaper-flush-end.avif"),
      phoneFocus: { at: "0% 100%", zoom: 1.3 },
    },
  },
  {
    id: "explore",
    label: "Explore & filters",
    body: "Pick a category, then narrow it to 4K, with sound or Ultrawide. Sort by Newest, Most Loved, Name or Largest.",
    media: {
      brief:
        "Explore tab: a category chip selected and the Filter menu set to 4K and With sound, a grid of matching wallpapers below",
      alt: "MacWall’s Explore tab up close: Nature picked among the category chips, Filter and Newest, and the matching wallpapers with their lengths and likes",
      src: m("closer-look-explore.avif"),
      focus: { at: "14% 36%", zoom: 1.65 },
      phoneFocus: { at: "4% 30%", zoom: 1.7 },
    },
  },
  {
    id: "search",
    label: "Search ⌘K",
    body: "Press ⌘K to search live wallpapers, Stills and your library at once. ⌘↩ sets the highlighted result.",
    media: {
      brief:
        "The ⌘K search panel open over the app: “ocean” typed, suggestions and a list of matching wallpapers with their categories, one result highlighted",
      alt: "MacWall’s ⌘K search opens, “ocean” is typed and the results appear: suggestion chips and 16 wallpapers with their categories; the arrow keys move to the second result",
      video: m("closer-look-search-clean.mp4"),
      poster: m("closer-look-search-clean-poster.avif"),
      endFrame: m("closer-look-search-clean-end.avif"),
      phoneFocus: { at: "0% 0%", zoom: 1 },
    },
  },
  {
    id: "library",
    label: "Library",
    body: "Everything you keep, under Favorites, Downloaded, In Use and My Uploads. Remove a download to free space and keep the wallpaper.",
    media: {
      brief:
        "Library tab: the All, Favorites, Downloaded, In Use and My Uploads filters across the top, Favorites selected, a grid of hearted wallpapers",
      alt: "MacWall’s Library with Favorites selected: All, Favorites, Downloaded, In Use and My Uploads filters above hearted wallpapers",
      src: m("closer-look-library.avif"),
      focus: { at: "9.2% 100%", zoom: 1.157 },
      phoneFocus: { at: "2% 24%", zoom: 1.35 },
    },
  },
  {
    id: "menu-bar",
    label: "Menu bar",
    body: "The current wallpaper, play and pause, skip, sound and speed, one click away. ⌃⌥⌘P plays or pauses the wallpaper from any app.",
    media: {
      brief:
        "Menu bar popover open over a live desktop: the current wallpaper’s name with play/pause, skip, sound and speed controls",
      alt: "MacWall’s menu bar popover hanging from the menu bar over the live Sunset at Mount Fuji desktop: Now Playing with the wallpaper’s name, like, previous, play/pause and next, recent wallpapers, and speed and quick-control buttons",
      src: m("closer-look-menu-bar-crop.avif"),
      menuBarIconAt: 0.715,
      phoneFocus: { at: "86% 0%", zoom: 1 },
    },
  },
  {
    id: "fit-speed",
    label: "Screen fit & speed",
    body: "Fill the screen edge to edge, or fit the whole picture in. Play any wallpaper from 0.5× to 2×.",
    media: {
      brief:
        "Playback settings beside a playing wallpaper: Screen fit set to Fill, with Fit beside it",
      alt: "MacWall Settings › Playback in front of the Library: Screen fit set to Fill, with Fit beside it, and Change wallpaper automatically below",
      src: m("closer-look-fit-speed.avif"),
      phoneFocus: { at: "84% 45%", zoom: 1 },
    },
  },
  {
    id: "from-web",
    label: "Set from the web",
    body: "Found one on macwall.app? Open it in MacWall from its page, and the app goes straight to that wallpaper, ready to download and set.",
    media: {
      brief:
        "Safari on macwall.app with a wallpaper page, the MacWall app in front showing that same wallpaper with Download and Set",
      alt: "A wallpaper page on the MacWall website in Safari, and the MacWall app in front open on the same wallpaper, “Stormy Horizon Vista”, with Download and Set",
      src: m("closer-look-from-web.avif"),
      phoneFocus: { at: "24% 96%", zoom: 1.3 },
    },
  },
]
