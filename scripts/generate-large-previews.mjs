#!/usr/bin/env node
/**
 * Small web previews for wallpapers Cloudflare can't shrink.
 *
 * Media Transformations refuse a source over 100 MiB (error 9402), so those
 * wallpapers had no moving preview. This cuts one per file: 12 seconds at
 * 1280 px, silent, the end dissolved into the start so it loops, into
 * public/previews/<video file name>.mp4, and lists them in
 * lib/public-catalog/large-previews.json, which the site reads
 * (catalogPreviewVideoUrlFromKey). ffmpeg reads only the first seconds of
 * each file, not all of it.
 *
 *   node scripts/generate-large-previews.mjs --top=48   most-liked 48 only
 *   node scripts/generate-large-previews.mjs            the whole catalog
 *
 * Existing previews are kept. Needs ffmpeg and a running site (SITE_URL,
 * default http://localhost:3001) for the catalog list.
 */
import { execFileSync } from "node:child_process"
import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const LIMIT_BYTES = 100 * 1024 * 1024
const SECONDS = 12
const FADE = 0.5
const CDN = "https://cdn.macwall.app"
const site = process.env.SITE_URL ?? "http://localhost:3001"
const top = Number(
  process.argv.find((arg) => arg.startsWith("--top="))?.slice(6) ?? Infinity
)

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const outDir = join(root, "public/previews")
const manifest = join(root, "lib/public-catalog/large-previews.json")
mkdirSync(outDir, { recursive: true })

async function catalog() {
  const all = []
  for (let page = 1; all.length < top; page += 1) {
    const response = await fetch(
      `${site}/api/wallpapers?sort=popular&limit=48&page=${page}`
    )
    if (!response.ok) throw new Error(`Catalog: HTTP ${response.status}`)
    const data = await response.json()
    all.push(...data.wallpapers)
    if (!data.hasMore) break
  }
  return all.slice(0, top)
}

/** `videos/a.mp4` → `a`. Only plain names: the stem becomes a file name. */
function stem(videoKey) {
  return videoKey.match(/^videos\/([\w-]+)\.\w+$/)?.[1] ?? null
}

function encode(wallpaper, out) {
  const scale = "scale=1280:-2:flags=lanczos,fps=30,format=yuv420p"
  const loops = wallpaper.durationSeconds <= SECONDS + FADE
  const filter = loops
    ? `[0:v]${scale}[v]`
    : `[0:v]${scale},split[a][b];` +
      `[a]trim=${FADE}:${SECONDS + FADE},setpts=PTS-STARTPTS[body];` +
      `[b]trim=0:${FADE},setpts=PTS-STARTPTS[head];` +
      `[body][head]xfade=duration=${FADE}:offset=${SECONDS - FADE}[v]`
  const input = `${CDN}/${wallpaper.videoKey}`
  execFileSync(
    "ffmpeg",
    // prettier-ignore
    ["-v", "error", "-y", "-t", String(SECONDS + FADE), "-i", input,
      "-filter_complex", filter, "-map", "[v]", "-an",
      "-c:v", "libx264", "-preset", "slow", "-crf", "27",
      "-maxrate", "2500k", "-bufsize", "5000k", "-movflags", "+faststart", out],
    { stdio: "inherit" }
  )
}

const big = (await catalog()).filter((w) => w.fileSizeBytes > LIMIT_BYTES)
for (const wallpaper of big) {
  const name = stem(wallpaper.videoKey)
  if (!name) {
    console.warn(`Skipped ${wallpaper.videoKey}: unexpected file name`)
    continue
  }
  const out = join(outDir, `${name}.mp4`)
  if (existsSync(out)) continue
  console.log(wallpaper.name)
  encode(wallpaper, out)
}

const made = readdirSync(outDir)
  .filter((file) => file.endsWith(".mp4"))
  .map((file) => file.slice(0, -4))
  .sort()
writeFileSync(manifest, `${JSON.stringify(made, null, 2)}\n`)
console.log(`${made.length} previews listed, ${big.length} files over 100 MiB`)
