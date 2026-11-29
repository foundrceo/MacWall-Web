import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import ts from "typescript"

function loadModule(relativePath) {
  const source = fs.readFileSync(relativePath, "utf8")
  const js = ts.transpileModule(source, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
    },
  }).outputText
  return import(
    `data:text/javascript;base64,${Buffer.from(js).toString("base64")}`
  )
}

const probe = await loadModule("lib/wallpapers/media-probe.ts")

function u32(value) {
  return [
    (value >>> 24) & 255,
    (value >>> 16) & 255,
    (value >>> 8) & 255,
    value & 255,
  ]
}

function box(type, payload) {
  return Uint8Array.from([
    ...u32(8 + payload.length),
    ...type.split("").map((char) => char.charCodeAt(0)),
    ...payload,
  ])
}

function concat(parts) {
  const out = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0))
  let offset = 0
  for (const part of parts) {
    out.set(part, offset)
    offset += part.length
  }
  return out
}

/** A tiny fast-start MP4: 2 seconds, 1280×720, no media samples. */
function sampleMp4() {
  const mvhd = new Uint8Array(24)
  mvhd.set(u32(1000), 12)
  mvhd.set(u32(2000), 16)
  const tkhd = new Uint8Array(84)
  tkhd.set(u32(1280 * 65536), 76)
  tkhd.set(u32(720 * 65536), 80)
  return concat([
    box("ftyp", new Uint8Array(16)),
    box("moov", concat([box("mvhd", mvhd), box("trak", box("tkhd", tkhd))])),
  ])
}

test("mp4 probe reads duration and frame size", async () => {
  const bytes = sampleMp4()
  const probed = probe.probeIsoBmffBuffer(bytes)
  assert.ok(probed)
  assert.equal(probed.width, 1280)
  assert.equal(probed.height, 720)
  assert.equal(probed.durationSeconds, 2)

  const ranged = await probe.probeIsoBmff(bytes.length, async (start, end) =>
    bytes.subarray(start, end + 1)
  )
  assert.deepEqual(ranged, probed)
})

test("jpeg probe reads a poster frame", () => {
  const width = 640
  const height = 360
  const bytes = Uint8Array.from([
    0xff,
    0xd8,
    0xff,
    0xc0,
    0x00,
    0x11,
    0x08,
    (height >> 8) & 255,
    height & 255,
    (width >> 8) & 255,
    width & 255,
    0x03,
    0x01,
    0x11,
    0x00,
    0x02,
    0x11,
    0x00,
    0x03,
    0x11,
    0x00,
    0xff,
    0xd9,
  ])
  assert.deepEqual(probe.probeJpeg(bytes), { width, height })
  assert.equal(probe.probeJpeg(Uint8Array.from([0, 1, 2, 3])), null)
})

test("website submission migration locks anon to pending inserts and approved reads", () => {
  const sql = fs.readFileSync(
    "supabase/migrations/20261129180000_website_wallpaper_submissions.sql",
    "utf8"
  )
  assert.match(sql, /wallpaper_submissions_insert_own_pending/)
  assert.match(sql, /status = 'pending'/)
  assert.match(sql, /wallpaper_submissions_select_approved_or_own/)
  assert.match(sql, /status = 'approved'/)
  assert.match(
    sql,
    /revoke all on table public\.wallpaper_submissions from public, anon, authenticated/
  )
  assert.match(
    sql,
    /grant execute on function public\.publish_website_wallpaper_submission/
  )
  assert.match(sql, /to service_role/)
  assert.doesNotMatch(
    sql,
    /grant execute on function public\.publish_website_wallpaper_submission[\s\S]*to anon/
  )
})
