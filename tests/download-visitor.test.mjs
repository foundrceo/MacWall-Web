import assert from "node:assert/strict"
import { createHash, createHmac } from "node:crypto"
import fs from "node:fs"
import { registerHooks } from "node:module"
import test from "node:test"

registerHooks({
  resolve: (specifier, context, nextResolve) =>
    specifier === "server-only"
      ? { url: "data:text/javascript,", shortCircuit: true }
      : nextResolve(specifier, context),
})
const { downloadVisitorId } =
  await import("../lib/analytics/download-visitor.ts")

// Made-up keys and documentation addresses only.
const KEY = "fake-key-one"
const IP = "203.0.113.77"
const UA = "FakeBrowser/1.0"
const request = (ip = IP, ua = UA) =>
  new Request("https://example.test/download/latest", {
    headers: { ...(ip ? { "x-forwarded-for": ip } : {}), "user-agent": ua },
  })

test("the same visitor keeps one id, and others get their own", () => {
  const id = downloadVisitorId(request(), KEY)
  assert.match(id, /^k1_[0-9a-f]{32}$/)
  assert.equal(downloadVisitorId(request(), KEY), id)
  assert.equal(downloadVisitorId(request(`${IP}, 10.0.0.1`), KEY), id)
  assert.notEqual(downloadVisitorId(request("203.0.113.78"), KEY), id)
  assert.notEqual(downloadVisitorId(request(IP, "Other/2.0"), KEY), id)
  // The two parts can't run into each other.
  assert.notEqual(
    downloadVisitorId(request("203.0.113.7", "7|x"), KEY),
    downloadVisitorId(request("203.0.113.77", "|x"), KEY)
  )
})

test("without a key or an address there is no id, never a plain hash", () => {
  for (const missing of [undefined, "", "   "]) {
    assert.equal(downloadVisitorId(request(), missing), null)
  }
  assert.equal(downloadVisitorId(request(null), KEY), null)
  assert.equal(downloadVisitorId(request(" "), KEY), null)
})

test("trying every address fails without the key", () => {
  const digest = downloadVisitorId(request(), KEY).slice(3)
  const plain = (text) => createHash("sha256").update(text).digest("hex")
  const guesses = Array.from({ length: 256 }, (_, i) => `203.0.113.${i}`)
  for (const ip of guesses) {
    for (const text of [`${ip}|${UA}`, JSON.stringify([ip, UA]), ip]) {
      assert.notEqual(plain(text).slice(0, 32), digest)
    }
    assert.notEqual(
      downloadVisitorId(request(ip), "wrong-key").slice(3),
      digest
    )
  }
})

test("the id is not what the rate limits would store for the same visitor", () => {
  const digest = downloadVisitorId(request(), KEY).slice(3)
  for (const subject of [
    IP,
    `${IP}|${UA}`,
    JSON.stringify([IP, UA]),
    "download-visitor-id/v1",
  ]) {
    const limit = createHmac("sha256", KEY).update(subject).digest("hex")
    assert.notEqual(limit.slice(0, 32), digest)
    // Nor is a stored rate-limit hash the key these ids are made with.
    const withLimit = createHmac("sha256", Buffer.from(limit, "hex"))
      .update(JSON.stringify([IP, UA]))
      .digest("hex")
    assert.notEqual(withLimit.slice(0, 32), digest)
  }
})

test("a new key gives a new id, and the old key still gives the old one", () => {
  const before = downloadVisitorId(request(), KEY)
  const after = downloadVisitorId(request(), "fake-key-two")
  assert.notEqual(after, before)
  assert.match(after, /^k1_[0-9a-f]{32}$/)
  assert.equal(downloadVisitorId(request(), KEY), before)
})

test("the privacy page tells keyed, missing and older ids apart", () => {
  const page = fs
    .readFileSync("app/(product)/legal/privacy/page.tsx", "utf8")
    .replace(/\s+/g, " ")
  assert.match(page, /made with a secret key, or no ID at all/)
  assert.match(page, /Before we added the key we stored a plain hash/)
  // Done in the database on 2026-12-31, by event, date and format. That is no
  // proof of where each id came from, nor that no copy is left anywhere.
  assert.match(
    page,
    /In the download records from that time, we have replaced the IDs in that hash&apos;s format with random ones/
  )
  assert.match(
    page,
    /can remain for a while in our database&apos;s storage, and in any backups or logs made before then/
  )
  assert.doesNotMatch(
    page,
    /We still keep those|replaced (?:those|all|every)|no longer (?:hold|keep|store)|(?:deleted|removed) (?:the|all|every) (?:old )?hash/i
  )
  assert.match(page, /Community submissions from the website\./)
  // The checkout reference is stored with a purchase, so the page says so.
  assert.match(page, /\{macwall\.paymentProcessor\} checkout reference/)
  assert.match(page, /don&apos;t promise a fixed period/)
  assert.doesNotMatch(page, /on a fixed schedule/)
})
