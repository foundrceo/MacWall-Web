import "./alias-hooks.mjs"

import assert from "node:assert/strict"
import test from "node:test"

const { verifyDiscordSignature } = await import("../lib/discord/bot/verify.ts")
const { redactPath } = await import("../lib/discord/bot/rest.ts")
const {
  MEMBER_CODE_REISSUE_MS,
  MEMBER_CODE_VALID_MS,
  decideMemberCode,
  memberCodeFor,
  isDiscordMemberCode,
  parseMemberCodeRecord,
} = await import("../lib/discord/bot/member-code.ts")
const { normalizeConversionPromo } = await import(
  "../lib/stripe/conversion-promos.ts"
)
const {
  membersToWelcome,
  nextWelcomeMarker,
  parseWelcomeMarker,
  WELCOME_BATCH,
} = await import("../lib/discord/bot/welcome.ts")
const { memberCodeDm, memberCodePanel, memberCodeReply, redeemUrl, IS_COMPONENTS_V2 } =
  await import("../lib/discord/bot/messages.ts")

const toHex = (bytes) => Buffer.from(bytes).toString("hex")

test("only requests Discord signed, and only fresh ones, are accepted", async () => {
  const keys = await crypto.subtle.generateKey({ name: "Ed25519" }, true, [
    "sign",
    "verify",
  ])
  const publicKeyHex = toHex(await crypto.subtle.exportKey("raw", keys.publicKey))
  const now = 1_797_000_000
  const timestamp = String(now)
  const body = JSON.stringify({ type: 1 })
  const sign = async (text) =>
    toHex(
      await crypto.subtle.sign({ name: "Ed25519" }, keys.privateKey, new TextEncoder().encode(text))
    )
  const signatureHex = await sign(timestamp + body)
  const check = (overrides) =>
    verifyDiscordSignature({ publicKeyHex, signatureHex, timestamp, body, nowSeconds: now, ...overrides })

  assert.equal(await check({}), true)
  assert.equal(await check({ body: body + " " }), false)
  assert.equal(await check({ signatureHex: await sign("other") }), false)
  assert.equal(await check({ signatureHex: null }), false)
  assert.equal(await check({ signatureHex: "zz" }), false)
  assert.equal(await check({ publicKeyHex: "" }), false)
  // A captured request replayed 10 minutes later is refused.
  assert.equal(await check({ nowSeconds: now + 600 }), false)
})

test("member codes: fixed per member and 30-day window, MWD + 8 clear letters", async () => {
  const now = 1_800_000_000_000
  const a = await memberCodeFor("111", now, "secret")
  assert.match(a, /^MWD[A-HJ-NP-Z2-9]{8}$/)
  assert.equal(await memberCodeFor("111", now + 60_000, "secret"), a)
  assert.notEqual(await memberCodeFor("222", now, "secret"), a)
  assert.notEqual(await memberCodeFor("111", now, "other"), a)
  assert.notEqual(await memberCodeFor("111", now + MEMBER_CODE_REISSUE_MS, "secret"), a)
  for (let i = 0; i < 30; i += 1) {
    const code = await memberCodeFor(String(i), now, "secret")
    assert.equal(isDiscordMemberCode(code), true)
    assert.equal(normalizeConversionPromo(code.toLowerCase()), code)
  }
  assert.equal(isDiscordMemberCode("MWD0000000O"), false)
  assert.equal(isDiscordMemberCode("DISCORD10"), false)
  assert.equal(normalizeConversionPromo("MWDNOTACODE!"), null)
})

test("interaction tokens never reach the logs", () => {
  assert.equal(
    redactPath("/webhooks/123/aW50ZXJhY3Rpb24.secret/messages/@original"),
    "/webhooks/123/[token]/messages/@original"
  )
  assert.equal(redactPath("/channels/5/messages?x=1"), "/channels/5/messages")
})

test("one code per member: reuse while live, then wait 30 days", () => {
  const now = 1_800_000_000_000
  assert.deepEqual(decideMemberCode(null, now), { action: "issue" })
  const record = {
    code: "MWDABCDEFGH",
    promotionCodeId: "promo_1",
    issuedAt: now,
    expiresAt: now + MEMBER_CODE_VALID_MS,
  }
  assert.equal(decideMemberCode(record, now + 1000).action, "reuse")
  const waiting = decideMemberCode(record, now + MEMBER_CODE_VALID_MS + 1)
  assert.equal(waiting.action, "wait")
  assert.equal(waiting.retryAt, now + MEMBER_CODE_REISSUE_MS)
  assert.deepEqual(decideMemberCode(record, now + MEMBER_CODE_REISSUE_MS), { action: "issue" })
  assert.deepEqual(parseMemberCodeRecord(JSON.stringify(record)), record)
  assert.equal(parseMemberCodeRecord("{}"), null)
  assert.equal(parseMemberCodeRecord("nope"), null)
})

test("welcome: humans who joined since the marker, once each", () => {
  const marker = { since: "2026-12-14T15:00:00.000Z", ids: ["old-at-mark"] }
  const at = (iso) => `2026-12-14T${iso}.000Z`
  const members = [
    { user: { id: "before" }, joined_at: at("14:59:59") },
    { user: { id: "old-at-mark" }, joined_at: at("15:00:00") },
    { user: { id: "bot", bot: true }, joined_at: at("15:01:00") },
    { user: { id: "b" }, joined_at: at("15:03:00") },
    { user: { id: "a" }, joined_at: at("15:02:00") },
    { joined_at: at("15:04:00") },
  ]
  const fresh = membersToWelcome(members, marker)
  assert.deepEqual(fresh.map((m) => m.id), ["a", "b"])
  const next = nextWelcomeMarker(marker, fresh)
  assert.deepEqual(next, { since: at("15:03:00"), ids: ["b"] })
  assert.deepEqual(membersToWelcome(members, next), [])
  assert.deepEqual(parseWelcomeMarker(JSON.stringify(next)), next)
  assert.equal(parseWelcomeMarker("x"), null)
  const many = Array.from({ length: 40 }, (_, i) => ({
    user: { id: `u${i}` },
    joined_at: new Date(Date.parse(marker.since) + (i + 1) * 1000).toISOString(),
  }))
  assert.equal(membersToWelcome(many, marker).length, WELCOME_BATCH)
})

test("the DM: welcome card with the code, expiry, Redeem and #general", () => {
  const expiresAt = 1_800_000_000_000
  const dm = memberCodeDm({ code: "MWDABCDEFGH", expiresAt, welcome: true })
  assert.equal(dm.flags, IS_COMPONENTS_V2)
  const card = dm.components[0]
  const text = JSON.stringify(card)
  assert.match(text, /Welcome to MacWall/)
  assert.match(text, /```\\nMWDABCDEFGH\\n```/)
  assert.match(text, /<t:1800000000:R>/)
  const buttons = card.components.at(-1).components
  assert.equal(buttons[0].url, redeemUrl("MWDABCDEFGH"))
  assert.match(buttons[0].url, /^https:\/\/macwall\.app\/pricing\?promo=MWDABCDEFGH&/)
  assert.match(buttons[1].url, /^https:\/\/discord\.com\/channels\/1507354017028640798\//)
  assert.doesNotMatch(
    JSON.stringify(memberCodeDm({ code: "MWDABCDEFGH", expiresAt, welcome: false })),
    /Welcome/
  )
})

test("the panel button and the private replies", () => {
  const panel = memberCodePanel()
  const row = panel.components[0].components[1]
  assert.equal(row.components[0].custom_id, "macwall:member-code")
  const sent = memberCodeReply({ status: "sent", code: "MWDABCDEFGH", expiresAt: 1_800_000_000_000 })
  assert.match(sent.content, /Sent to your DMs/)
  assert.match(sent.content, /MWDABCDEFGH/)
  assert.match(memberCodeReply({ status: "dm_closed", code: "MWDABCDEFGH", expiresAt: 1 }).content, /DMs are closed/)
  assert.match(memberCodeReply({ status: "wait", retryAt: 1_800_000_000_000 }).content, /<t:1800000000:R>/)
  assert.match(memberCodeReply({ status: "error" }).content, /try again/)
})
