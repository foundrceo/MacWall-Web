#!/usr/bin/env node
/**
 * The checked-in 1200×800 JPEGs are the blog's editorial covers. Derive
 * responsive, social and schema variants locally. A normal build never
 * replaces the artwork. Import new originals with
 * npm run blog-thumbs:generate -- --from=/path/to/originals [--force]
 * Each source is named after its post slug. Use --force to replace covers.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import sharp from "sharp"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const outDir = join(root, "public/blog/thumbs")
const articles = join(root, "lib/blog/articles")
const input = process.argv.find((arg) => arg.startsWith("--from="))?.slice(7)
const force = process.argv.includes("--force")
mkdirSync(outDir, { recursive: true })

const variants = [
  ["", 1200, 800, true],
  ["-640", 640, 427, true],
  ["-list", 480, 480, true],
  ["-og", 1200, 630, false],
  ["-16x9", 1424, 801, false],
  ["-4x3", 1200, 900, false],
  ["-1x1", 1200, 1200, false],
]

const slugs = new Set()
if (input) {
  for (const file of readdirSync(input)) {
    if (/^[a-z0-9-]+\.png$/.test(file)) slugs.add(file.slice(0, -4))
  }
} else {
  for (const file of readdirSync(articles)) {
    if (!file.endsWith(".ts")) continue
    const source = readFileSync(join(articles, file), "utf8")
    for (const match of source.matchAll(/\bslug:\s*"([a-z0-9-]+)"/g))
      slugs.add(match[1])
  }
}
if (!slugs.size) throw new Error("No article covers found")

async function encode(slug) {
  const stem = join(outDir, slug)
  const master = stem + ".jpg"
  const importNew = input && (force || !existsSync(master))
  const src = importNew ? resolve(input, slug + ".png") : master
  if (!existsSync(src)) throw new Error("Missing blog cover " + src)
  let written = 0
  for (const [suffix, width, height, avif] of variants) {
    const transform = () =>
      sharp(src)
        .resize(width, height, { fit: "cover", position: "centre" })
        .flatten({ background: "#fff" })
    const jpegPath = stem + suffix + ".jpg"
    if (src !== jpegPath && (force || importNew || !existsSync(jpegPath))) {
      await transform()
        .jpeg({ quality: suffix ? 83 : 90, mozjpeg: true })
        .toFile(jpegPath)
      written++
    }
    const avifPath = stem + suffix + ".avif"
    if (avif && (force || importNew || !existsSync(avifPath))) {
      await transform().avif({ quality: 57, effort: 4 }).toFile(avifPath)
      written++
    }
  }
  return written
}

let total = 0
const queue = [...slugs].sort()
async function processQueue() {
  while (queue.length) {
    const slug = queue.shift()
    const count = await encode(slug)
    total += count
    if (count) console.log(slug, count)
  }
}
await Promise.all([processQueue(), processQueue()])
console.log(slugs.size + " covers checked, " + total + " files written")
