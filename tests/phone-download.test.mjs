import "./alias-hooks.mjs"

import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

const { arrivedToSend, withoutSendParam } =
  await import("../lib/send-to-mac-arrival.ts")

test("only ?send=1 opens the sheet on arrival", () => {
  assert.equal(arrivedToSend("?send=1"), true)
  assert.equal(arrivedToSend("?utm_source=tiktok&send=1"), true)
  assert.equal(arrivedToSend("?send=0"), false)
  assert.equal(arrivedToSend("?resend=1"), false)
  assert.equal(arrivedToSend(""), false)
})

test("closing the sheet drops only the send parameter", () => {
  assert.equal(withoutSendParam("https://macwall.app/?send=1"), "/")
  assert.equal(
    withoutSendParam("https://macwall.app/?utm_source=x&send=1#film"),
    "/?utm_source=x#film"
  )
})

function tsxFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name)
    if (entry.isDirectory()) return tsxFiles(file)
    return file.endsWith(".tsx") ? [file] : []
  })
}

/**
 * A phone can't open a .dmg. Every Download link is either GetMacWall, or
 * hidden off a Mac by the file itself. The install guide only opens once a
 * Mac has started the download.
 */
test("no page offers a phone the installer", () => {
  const allowed = new Set([
    "components/product/get-macwall.tsx",
    "components/product/tracked-action.tsx",
    "components/site/install-guide.client.tsx",
  ])
  const offenders = [...tsxFiles("app/(product)"), ...tsxFiles("components")]
    .filter((file) => !file.startsWith("components/admin/"))
    .filter((file) => !allowed.has(file))
    .filter((file) => {
      const source = fs
        .readFileSync(file, "utf8")
        .replace(/\/\*[\s\S]*?\*\//g, "")
      const links =
        source.match(
          /<DownloadAction|<TrackedDownloadButton|href=\{macwallInstallerLatestPath\}/g
        ) ?? []
      return links.length > 0 && !/platformHideClass\("mac"\)/.test(source)
    })
  assert.deepEqual(offenders, [])
})
