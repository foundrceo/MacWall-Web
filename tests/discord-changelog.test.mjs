import "./alias-hooks.mjs"

import assert from "node:assert/strict"
import test from "node:test"

const {
  DISCORD_EMBED_DESCRIPTION_MAX,
  buildChangelogDescription,
  buildChangelogWebhookPayload,
  isNewerVersion,
} = await import("../lib/discord/changelog-webhook.ts")

const RELEASE = {
  id: "v3.4",
  version: "3.4",
  date: "2026-12-10T00:00:00.000Z",
  sections: [
    { kind: "fixes", items: ["Wallpapers resume after sleep."] },
    { kind: "features", items: ["Lock screen wallpapers.", "  "] },
    { kind: "improvements", items: ["Faster  library\nloading."] },
  ],
}

test("payload: one embed, grouped sections, no mentions", () => {
  const payload = buildChangelogWebhookPayload(RELEASE)
  assert.equal(payload.username, "MacWall")
  assert.equal(payload.avatar_url, "https://macwall.app/MacWall.png")
  assert.deepEqual(payload.allowed_mentions, { parse: [] })
  assert.equal("content" in payload, false)
  assert.equal(payload.embeds.length, 1)

  const [embed] = payload.embeds
  assert.equal(embed.title, "MacWall 3.4")
  assert.equal(embed.url, "https://macwall.app/changelog")
  assert.equal(embed.timestamp, "2026-12-10T00:00:00.000Z")
  assert.equal(
    embed.footer.text,
    "Update from the menu bar: MacWall › Check for Updates"
  )
  assert.equal(typeof embed.color, "number")
  assert.equal(
    embed.description,
    [
      "**New**",
      "• Lock screen wallpapers.",
      "",
      "**Improved**",
      "• Faster library loading.",
      "",
      "**Fixed**",
      "• Wallpapers resume after sleep.",
    ].join("\n")
  )
})

test("payload: a role id pings only that role; junk ids ping nobody", () => {
  const roleId = "123456789012345678"
  const payload = buildChangelogWebhookPayload(RELEASE, { roleId })
  assert.equal(payload.content, `<@&${roleId}>`)
  assert.deepEqual(payload.allowed_mentions, { parse: [], roles: [roleId] })

  for (const bad of ["", "  ", "@everyone", "12345", null, undefined]) {
    const quiet = buildChangelogWebhookPayload(RELEASE, { roleId: bad })
    assert.equal("content" in quiet, false, String(bad))
    assert.deepEqual(quiet.allowed_mentions, { parse: [] })
  }
})

test("description is trimmed at a whole line to Discord's 4096 limit", () => {
  const items = Array.from(
    { length: 200 },
    (_, i) => `Change number ${i} with a sentence of padding text.`
  )
  const long = {
    ...RELEASE,
    sections: [{ kind: "improvements", items }],
  }
  const description = buildChangelogDescription(long)
  assert.ok(description.length <= DISCORD_EMBED_DESCRIPTION_MAX)
  assert.ok(description.startsWith("**Improved**\n• Change number 0 "))
  assert.ok(description.endsWith("…and more at https://macwall.app/changelog"))
  for (const line of description.split("\n").slice(1, -2)) {
    if (line) assert.match(line, /^• Change number \d+ with a sentence/)
  }

  // A single item longer than the limit still fits.
  const huge = {
    ...RELEASE,
    sections: [{ kind: "fixes", items: ["x".repeat(10000)] }],
  }
  assert.ok(
    buildChangelogDescription(huge).length <= DISCORD_EMBED_DESCRIPTION_MAX
  )
})

test("only newer versions count as new", () => {
  assert.equal(isNewerVersion("3.4", "3.3"), true)
  assert.equal(isNewerVersion("3.10", "3.9"), true)
  assert.equal(isNewerVersion("3.4.1", "3.4"), true)
  assert.equal(isNewerVersion("3.4", "3.4"), false)
  assert.equal(isNewerVersion("3.4", "3.4.0"), false)
  assert.equal(isNewerVersion("3.3", "3.4"), false)
})
