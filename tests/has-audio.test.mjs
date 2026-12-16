import test from "node:test"
import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import ts from "typescript"

// wallpapers.has_audio for approved community uploads (lib/catalog/has-audio.ts):
// a silent track is false, never true from a bitrate alone (null: left to the
// owner's ffmpeg backfill). Clips are generated with ffmpeg; skipped without it.

const source = fs.readFileSync("lib/catalog/has-audio.ts", "utf8")
const js = ts.transpileModule(source, {
  compilerOptions: {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
  },
}).outputText
const { probeHasAudio } = await import(
  `data:text/javascript;base64,${Buffer.from(js).toString("base64")}`
)

let hasFfmpeg = true
try {
  execFileSync("ffmpeg", ["-version"], { stdio: "ignore" })
} catch {
  hasFfmpeg = false
}

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "macwall-has-audio-"))
test.after(() => fs.rmSync(dir, { recursive: true, force: true }))

function clip(name, audioArgs, extra = []) {
  const out = path.join(dir, name)
  execFileSync("ffmpeg", [
    "-nostdin",
    "-v",
    "error",
    "-y",
    "-f",
    "lavfi",
    "-i",
    "testsrc=size=160x90:rate=10:duration=4",
    ...audioArgs,
    "-c:v",
    "libx264",
    ...extra,
    out,
  ])
  return out
}

async function verdict(file) {
  const bytes = fs.readFileSync(file)
  // Small reads, like the R2 range requests.
  return probeHasAudio(async (start, end) => ({
    bytes: new Uint8Array(
      bytes.subarray(start, Math.min(end + 1, bytes.length))
    ),
    total: bytes.length,
  }))
}

// Match the 16-bit floor used by volumedetect so sub-sample noise does
// not inflate the silent fixture’s AAC bitrate on newer FFmpeg versions.
const tone = (db) => [
  "-f",
  "lavfi",
  "-i",
  `sine=frequency=440:duration=4,volume=${db}dB,aformat=sample_fmts=s16`,
]

test("no audio track is false", { skip: !hasFfmpeg }, async () => {
  assert.equal(await verdict(clip("none.mp4", [])), false)
})

test("a -91 dB AAC track is false", { skip: !hasFfmpeg }, async () => {
  assert.equal(
    await verdict(clip("quiet.mp4", tone(-91), ["-c:a", "aac", "-shortest"])),
    false
  )
})

test(
  "an audible track is left unknown (null), moov at the end or in front",
  { skip: !hasFfmpeg },
  async () => {
    assert.equal(
      await verdict(clip("tone.mp4", tone(-20), ["-c:a", "aac", "-shortest"])),
      null
    )
    assert.equal(
      await verdict(
        clip("tone-fs.mp4", tone(-20), [
          "-c:a",
          "aac",
          "-shortest",
          "-movflags",
          "+faststart",
        ])
      ),
      null
    )
  }
)

test("not an MP4 is unknown", async () => {
  const junk = path.join(dir, "junk.mp4")
  fs.writeFileSync(junk, Buffer.from("not a video at all"))
  assert.equal(await verdict(junk), null)
})
