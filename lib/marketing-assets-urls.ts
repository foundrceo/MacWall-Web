/**
 * Marketing site assets on Cloudflare R2 (`assets/` prefix on the catalog CDN).
 */

import { getR2PublicBaseUrl } from "@/lib/env/catalog-storage"

/** R2 key prefix inside `wallpaper-catalog` (public via cdn.macwall.app/assets/...). */
export const MARKETING_ASSETS_R2_PREFIX = "assets" as const

export const MARKETING_HERO_VIDEO_POSTER_PATH =
  "/hero/hero-video-poster.avif" as const
export const MARKETING_HERO_VIDEO_POSTER_SMALL_PATH =
  "/hero/hero-video-poster-640.avif" as const

function encodeObjectPath(path: string): string {
  return path
    .split("/")
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment))
    .join("/")
}

/** Public URL for a marketing asset object key (e.g. `Video.mov`). */
export function marketingAssetPublicUrl(objectKey: string): string {
  const path = encodeObjectPath(`${MARKETING_ASSETS_R2_PREFIX}/${objectKey}`)
  return `${getR2PublicBaseUrl()}/${path}`
}

/**
 * Marketing videos stream from R2 (no egress fee) rather than `/public`.
 * Objects carry `max-age=31536000, immutable`, so upload a re-encode under a
 * new name instead of overwriting. Small posters stay in `/public`.
 */
export const MARKETING_HERO_VIDEO_MP4_PATH =
  marketingAssetPublicUrl("hero/hero-video.mp4")
export const MARKETING_HERO_VIDEO_MP4_720_PATH = marketingAssetPublicUrl(
  "hero/hero-video-720.mp4"
)
export const MARKETING_HERO_VIDEO_MP4_MOBILE_PATH = marketingAssetPublicUrl(
  "hero/hero-video-mobile.mp4"
)

/** The December captures are 1920×1080. `-v2` is the same recording at a third
 * of the size (H.264, CRF 23); phones get a 768px cut. Posters come from the
 * same recordings. */
function recording(name: string, label: string) {
  return {
    src: marketingAssetPublicUrl(`${name}-v2.mp4`),
    srcPhone: `/media/home/${name}-small.mp4`,
    poster: `/media/home/${name}.avif`,
    label,
  }
}

export const productFilms = {
  hero: {
    src: MARKETING_HERO_VIDEO_MP4_PATH,
    srcPhone: MARKETING_HERO_VIDEO_MP4_MOBILE_PATH,
    poster: MARKETING_HERO_VIDEO_POSTER_PATH,
    posterPhone: MARKETING_HERO_VIDEO_POSTER_SMALL_PATH,
    label: "MacWall on a Mac: a lime-green BMW on the desktop, browsing the wallpaper collection and setting a rocket launch as the live wallpaper.",
  },
  collection: recording(
    "WallpaperCollection",
    "Scrolling through the wallpaper collection in MacWall on a Mac desktop"
  ),
  blossoms: recording(
    "HomeScreen2",
    "A silver sports car beneath cherry blossoms on a rain-soaked street"
  ),
  hills: recording(
    "HomeScreen3",
    "Clouds moving over a sunlit green hillside on the Mac desktop"
  ),
  sunset: recording(
    "HomeScreen4",
    "A car passing wind turbines at sunset on the Mac desktop"
  ),
  halo: recording(
    "HomeScreen5",
    "A blue-haired figure with a glowing halo on a dark Mac desktop"
  ),
  lock: recording(
    "LockScreen1",
    "Snow drifting through a misty forest behind the Mac Lock Screen clock"
  ),
  ink: recording(
    "LockScreen2",
    "Black-and-white portraits changing behind the Mac Lock Screen clock"
  ),
  music: recording(
    "MusicSync",
    "A spinning record beside the album cover and lyrics appearing word by word on the desktop"
  ),
  // A cut of hero/bend-demo.mp4 with the browser sidebar and tabs obscured.
  bend: {
    src: "/media/home/bend-camera.mp4",
    poster: "/media/home/bend-camera-poster.avif",
    label: "A MacBook screen frosting and dimming as the lid closes, then clearing as it opens",
  },
} as const
