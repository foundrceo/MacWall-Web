import assert from "node:assert/strict"
import test from "node:test"

const { isVideoFile, videoResponse } = await import("../worker/video.ts")

const FILE = "0123456789"
const ETAG = '"abc"'
/** Like the ASSETS binding: the whole file, `Range` ignored. */
const assets = {
  async fetch(request) {
    assert.equal(request.headers.get("range"), null)
    return new URL(request.url).pathname === "/media/home/a.mp4"
      ? new Response(FILE, { headers: { etag: ETAG } })
      : new Response("nope", { status: 404 })
  },
}
const get = (headers = {}, path = "/media/home/a.mp4") =>
  videoResponse(new Request(`https://macwall.app${path}`, { headers }), assets)

test("Safari's byte ranges get the bytes they ask for", async () => {
  for (const [range, body, contentRange] of [
    ["bytes=0-1", "01", "bytes 0-1/10"],
    ["bytes=0-", FILE, "bytes 0-9/10"],
    ["bytes=5-", "56789", "bytes 5-9/10"],
    ["bytes=-5", "56789", "bytes 5-9/10"],
    ["bytes=-99", FILE, "bytes 0-9/10"],
    ["bytes=8-99", "89", "bytes 8-9/10"],
  ]) {
    const response = await get({ range })
    assert.equal(response.status, 206, range)
    assert.equal(response.headers.get("content-range"), contentRange)
    assert.equal(response.headers.get("content-length"), String(body.length))
    assert.equal(response.headers.get("content-type"), "video/mp4")
    assert.equal(await response.text(), body, range)
  }
})

test("a range past the end is a 416", async () => {
  const response = await get({ range: "bytes=10-" })
  assert.equal(response.status, 416)
  assert.equal(response.headers.get("content-range"), "bytes */10")
  assert.equal(response.headers.get("cache-control"), "no-store")
})

test("no range, an odd one or an older copy gets the whole video with its length", async () => {
  for (const headers of [
    {},
    { range: "bytes=0-1,4-5" },
    { range: "items=0-1" },
    { range: "bytes=-" },
    { range: "bytes=0-1", "if-range": '"old"' },
  ]) {
    const response = await get(headers)
    assert.equal(response.status, 200)
    assert.equal(response.headers.get("content-length"), "10")
    assert.equal(response.headers.get("accept-ranges"), "bytes")
    assert.match(response.headers.get("cache-control"), /max-age=86400/)
    assert.equal(await response.text(), FILE)
  }
  const same = await get({ range: "bytes=0-1", "if-range": ETAG })
  assert.equal(same.status, 206)
})

test("a browser that has the file gets a 304", async () => {
  for (const tag of [ETAG, `W/${ETAG}`, `"x", ${ETAG}`]) {
    const response = await get({ "if-none-match": tag })
    assert.equal(response.status, 304, tag)
    assert.equal(response.headers.get("etag"), ETAG)
  }
  assert.equal((await get({ "if-none-match": '"x"' })).status, 200)
})

test("a missing file is left to vinext, and only our own videos count", async () => {
  assert.equal(await get({}, "/media/home/gone.mp4"), null)
  assert.equal(isVideoFile("/media/home/a.mp4"), true)
  assert.equal(isVideoFile("/previews/a.mp4"), true)
  for (const path of [
    "/media/home/a.avif",
    "/videos/a.mp4",
    "/wallpaper/anime/media/a.mp4",
  ])
    assert.equal(isVideoFile(path), false, path)
})

test("a video of known size is passed on in pieces, not read whole", async () => {
  let pulled = 0
  const big = {
    fetch: async () =>
      new Response(
        new ReadableStream(
          {
            pull(controller) {
              pulled += 1
              if (pulled > 100) controller.close()
              else controller.enqueue(new Uint8Array(1000).fill(pulled))
            },
          },
          { highWaterMark: 0 }
        ),
        { headers: { etag: ETAG } }
      ),
  }
  const ask = (range) =>
    videoResponse(
      new Request("https://macwall.app/media/home/b.mp4", { headers: { range } }),
      big,
      100_000
    )
  const first = await ask("bytes=1998-2001")
  assert.ok(pulled < 5, `read ${pulled} pieces before anyone asked`)
  assert.equal(first.headers.get("content-range"), "bytes 1998-2001/100000")
  assert.equal(first.headers.get("content-length"), "4")
  assert.deepEqual([...new Uint8Array(await first.arrayBuffer())], [2, 2, 3, 3])
  assert.ok(pulled < 10, `read ${pulled} pieces for four bytes`)

  pulled = 0
  const whole = await ask("bytes=0-")
  assert.equal((await whole.arrayBuffer()).byteLength, 100_000)
})
