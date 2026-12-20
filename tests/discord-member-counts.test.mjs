import "./alias-hooks.mjs"

import assert from "node:assert/strict"
import test from "node:test"

const { inviteCountsUrl, parseInviteCounts } = await import("../lib/discord/member-counts.ts")

test("the counts come from Discord's public invite answer", () => {
  assert.deepEqual(parseInviteCounts({ code: "x", approximate_member_count: 192, approximate_presence_count: 13 }), { members: 192, online: 13 })
})

test("an answer without usable counts gives none", () => {
  for (const body of [null, "x", {}, { approximate_member_count: 0, approximate_presence_count: 0 }, { approximate_member_count: "9", approximate_presence_count: 1 }, { message: "Unknown Invite", code: 10006 }]) {
    assert.equal(parseInviteCounts(body), null)
  }
})

test("it asks about the invite the site links to", () => {
  assert.equal(inviteCountsUrl(), "https://discord.com/api/v10/invites/EbYkKAhWsG?with_counts=true")
})
