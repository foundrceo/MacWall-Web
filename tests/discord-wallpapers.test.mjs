import "./alias-hooks.mjs"

import assert from "node:assert/strict"
import test from "node:test"

const {
  CARDS_PER_MESSAGE,
  MAX_CARDS_PER_DROP,
  buildWallpaperDropPayloads,
  fileSize,
  loopLength,
  nextPostedMarker,
  parsePostedMarker,
  qualityLabel,
  wallpaperCard,
  wallpapersReadyToPost,
  webhookUrlWithComponents,
} = await import("../lib/discord/wallpaper-webhook.ts")

const ROLE = "1581994219004760124"

function wallpaper(n, overrides = {}) {
  return {
    id: `wall-${n}`,
    name: `Wall ${n}`,
    category: "Anime",
    thumb_key: `thumbs/wall-${n}.jpg`,
    author_display_name: null,
    created_at: new Date(Date.UTC(2026, 11, 14, 10, 0, n)).toISOString(),
    ...overrides,
  }
}

test("a compact card: linked name, a details grid, the 16:9 poster", () => {
  const card = wallpaperCard(
    wallpaper(1, {
      id: "2e5181dc-aaa2-4f12-93e4-39a11e827200",
      name: "Mount *Fuji*",
      category: "Nature",
      thumb_key: "thumbs/2e5181dc-aaa2-4f12-93e4-39a11e827200.jpg",
      author_display_name: "jjk",
      resolution: "3840×2160",
      duration_seconds: 14.716,
      file_size_bytes: 73860440,
    })
  )
  const url =
    "https://macwall.app/wallpaper/nature/mount-fuji-2e5181dc-aaa2-4f12-93e4-39a11e827200"
  assert.equal(card.title, "Mount \\*Fuji\\*")
  assert.equal(card.url, url)
  assert.deepEqual(
    card.fields.map((f) => [f.name, f.value]),
    [
      ["🏷️ Category", "Nature"],
      ["👤 Creator", "jjk"],
      ["📐 Quality", "4K"],
      ["⏱️ Loop", "0:15"],
      ["💾 Size", "70 MB"],
      ["🔗 Link", `[Open on web](${url})`],
    ]
  )
  assert.ok(card.fields.every((f) => f.inline))
  assert.match(card.image.url, /^https:\/\/cdn\.macwall\.app\/cdn-cgi\/image\/width=1280,height=720,.*format=jpeg.*\/thumbs\/2e5181dc[^/]*\.jpg$/)
})

test("missing details drop out; no credit reads MacWall", () => {
  const card = wallpaperCard(wallpaper(2))
  assert.deepEqual(
    card.fields.map((f) => f.name),
    ["🏷️ Category", "👤 Creator", "🔗 Link"]
  )
  assert.equal(card.fields[1].value, "MacWall")
  assert.equal(qualityLabel("1920x1080"), "1080p")
  assert.equal(qualityLabel("7680x4320"), "8K")
  assert.equal(qualityLabel("junk"), null)
  assert.equal(loopLength(170.04), "2:50")
  assert.equal(loopLength(0), null)
  assert.equal(fileSize(19133950), "18 MB")
})

test("one wallpaper: headline with the ping, the card, then the buttons", () => {
  const [payload, ...rest] = buildWallpaperDropPayloads([wallpaper(1)], {
    roleId: ROLE,
  })
  assert.equal(rest.length, 0)
  assert.equal(payload.username, "MacWall")
  assert.match(payload.content, new RegExp(`^<@&${ROLE}>\n## 🎨 New wallpaper\n`))
  assert.equal(payload.embeds.length, 1)
  assert.deepEqual(
    payload.components[0].components.map((b) => b.url),
    ["https://macwall.app/wallpapers", "https://macwall.app/upload"]
  )
  assert.deepEqual(payload.allowed_mentions, { parse: [], roles: [ROLE] })
})

test("a bulk drop: 10 cards a message and a pointer to the rest", () => {
  const rows = Array.from({ length: 25 }, (_, i) => wallpaper(i))
  const payloads = buildWallpaperDropPayloads(rows, { roleId: "not-an-id" })
  assert.equal(payloads.length, MAX_CARDS_PER_DROP / CARDS_PER_MESSAGE)
  assert.ok(payloads.every((p) => p.embeds.length <= 10))
  assert.match(payloads[0].content, /^## 🎨 25 new wallpapers/)
  assert.doesNotMatch(JSON.stringify(payloads), /<@&/)
  assert.deepEqual(payloads[0].allowed_mentions, { parse: [] })
  assert.equal(payloads[0].components, undefined)
  assert.match(payloads.at(-1).content, /\*\*\+5 more\*\*/)
  assert.ok(payloads.at(-1).components)
  assert.equal(buildWallpaperDropPayloads([]).length, 0)
})

test("the webhook is asked to send the buttons", () => {
  assert.equal(
    webhookUrlWithComponents("https://discord.com/api/webhooks/1/abc"),
    "https://discord.com/api/webhooks/1/abc?with_components=true"
  )
})

test("the marker remembers every id at the newest timestamp", () => {
  const a = wallpaper(1)
  const b = wallpaper(2)
  const c = wallpaper(3, { id: "same-time", created_at: b.created_at })
  const marker = nextPostedMarker(null, [a, b, c])
  assert.equal(marker.at, b.created_at)
  assert.deepEqual(marker.ids.sort(), ["same-time", "wall-2"])
  assert.deepEqual(parsePostedMarker(JSON.stringify(marker)), marker)
  assert.equal(parsePostedMarker("junk"), null)
  assert.equal(nextPostedMarker(marker, []), marker)
})

test("nothing posts twice and a drop waits until it has landed", () => {
  const base = Date.UTC(2026, 11, 14, 10, 0, 0)
  const rows = [wallpaper(0), wallpaper(30), wallpaper(50)]
  const marker = { at: rows[0].created_at, ids: [rows[0].id] }
  // 1 minute after the newest row: still landing.
  assert.deepEqual(wallpapersReadyToPost(rows, marker, base + 110_000), [])
  // 4 minutes later: the two new ones go, oldest first.
  assert.deepEqual(
    wallpapersReadyToPost(rows, marker, base + 290_000).map((r) => r.id),
    ["wall-30", "wall-50"]
  )
  // An upload that never stops still posts its settled rows after 30 minutes.
  const late = wallpaper(59, { created_at: new Date(base + 31 * 60_000).toISOString() })
  assert.deepEqual(
    wallpapersReadyToPost([...rows, late], marker, base + 32 * 60_000).map(
      (r) => r.id
    ),
    ["wall-30", "wall-50"]
  )
})

test("the wallpaper job runs every 3 hours; IndexNow stays once a day", async () => {
  const { cronPathsAt } = await import("../worker/crons.ts")
  const cron = "15 */3 * * *"
  const at = (hour) => Date.UTC(2026, 11, 14, hour, 15)
  assert.deepEqual(cronPathsAt(cron, at(3)), [
    "/api/cron/indexnow",
    "/api/cron/discord-wallpapers",
  ])
  for (const hour of [0, 6, 9, 12, 15, 18, 21]) {
    assert.deepEqual(cronPathsAt(cron, at(hour)), ["/api/cron/discord-wallpapers"])
  }
  assert.deepEqual(cronPathsAt("*/5 * * * *", at(1)), ["/api/cron/checkout-recovery"])
  assert.deepEqual(cronPathsAt("nope", at(1)), [])
})
