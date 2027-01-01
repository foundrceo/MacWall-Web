import assert from "node:assert/strict"
import test from "node:test"
import { fileURLToPath } from "node:url"
import { createJiti } from "jiti"

// jiti, because the palette data is a JSON import.
const root = fileURLToPath(new URL("..", import.meta.url))
const jiti = createJiti(import.meta.url, { alias: { "@": root } })
const { buildWallpaperDetailContent } = await jiti.import(
  `${root}lib/seo/wallpaper-detail-content.ts`
)

const page = (resolution) =>
  buildWallpaperDetailContent({
    id: "harbor",
    name: "Harbor",
    category: "Nature",
    tags: ["rain"],
    resolution,
    durationSeconds: 64,
    fileSizeBytes: 1,
    createdAt: "2026-10-01T00:00:00Z",
  })

// The size is text stored at upload. Nothing checks it against the file, so a
// wallpaper's page reports it as recorded and never as what the video is.
test("a wallpaper page reports its size as recorded, not measured", () => {
  const { metaLine, lead, detail, faq, metaDescription } = page("3840x2160")
  assert.equal(metaLine[0], "Labeled 4K")
  assert.match(
    detail,
    /^Its recorded size is 3840 × 2160 \(16:9\), and it loops/
  )
  assert.match(faq[1].answer, /, recorded at 3840 × 2160, and/)
  for (const text of [
    lead,
    detail,
    metaDescription,
    ...faq.map((f) => f.answer),
  ])
    assert.doesNotMatch(text, /4K|encoded at/, text)
})

test("an unknown size is left out", () => {
  const { metaLine, detail, faq } = page("—")
  assert.deepEqual(metaLine, ["64-second loop"])
  assert.equal(detail, "It loops every 64 seconds.")
  assert.doesNotMatch(faq[1].answer, /recorded/)
})
