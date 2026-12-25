import assert from "node:assert/strict"
import fs from "node:fs"
import test from "node:test"
import sharp from "sharp"

import { mountClient } from "./mount-client.mjs"

const frames = "components/product/macbook-pro.tsx"

/** The frame image's srcset as [{ file, width }]. */
function candidates(name, props) {
  const img = mountClient(frames, name, { props }).find((node) => node.type === "img")
  return img.props.srcSet.split(", ").map((entry) => {
    const [url, width] = entry.split(" ")
    return { file: `public${url}`, width: parseInt(width, 10) }
  })
}
/** What a browser loads for a frame this many device pixels wide. */
const pick = (list, pixels) => list.find(({ width }) => width >= pixels) ?? list.at(-1)

test("every MacBook frame size exists at the width it claims", async () => {
  const all = ["standard", "wide", "4:3"].flatMap((screen) => candidates("MacBookPro", { screen }))
  for (const screen of ["standard", "wide"]) all.push(...candidates("MacBookKeyboard", { screen }))
  for (const { file, width } of all) {
    assert.equal((await sharp(file).metadata()).width, width, file)
  }
})

test("the first picture stays light on Retina Macs and phones", () => {
  for (const screen of ["standard", "wide", "4:3"]) {
    const list = candidates("MacBookPro", { screen, priority: true })
    const mac = pick(list, 980 * 2)
    const phone = pick(list, 440 * 0.96 * 3)
    assert.ok(fs.statSync(mac.file).size < 100_000, mac.file)
    assert.ok(fs.statSync(phone.file).size < 50_000, phone.file)
  }
})

test("a large lazy frame stays sharp where the browser skips sizes=auto", () => {
  for (const screen of ["standard", "wide", "4:3"]) {
    const frame = mountClient(frames, "MacBookPro", { props: { screen } })
    const { sizes, loading } = frame.find((node) => node.type === "img").props
    assert.equal(loading, "lazy")
    assert.match(sizes, /^auto, /)
    // The last entry is the desktop width.
    const drawn = Number(sizes.match(/(\d+)px\)?$/)[1])
    const mac = pick(candidates("MacBookPro", { screen }), drawn * 2)
    assert.ok(mac.width >= 980 * 2, mac.file)
  }
})

test("the three catalog posters are small cuts, and the small films stay in use", async () => {
  const source = fs.readFileSync("app/(product)/_components/home/story-catalog.tsx", "utf8")
  const posters = [...source.matchAll(/poster: "([^"]+)"/g)].map(([, url]) => `public${url}`)
  assert.equal(posters.length, 3)
  for (const file of posters) assert.equal((await sharp(file).metadata()).width, 960, file)
  // With a posterPhone, Film loads the full-size films in small desktop frames.
  assert.doesNotMatch(source, /posterPhone:/)
})
