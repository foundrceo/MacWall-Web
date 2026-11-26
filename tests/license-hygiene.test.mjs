import test from "node:test"
import assert from "node:assert/strict"
import crypto from "node:crypto"
import fs from "node:fs"
import { loadFunctions } from "./source-harness.mjs"

test("the checkout success URL carries the session, never the license key", () => {
  const source = fs.readFileSync(
    "lib/stripe/create-macwall-checkout-session.ts",
    "utf8"
  )
  const line = source.match(/success_url: `([^`]*)`/)?.[1]
  assert.equal(line, "${siteOrigin}/activate?session_id={CHECKOUT_SESSION_ID}")
  // /activate gets the key from the paid session instead.
  const page = fs.readFileSync(
    "components/macwall-marketing/marketing-activate-redirect.tsx",
    "utf8"
  )
  assert.match(page, /\/api\/checkout\/verify-session\?session_id=/)
  assert.match(page, /data\.licenseKey/)
})

const { licenseKeyHash, countPaidWithoutMac } = loadFunctions(
  "lib/admin/sales.ts",
  ["licenseKeyHash", "countPaidWithoutMac"],
  {
    createHash: crypto.createHash,
    NO_MAC_AFTER_MS: 24 * 60 * 60 * 1000,
    NO_MAC_WINDOW_MS: 30 * 24 * 60 * 60 * 1000,
  }
)

test("license keys hash the way macwall-license-verify stores them", () => {
  const verify = fs.readFileSync(
    "supabase/functions/macwall-license-verify/index.ts",
    "utf8"
  )
  assert.match(verify, /sha256Hex\(args\.licenseKey\.toUpperCase\(\)\)/)
  assert.equal(
    licenseKeyHash("mw-abcd-efgh-jkmn"),
    crypto.createHash("sha256").update("MW-ABCD-EFGH-JKMN").digest("hex")
  )
})

test("paid licenses with no Mac are counted from device rows, not activated_at", () => {
  const now = Date.parse("2026-11-25T12:00:00Z")
  const hoursAgo = (h) => new Date(now - h * 3600 * 1000).toISOString()
  const licenses = [
    { license_key: "MW-AAAA-AAAA-AAAA", activated_at: hoursAgo(48) }, // no Mac
    { license_key: "MW-BBBB-BBBB-BBBB", activated_at: hoursAgo(48) }, // has a Mac
    { license_key: "MW-CCCC-CCCC-CCCC", activated_at: hoursAgo(2) }, // too new
    { license_key: "MW-DDDD-DDDD-DDDD", activated_at: hoursAgo(24 * 45) }, // too old
    { license_key: "MW-EEEE-EEEE-EEEE", activated_at: null },
  ]
  const devices = new Set([licenseKeyHash("MW-BBBB-BBBB-BBBB")])
  assert.equal(countPaidWithoutMac(licenses, devices, now), 1)

  // Activated on day 1, unlinked on day 3: no slot row left, but it was on a Mac.
  const unlinked = [
    {
      license_key: "MW-FFFF-FFFF-FFFF",
      activated_at: hoursAgo(96),
      first_device_activated_at: hoursAgo(72),
    },
  ]
  assert.equal(countPaidWithoutMac(unlinked, new Set(), now), 0)
  const verify = fs.readFileSync(
    "supabase/functions/macwall-license-verify/index.ts",
    "utf8"
  )
  const unlink = verify
    .split("async function unlinkDevice(")[1]
    .split("\n}\n")[0]
  assert.match(
    unlink,
    /recordFirstDeviceActivation\(/,
    "unlink keeps the first activation"
  )
  assert.ok(
    fs
      .readdirSync("supabase/migrations")
      .some((name) =>
        fs
          .readFileSync(`supabase/migrations/${name}`, "utf8")
          .includes("add column if not exists first_device_activated_at")
      ),
    "the column has a migration"
  )
})

test("marketing mail unsubscribes by one-click HTTPS, not a mailto to support", () => {
  const { listUnsubscribeHeaders } = loadFunctions(
    "supabase/functions/_shared/lifecycle-send.ts",
    ["listUnsubscribeHeaders"],
    { Deno: { env: { get: () => undefined } } }
  )
  const url = "https://macwall.app/api/unsubscribe/trial?t=token"
  assert.deepEqual(listUnsubscribeHeaders(url), {
    "List-Unsubscribe": `<${url}>`,
    "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
  })
  assert.deepEqual(listUnsubscribeHeaders(null), {})
  assert.equal(
    listUnsubscribeHeaders(url, "unsubscribe@example.test")["List-Unsubscribe"],
    `<${url}>, <mailto:unsubscribe@example.test?subject=unsubscribe>`
  )
})

test("the license email says it is a one-time purchase", () => {
  const template = fs.readFileSync(
    "supabase/functions/_shared/license-email-template.ts",
    "utf8"
  )
  assert.match(template, /One-time purchase, no subscription, nothing renews\./)
})
