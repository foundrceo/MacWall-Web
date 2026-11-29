import test from "node:test"
import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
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

test("mp4 probe reads duration and frame size", () => {
  const file = path.join(os.tmpdir(), `macwall-probe-${process.pid}.mp4`)
  execFileSync(
    "ffmpeg",
    [
      "-y",
      "-f",
      "lavfi",
      "-i",
      "color=c=0x203040:s=1280x720:d=2",
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      file,
    ],
    { stdio: "ignore" }
  )
  const bytes = fs.readFileSync(file)
  const probed = probe.probeIsoBmffBuffer(bytes)
  assert.ok(probed)
  assert.equal(probed.width, 1280)
  assert.equal(probed.height, 720)
  assert.ok(probed.durationSeconds > 1.5 && probed.durationSeconds < 2.5)
  fs.unlinkSync(file)
})

test("jpeg probe reads a generated poster", () => {
  const file = path.join(os.tmpdir(), `macwall-probe-${process.pid}.jpg`)
  execFileSync(
    "ffmpeg",
    [
      "-y",
      "-f",
      "lavfi",
      "-i",
      "color=c=black:s=640x360",
      "-frames:v",
      "1",
      file,
    ],
    { stdio: "ignore" }
  )
  const size = probe.probeJpeg(fs.readFileSync(file))
  assert.deepEqual(size, { width: 640, height: 360 })
  fs.unlinkSync(file)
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
