import Link from "next/link"

import { Container, Section } from "@/components/product/layout"
import {
  promotableCollections,
  wallpaperCollectionPath,
} from "@/lib/seo/wallpaper-collections"

const themes = new Set([
  "rain",
  "city",
  "lofi",
  "ocean",
  "forest",
  "snow",
  "sunset",
  "galaxy",
  "moon",
  "mountain",
])
const collections = promotableCollections().filter(({ slug }) =>
  themes.has(slug)
)

const guides = [
  ["macbook-wallpaper-size", "Find your MacBook wallpaper size"],
  ["how-to-set-live-wallpaper-mac", "Set a live wallpaper on Mac"],
  ["schedule-wallpaper-mac", "Change wallpaper by time of day"],
  ["macbook-notch-external-monitor", "Use Notch Hub on a second screen"],
  ["spotify-apple-music-lyrics-mac", "Show Spotify or Apple Music lyrics"],
  ["create-lrc-file-mac", "Create a timed LRC file"],
  ["music-visualizer-mac", "Set up a music visualizer"],
  ["mac-lock-screen-music-player", "Control music on the Lock Screen"],
  ["how-to-use-video-as-wallpaper-mac", "Use your own video as wallpaper"],
] as const

export function Explore() {
  return (
    <Section tone="alt" space="tight">
      <Container
        width="page"
        className="grid gap-10 font-system md:grid-cols-2 md:gap-20"
      >
        <nav aria-labelledby="explore-collections">
          <h2
            id="explore-collections"
            className="mb-5 text-2xl font-semibold tracking-tight"
          >
            Wallpaper collections
          </h2>
          <ul className="flex flex-wrap gap-2">
            {collections.map(({ slug, name }) => (
              <li key={slug}>
                <Link
                  href={wallpaperCollectionPath(slug)}
                  prefetch={false}
                  className="inline-block rounded-full bg-paper px-4 py-2 text-[15px] font-medium hover:underline"
                >
                  {name}
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href="/wallpapers/collections"
            prefetch={false}
            className="mt-5 inline-block text-action hover:underline"
          >
            All collections ›
          </Link>
        </nav>
        <nav aria-labelledby="explore-guides">
          <h2
            id="explore-guides"
            className="mb-4 text-2xl font-semibold tracking-tight"
          >
            MacWall guides
          </h2>
          <ul className="text-[16px]">
            {guides.map(([slug, label]) => (
              <li key={slug}>
                <Link
                  href={`/blog/${slug}`}
                  prefetch={false}
                  className="block py-1.5 hover:underline"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href="/blog"
            prefetch={false}
            className="mt-4 inline-block text-action hover:underline"
          >
            All articles ›
          </Link>
        </nav>
      </Container>
    </Section>
  )
}
