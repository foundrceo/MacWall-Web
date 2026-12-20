import "./alias-hooks.mjs"

import assert from "node:assert/strict"
import test from "node:test"

const {
  VERIFY_TTL_MS,
  appResultUrl,
  appScheme,
  authorizeUrl,
  isRequestId,
  readState,
  signState,
} = await import("../lib/discord/bot/app-verify.ts")

const now = 1_800_000_000_000
const state = {
  scheme: "macwall",
  request: "2F1C9A60-1111-4222-8333-444455556666",
  nonce: "nonce-1",
  expiresAt: now + VERIFY_TTL_MS,
}

test("a code only ever goes back to MacWall itself", () => {
  assert.equal(appScheme("macwall"), "macwall")
  assert.equal(appScheme("macwall-dev"), "macwall-dev")
  for (const other of ["https", "javascript", "MACWALL", "", null])
    assert.equal(appScheme(other), null)
  assert.equal(isRequestId(state.request), true)
  for (const bad of ["short", "has space in it 1234", "a".repeat(65), null])
    assert.equal(isRequestId(bad), false)
})

test("only a fresh state we signed is accepted", async () => {
  const signed = await signState(state, "secret")
  assert.deepEqual(await readState(signed, "secret", now), state)
  assert.equal(await readState(signed, "other", now), null)
  assert.equal(await readState(signed, "secret", now + VERIFY_TTL_MS), null)
  const [body, signature] = signed.split(".")
  const forged = Buffer.from(
    JSON.stringify({ ...state, scheme: "macwall-dev" })
  ).toString("base64url")
  assert.equal(await readState(`${forged}.${signature}`, "secret", now), null)
  for (const bad of [null, "", body, `${signed}.x`, "a.b"])
    assert.equal(await readState(bad, "secret", now), null)
})

test("Discord is asked who the person is, never which servers they are in", () => {
  const url = new URL(authorizeUrl("https://macwall.app", "s.t"))
  assert.equal(url.origin + url.pathname, "https://discord.com/oauth2/authorize")
  assert.equal(url.searchParams.get("scope"), "identify")
  assert.equal(
    url.searchParams.get("redirect_uri"),
    "https://macwall.app/api/discord/verify/callback"
  )
  assert.equal(url.searchParams.get("state"), "s.t")
})

test("the answer carries the code only for a member", () => {
  const read = (answer) =>
    Object.fromEntries(
      new URL(appResultUrl("macwall", state.request, answer)).searchParams
    )
  assert.deepEqual(
    read({ result: "member", code: "MWD7KQ2NP4X", expiresAt: now }),
    { result: "member", request: state.request, code: "MWD7KQ2NP4X", expires: String(now / 1000) }
  )
  assert.deepEqual(read({ result: "not_member" }), {
    result: "not_member",
    request: state.request,
  })
  assert.equal(read({ result: "wait", retryAt: now }).retry, String(now / 1000))
})
