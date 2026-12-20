import {
  catalogPreviewVideoUrlFromKey,
  catalogPublicThumbUrlFromKey,
} from "@/lib/macwall-catalog-urls"
import { macwallPlaybackModes } from "@/lib/macwall-site"

export type CloserLookItem = {
  id: string
  label: string
  body: string
  media: { alt: string } & (
    | { src: string }
    | { video: string; poster: string; videoPhone?: string; endFrame?: string }
  )
}

const m = (name: string) => `/media/home/${name}`
const lockWallpaper = "dadd37d5-8293-40d6-b89c-9f1c46ddcf73"

export const CLOSER_LOOK_ITEMS: readonly CloserLookItem[] = [
  {
    id: "lock-screen",
    label: "Lock Screen",
    body: `On ${macwallPlaybackModes.systemWallpaper.minimumMacOS} or later, your wallpaper keeps playing as your screen saver and on the Lock Screen. Shuffle it with every lock.`,
    media: {
      alt: "Sabrina Carpenter Blonde Portrait, a live wallpaper from the MacWall catalog",
      video: catalogPreviewVideoUrlFromKey(`videos/${lockWallpaper}.mp4`),
      videoPhone: catalogPreviewVideoUrlFromKey(`videos/${lockWallpaper}.mp4`, 854),
      poster: catalogPublicThumbUrlFromKey(`thumbs/${lockWallpaper}.jpg`),
    },
  },
  {
    id: "set-wallpaper",
    label: "Set Wallpaper",
    body: "One click downloads the wallpaper and sets it on your Mac. When the button reads In Use, it’s already playing.",
    media: {
      alt: "The “Aerial Ocean Waves” page in MacWall: Set Wallpaper is clicked, the button counts the download up, turns to In Use, and the desktop behind the window changes to the ocean",
      video: m("closer-look-set-wallpaper-flush.mp4"),
      poster: m("closer-look-set-wallpaper-flush-poster.avif"),
      endFrame: m("closer-look-set-wallpaper-flush-end.avif"),
    },
  },
  {
    id: "explore",
    label: "Explore & filters",
    body: "Pick a category, then narrow it to 4K, ultrawide or with sound. Sort by Newest, Most Loved, Name or Largest.",
    media: {
      alt: "MacWall’s Explore tab up close: 4K, Sound, Ultrawide and Fits My Displays beside the Newest menu, the categories from Anime to Others, and the first wallpapers below",
      src: m("closer-look-explore-grid.avif"),
    },
  },
  {
    id: "search",
    label: "Search ⌘K",
    body: "Press ⌘K to search live wallpapers, Stills and your library at once. ⌘↩ sets the highlighted result.",
    media: {
      alt: "MacWall’s search opens over the Library, “ocean” is typed and 19 wallpapers appear; the arrow keys move to Ocean Wave, and setting it turns the desktop into a breaking wave",
      video: m("closer-look-search-clean.mp4"),
      poster: m("closer-look-search-clean-poster.avif"),
      endFrame: m("closer-look-search-clean-end.avif"),
    },
  },
  {
    id: "library",
    label: "Library",
    body: "Find your favorites, downloads and uploads in one place. Free up space without losing a saved wallpaper.",
    media: {
      alt: "MacWall’s Library: All, Favorites, Downloaded, In Use and My Uploads above wallpapers such as Seaside Cottage Garden, Aurora Over the Lake, Sunset at Mount Fuji and Mountain Lake Sunrise",
      src: m("closer-look-library.avif"),
    },
  },
  {
    id: "menu-bar",
    label: "Menu bar",
    body: "Switch wallpapers, pause playback or check the lyrics to the song playing, without leaving your current app.",
    media: {
      alt: "MacWall’s menu bar popover, over the live wallpaper “Stormy Horizon Vista”: like, previous, pause and next, recent wallpapers, the playing song with the line being sung and Show on desktop, and six quick switches",
      src: m("closer-look-menu-bar.avif"),
    },
  },
  {
    id: "fit-speed",
    label: "Screen fit & speed",
    body: "Fill the screen edge to edge, or fit the whole picture in. Play any wallpaper from 0.5× to 2×.",
    media: {
      alt: "MacWall’s Settings › Wallpaper over the live desktop: Screen fit set to Fill, with Fit beside it, and Change wallpaper automatically below",
      src: m("closer-look-fit-speed.avif"),
    },
  },
]
