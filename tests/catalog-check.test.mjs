import assert from "node:assert/strict"
import test from "node:test"

import {
  differenceHash,
  hashDistance,
  isPlainHash,
  repeatedNames,
  repeats,
  rowProblems,
  similarPosters,
} from "../scripts/lib-catalog-check.mjs"

const good = {
  id: "a",
  name: "Rain on Glass",
  tags: ["rain"],
  resolution: "3840×2160",
  duration_seconds: 12,
  video_key: "videos/a.mp4",
  thumb_key: "thumbs/a.jpg",
  rights_status: "attested",
}

test("a complete, cleared wallpaper has no problems", () => {
  assert.deepEqual(rowProblems(good), [])
})

test("uncleared rights and missing files block; thin details don't", () => {
  const blocking = (row) =>
    rowProblems({ ...good, ...row }).map((p) => p.blocking)
  assert.deepEqual(blocking({ rights_status: "needs_review" }), [true])
  assert.deepEqual(blocking({ rights_status: null }), [true])
  assert.deepEqual(blocking({ video_key: "" }), [true])
  assert.deepEqual(blocking({ resolution: null }), [true])
  assert.deepEqual(blocking({ resolution: "1280x720" }), [false])
  assert.deepEqual(blocking({ tags: ["Community"] }), [false])
})

test("names repeat whatever their case and punctuation, only for the batch", () => {
  const copy = { ...good, id: "b", name: "rain-on glass!" }
  const other = { ...good, id: "c", name: "Snow" }
  assert.equal(repeatedNames([copy], [good, copy, other]).length, 1)
  assert.equal(repeatedNames([other], [good, copy, other]).length, 0)
  assert.equal(repeats([good, copy], (row) => row.video_key).length, 1)
})

test("near-identical posters are paired, flat ones are not", () => {
  const picture = Array.from({ length: 272 }, (_, i) => (i * 37) % 101)
  const nudged = picture.map((v, i) => (i === 5 ? v + 60 : v))
  const inverse = picture.map((v) => 101 - v)
  const hash = differenceHash(picture)
  assert.ok(!isPlainHash(hash))
  assert.ok(isPlainHash(differenceHash(new Array(272).fill(9))))
  assert.ok(hashDistance(hash, differenceHash(nudged)) <= 2)
  assert.equal(hashDistance(0b1011n, 0b0010n), 2)
  const hashes = new Map([
    ["a", hash],
    ["b", differenceHash(nudged)],
    ["c", differenceHash(inverse)],
  ])
  assert.deepEqual(
    similarPosters([{ id: "b" }], hashes).map(({ a, b }) => [a, b]),
    [["a", "b"]]
  )
  assert.deepEqual(similarPosters([{ id: "c" }], hashes), [])
})
