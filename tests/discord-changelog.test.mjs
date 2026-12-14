import "./alias-hooks.mjs"

import assert from "node:assert/strict"
import test from "node:test"

const {
  DISCORD_CONTENT_MAX,
  buildChangelogContent,
  buildChangelogWebhookPayload,
  isNewerVersion,
  shortBullet,
} = await import("../lib/discord/changelog-webhook.ts")
const { mergeChangelogSections } = await import(
  "../lib/changelog/public-sanitize.ts"
)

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

const FOOTER = [
  "",
  "**Update:** MacWall menu bar › Check for Updates",
  "**Full notes:** <https://macwall.app/changelog>",
].join("\n")

test("post: a plain message in the team's announcement style", () => {
  const payload = buildChangelogWebhookPayload(RELEASE)
  assert.equal(payload.username, "MacWall")
  assert.equal(payload.avatar_url, "https://macwall.app/MacWall.png")
  assert.deepEqual(payload.allowed_mentions, { parse: [] })
  assert.equal("embeds" in payload, false)
  assert.equal(
    payload.content,
    [
      "# MacWall 3.4 is here",
      "### 🆕 New",
      "- Lock screen wallpapers.",
      "### 💎 Improvements",
      "- Faster library loading.",
      "### 🛠️ Fixes",
      "- Wallpapers resume after sleep.",
      FOOTER,
    ].join("\n")
  )
})

test("post: a role id pings only that role; junk ids ping nobody", () => {
  const roleId = "123456789012345678"
  const payload = buildChangelogWebhookPayload(RELEASE, { roleId })
  assert.ok(payload.content.startsWith(`<@&${roleId}>\n# MacWall 3.4`))
  assert.deepEqual(payload.allowed_mentions, { parse: [], roles: [roleId] })

  for (const bad of ["", "  ", "@everyone", "12345", null, undefined]) {
    const quiet = buildChangelogWebhookPayload(RELEASE, { roleId: bad })
    assert.ok(quiet.content.startsWith("# MacWall 3.4"), String(bad))
    assert.deepEqual(quiet.allowed_mentions, { parse: [] })
  }
})

test("bullets keep the first sentence and stay short", () => {
  assert.equal(
    shortBullet("The hub is rebuilt. Hover and it grows."),
    "- The hub is rebuilt."
  )
  const long = shortBullet(`Starts here ${"word ".repeat(80)}end.`)
  assert.ok(long.length <= 182)
  assert.ok(long.endsWith("…"))
})

test("post fits 2000 characters and counts what it left out", () => {
  const items = Array.from(
    { length: 200 },
    (_, i) => `Change number ${i} with a sentence of padding text.`
  )
  const content = buildChangelogContent({
    ...RELEASE,
    sections: [
      { kind: "highlights", items: ["The big one."] },
      { kind: "improvements", items },
    ],
  })
  assert.ok(content.length <= DISCORD_CONTENT_MAX)
  assert.ok(content.includes("### ✨ Highlights\n- The big one."))
  const shown = content.match(/^- Change number/gm).length
  assert.match(content, new RegExp(`…and ${200 - shown} more in the full notes`))
  assert.ok(content.endsWith(FOOTER))
})

test("repeated release notes show once", () => {
  const merged = mergeChangelogSections(
    [
      {
        kind: "highlights",
        items: [
          "The Notch Hub, rebuilt again: on from the start. Hover and it grows.",
        ],
      },
      { kind: "fixes", items: ["Drop a file on the notch and the Shelf opens."] },
    ],
    [
      {
        kind: "improvements",
        items: [
          "Highlights - The Notch Hub, rebuilt again: on from the start.",
          "Hover and it grows",
          "Drop a file on the notch and the Shelf opens.",
          "Fixes - Something only the notes mention.",
        ],
      },
    ]
  )
  assert.deepEqual(merged, [
    {
      kind: "highlights",
      items: [
        "The Notch Hub, rebuilt again: on from the start. Hover and it grows.",
      ],
    },
    { kind: "improvements", items: ["Something only the notes mention."] },
    { kind: "fixes", items: ["Drop a file on the notch and the Shelf opens."] },
  ])
})

test("only newer versions count as new", () => {
  assert.equal(isNewerVersion("3.4", "3.3"), true)
  assert.equal(isNewerVersion("3.10", "3.9"), true)
  assert.equal(isNewerVersion("3.4.1", "3.4"), true)
  assert.equal(isNewerVersion("3.4", "3.4"), false)
  assert.equal(isNewerVersion("3.4", "3.4.0"), false)
  assert.equal(isNewerVersion("3.3", "3.4"), false)
})
