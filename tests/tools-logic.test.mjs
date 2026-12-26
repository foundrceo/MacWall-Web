import "./alias-hooks.mjs"

import assert from "node:assert/strict"
import { createHash } from "node:crypto"
import fs from "node:fs"
import test from "node:test"

const geometry = await import("../lib/tools/geometry.ts")
const gifs = await import("../lib/tools/gif.ts")
const media = await import("../lib/tools/media-info.ts")
const collage = await import("../lib/tools/collage.ts")
const { macDisplays } = await import("../lib/seo/mac-displays.ts")

const fixture = (name) =>
  new Uint8Array(fs.readFileSync(new URL(`fixtures/${name}`, import.meta.url)))
const near = (a, b, tolerance = 1e-6) =>
  assert.ok(Math.abs(a - b) <= tolerance, `${a} is not ${b}`)

test("a crop has the frame's shape and stays inside the image", () => {
  const frame = { width: 2560, height: 1664 }
  for (const image of [
    { width: 4000, height: 1000 },
    { width: 1000, height: 4000 },
    { width: 300, height: 200 },
  ]) {
    for (const focus of [
      { x: 0, y: 0 },
      { x: 0.5, y: 0.5 },
      { x: 1, y: 1 },
    ]) {
      const crop = geometry.coverCrop(image, frame, focus)
      near(crop.width / crop.height, frame.width / frame.height)
      assert.ok(crop.x >= -1e-6 && crop.y >= -1e-6)
      assert.ok(crop.x + crop.width <= image.width + 1e-6)
      assert.ok(crop.y + crop.height <= image.height + 1e-6)
    }
  }
})

test("dragging follows the pointer and stops at the image's edge", () => {
  const image = { width: 2000, height: 500 }
  const frame = { width: 1000, height: 500 }
  const start = { x: 0.5, y: 0.5 }
  // Frame shown at half size: 50 px of drag is 100 image px of 1000 spare.
  const moved = geometry.dragFocus(start, -50, 40, image, frame, 500)
  near(moved.x, 0.6)
  assert.equal(moved.y, 0.5)
  assert.equal(geometry.dragFocus(start, 9999, 0, image, frame, 500).x, 0)
})

test("two identical displays split an image exactly in half", () => {
  const studio = { width: 5120, height: 2880, ppi: 218 }
  const [left, right] = geometry.splitCrops(
    { width: 10240, height: 2880 },
    [studio, studio],
    { gapInches: 0, align: "middle", focus: { x: 0.5, y: 0.5 } }
  )
  near(left.x, 0)
  near(left.width, 5120)
  near(right.x, 5120)
  near(right.height, 2880)
})

test("displays of different density show the picture at one physical size", () => {
  const macbook = { width: 3024, height: 1964, ppi: 254 }
  const monitor = { width: 2560, height: 1440, ppi: 109 }
  const crops = geometry.splitCrops(
    { width: 8000, height: 4500 },
    [macbook, monitor],
    { gapInches: 1, align: "bottom", focus: { x: 0.5, y: 0.5 } }
  )
  const perInch = crops.map(
    (crop, i) =>
      crop.width / ([macbook, monitor][i].width / [macbook, monitor][i].ppi)
  )
  near(perInch[0], perInch[1], 1e-6)
  // The gap is image hidden behind the bezels.
  near(crops[1].x - (crops[0].x + crops[0].width), perInch[0], 1e-6)
  // Bottom edges line up.
  near(crops[0].y + crops[0].height, crops[1].y + crops[1].height, 1e-6)
})

const strips = (cutout) =>
  macDisplays
    .filter((d) => d.cutout === cutout)
    .map((d) => [d.id, geometry.notchStripHeight(d)])

test("the notch hider lists the MacBooks with a notch, each with its strip", () => {
  assert.deepEqual(strips("notch"), [
    ["macbook-air-13-m5", 64],
    ["macbook-air-15-m5", 64],
    ["macbook-pro-14-m5", 74],
    ["macbook-pro-16-m5", 74],
  ])
  // It picks its Macs by cutout: the size alone would let the PROLED ones in.
  const source = fs.readFileSync(
    new URL(
      "../app/(product)/tools/_components/notch-hider.client.tsx",
      import.meta.url
    ),
    "utf8"
  )
  assert.match(source, /d\.cutout === "notch"/)
})

test("a collage keeps the top of a Dynamic Island screen clear", () => {
  assert.deepEqual(strips("dynamic-island"), [
    ["macbook-pro-14-proled", 96],
    ["macbook-pro-16-proled", 96],
  ])
  for (const [id, height] of strips(undefined)) assert.equal(height, 0, id)
})

test("the PROLED screens split at their own size beside a monitor", () => {
  const monitor = {
    width: 3840,
    height: 2160,
    ppi: geometry.ppiOf({ width: 3840, height: 2160 }, 27),
  }
  for (const [id, width, height] of [
    ["macbook-pro-14-proled", 3024, 1986],
    ["macbook-pro-16-proled", 3472, 2266],
  ]) {
    const pro = macDisplays.find((d) => d.id === id)
    const pair = [pro, monitor]
    const image = geometry.minimumImage(pair, 0.6, "bottom")
    const [left, right] = geometry.splitCrops(image, pair, {
      gapInches: 0.6,
      align: "bottom",
      focus: { x: 0.5, y: 0.5 },
    })
    // The smallest image gives the MacBook its native pixels, one for one.
    near(left.width, width, 1)
    near(left.height, height, 1)
    near(left.y + left.height, right.y + right.height, 1e-6)
    near(left.width / (width / pro.ppi), right.width / (3840 / monitor.ppi))
  }
})

test("crop loss names the edges that go", () => {
  const air = { width: 2560, height: 1664 }
  assert.deepEqual(geometry.cropLoss({ width: 3840, height: 2160 }, air), {
    percent: 13,
    from: "sides",
  })
  assert.deepEqual(geometry.cropLoss({ width: 1000, height: 1000 }, air), {
    percent: 35,
    from: "top and bottom",
  })
  assert.deepEqual(geometry.cropLoss(air, air), { percent: 0, from: null })
})

test("a GIF decodes to the same pixels Pillow gives", () => {
  const { frames } = JSON.parse(
    fs.readFileSync(
      new URL("fixtures/sample-gif.json", import.meta.url),
      "utf8"
    )
  )
  const gif = gifs.parseGif(fixture("sample.gif"))
  assert.deepEqual([gif.width, gif.height], [90, 60])
  assert.deepEqual(
    gif.frames.map((f) => f.delayMs),
    [80, 120, 40, 200]
  )
  assert.equal(gifs.gifDurationMs(gif), 440)
  const hashes = [...gifs.gifPictures(gif)].length
  assert.equal(hashes, frames.length)
  let i = 0
  for (const { rgba } of gifs.gifPictures(gif)) {
    assert.equal(
      createHash("sha256").update(rgba).digest("hex"),
      frames[i],
      `frame ${i}`
    )
    i += 1
  }
})

test("broken GIFs fail with a message, never hang", () => {
  const bytes = fixture("sample.gif")
  assert.throws(() => gifs.parseGif(new Uint8Array([1, 2, 3])), /isn't a GIF/)
  assert.throws(() => gifs.parseGif(bytes.subarray(0, 400)), /cut short/)
  assert.throws(() => gifs.lzwDecode(new Uint8Array(4), 0, 10), /damaged/)
  assert.equal(gifs.lzwDecode(new Uint8Array(0), 8, 10).length, 10)
})

test("short loops repeat whole until they fill the clip", () => {
  assert.equal(gifs.loopsFor(440, 5000), 12)
  assert.equal(gifs.loopsFor(5000, 5000), 1)
  assert.equal(gifs.loopsFor(9000, 5000), 1)
})

const asFile = (bytes) => ({
  size: bytes.length,
  slice: (from, to) => ({
    arrayBuffer: async () => bytes.slice(from, to).buffer,
  }),
})

test("video headers give size, codec, length, frame rate and sound", async () => {
  // `moov` last (h264) and first (hevc).
  const h264 = await media.readVideoInfo(asFile(fixture("sample-h264.mp4")))
  assert.deepEqual([h264.width, h264.height, h264.codec], [128, 72, "avc1"])
  near(h264.fps, 30, 0.1)
  near(h264.durationSeconds, 1, 0.05)
  assert.equal(h264.hasAudio, true)

  const hevc = await media.readVideoInfo(asFile(fixture("sample-hevc.mov")))
  assert.deepEqual([hevc.width, hevc.height, hevc.codec], [72, 128, "hvc1"])
  near(hevc.fps, 60, 0.1)
  assert.equal(hevc.hasAudio, false)

  assert.equal(await media.readVideoInfo(asFile(new Uint8Array(40))), null)
  const cut = fixture("sample-hevc.mov").slice(0, 300)
  assert.equal(await media.readVideoInfo(asFile(cut)), null)
})

test("a turned video reports the size it shows at, and a fragmented one no length", async () => {
  const turned = await media.readVideoInfo(asFile(fixture("sample-turned.mp4")))
  assert.deepEqual([turned.width, turned.height], [72, 128])
  const coded = { width: 1920, height: 1080 }
  for (const [a, b, wide] of [
    [1, 0, true],
    [-1, 0, true],
    [0, 1, false],
    [0, -1, false],
  ])
    assert.equal(media.displaySize(coded, { a, b }).width > 1080, wide)

  const fragments = await media.readVideoInfo(
    asFile(fixture("sample-frag.mp4"))
  )
  assert.deepEqual([fragments.width, fragments.codec], [128, "avc1"])
  assert.equal(fragments.durationSeconds, null)
  assert.equal(fragments.fps, null)
})

test("a clip in pieces doesn't pass off its first piece's length", () => {
  const file = Buffer.from(fixture("sample-h264.mp4"))
  const at = file.indexOf("moov")
  const moov = file.subarray(at + 4, at - 4 + file.readUInt32BE(at - 4))
  assert.ok(media.parseMoov(moov).durationSeconds > 0)
  const mvex = Buffer.from([0, 0, 0, 8, ...Buffer.from("mvex")])
  const pieces = media.parseMoov(Buffer.concat([moov, mvex]))
  assert.equal(pieces.codec, "avc1")
  assert.equal(pieces.durationSeconds, null)
  assert.equal(pieces.fps, null)
})

test("codecs Apple's player may refuse are not called good", () => {
  const screen = { name: "Mac", width: 100, height: 100 }
  const tone = (codec) =>
    media
      .wallpaperFindings(
        {
          kind: "mp4",
          width: 100,
          height: 100,
          video: {
            codec,
            width: 100,
            height: 100,
            fps: 30,
            durationSeconds: 9,
            hasAudio: false,
          },
        },
        screen
      )
      .find((f) => !/screen|resolution|pixels/i.test(f.text)).tone
  assert.deepEqual(
    [
      "avc1",
      "hvc1",
      "avc3",
      "hev1",
      "apch",
      "av01",
      "vp09",
      "mp4v",
      "zzzz",
    ].map(tone),
    ["good", "good", "fix", "fix", "note", "note", "note", "fix", "fix"]
  )
})

test("a picture with a general brand is named by its compatible ones", () => {
  const ftyp = (...brands) => {
    const body = `ftyp${brands[0]}\0\0\0\0${brands.slice(1).join("")}`
    return new Uint8Array([
      0,
      0,
      0,
      body.length + 4,
      ...Buffer.from(body, "latin1"),
    ])
  }
  assert.equal(media.sniffMedia(ftyp("mif1", "mif1", "avif")), "avif")
  assert.equal(media.sniffMedia(ftyp("mif1", "mif1", "heic")), "heic")
  assert.equal(media.sniffMedia(ftyp("heis", "mif1")), "heic")
  assert.equal(media.sniffMedia(ftyp("isom", "avc1")), "mp4")
})

test("the splitter asks for an image as sharp as its densest display", () => {
  const studio = { width: 5120, height: 2880, ppi: 218 }
  assert.deepEqual(geometry.minimumImage([studio, studio], 0, "middle"), {
    width: 10240,
    height: 2880,
  })
  const pro = { width: 3024, height: 1964, ppi: 254 }
  const uhd = {
    width: 3840,
    height: 2160,
    ppi: geometry.ppiOf({ width: 3840, height: 2160 }, 27),
  }
  const mixed = geometry.minimumImage([pro, uhd], 0.6, "bottom")
  near(mixed.width, 9154, 1)
  near(mixed.height, 3363, 1)
})

test("odd sizes lose one line", () => {
  assert.deepEqual(gifs.evenSize({ width: 101, height: 51 }), {
    width: 100,
    height: 50,
  })
})

test("file types come from the bytes, not the name", () => {
  assert.equal(media.sniffMedia(fixture("sample.gif")), "gif")
  assert.equal(media.sniffMedia(fixture("sample-h264.mp4")), "mp4")
  assert.equal(media.sniffMedia(fixture("sample-hevc.mov")), "mov")
  assert.equal(
    media.sniffMedia(new Uint8Array([0x1a, 0x45, 0xdf, 0xa3])),
    "webm"
  )
  assert.equal(media.sniffMedia(new Uint8Array(32)), "unknown")
})

test("findings match the import guide", () => {
  const air = { name: "MacBook Air 13″", width: 2560, height: 1664 }
  const video = {
    width: 3840,
    height: 2160,
    codec: "hvc1",
    durationSeconds: 12,
    fps: 30,
    hasAudio: false,
  }
  const tones = (facts) =>
    media.wallpaperFindings(facts, air).map((f) => f.tone)
  assert.deepEqual(tones({ kind: "mp4", width: 3840, height: 2160, video }), [
    "good",
    "good",
  ])
  assert.deepEqual(
    tones({ kind: "webm", width: null, height: null, video: null }),
    ["fix"]
  )
  assert.deepEqual(
    tones({
      kind: "mov",
      width: 1080,
      height: 1920,
      video: { ...video, codec: "apch", fps: 60, durationSeconds: 90 },
    }),
    ["fix", "fix", "note", "note", "note"]
  )
  assert.match(
    media.wallpaperFindings(
      { kind: "gif", width: 480, height: 270, video: null },
      air
    )[0].text,
    /MP4/
  )
})

test("a collage fills the screen under the menu bar, with nothing overlapping", () => {
  for (const [count, rows] of [
    [2, [2]],
    [5, [3, 2]],
    [9, [3, 3, 3]],
  ])
    assert.deepEqual(collage.collageRows(count), rows)
  for (const [width, height, top] of [
    [2560, 1664, 64],
    [3024, 1964, 74],
    [3024, 1986, 96],
    [3472, 2266, 96],
    [5120, 2880, 0],
  ]) {
    for (const layout of ["even", "large"]) {
      for (let count = 2; count <= 9; count += 1) {
        for (const gap of [0, 13, 61]) {
          const cells = collage.collageCells({
            width,
            height,
            top,
            gap,
            count,
            layout,
          })
          const at = `${width} ${layout} ${count} gap ${gap}`
          assert.equal(cells.length, count, at)
          for (const c of cells) {
            assert.ok(Object.values(c).every(Number.isInteger), at)
            assert.ok(c.width > 0 && c.height > 0, at)
            assert.ok(c.x >= gap && c.y >= top + gap, at)
            assert.ok(c.x + c.width <= width - gap, at)
            assert.ok(c.y + c.height <= height - gap, at)
          }
          cells.forEach((a, i) => {
            for (const b of cells.slice(i + 1)) {
              const apart =
                a.x + a.width <= b.x ||
                b.x + b.width <= a.x ||
                a.y + a.height <= b.y ||
                b.y + b.height <= a.y
              assert.ok(apart, at)
            }
          })
          if (gap === 0) {
            const area = cells.reduce((sum, c) => sum + c.width * c.height, 0)
            assert.equal(area, width * (height - top), at)
          }
        }
      }
    }
  }
})

test("a point finds its photo, and a gap finds none", () => {
  const cells = collage.collageCells({
    width: 1000,
    height: 600,
    top: 0,
    gap: 20,
    count: 2,
    layout: "even",
  })
  assert.equal(collage.cellAt({ x: 100, y: 300 }, cells), 0)
  assert.equal(collage.cellAt({ x: 900, y: 300 }, cells), 1)
  assert.equal(collage.cellAt({ x: 500, y: 300 }, cells), null)
  assert.equal(collage.cellAt({ x: 5, y: 300 }, cells), null)
})
