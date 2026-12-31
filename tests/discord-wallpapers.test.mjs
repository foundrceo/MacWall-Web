import "./alias-hooks.mjs"

import assert from "node:assert/strict"
import test from "node:test"

const {
  CARDS_PER_MESSAGE,
  IS_COMPONENTS_V2,
  MAX_CARDS_PER_DROP,
  MAX_COMPONENTS,
  buildWallpaperDropPayloads,
  countComponents,
  loopLength,
  nextPostedMarker,
  parsePostedMarker,
  qualityLabel,
  wallpaperRow,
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

test("a row: linked name, one line of facts, credit, small poster", () => {
  const row = wallpaperRow(
    wallpaper(1, {
      id: "2e5181dc-aaa2-4f12-93e4-39a11e827200",
      name: "Mount *Fuji*",
      category: "Nature",
      thumb_key: "thumbs/2e5181dc-aaa2-4f12-93e4-39a11e827200.jpg",
      author_display_name: "jjk",
      resolution: "3840×2160",
      duration_seconds: 14.716,
    })
  )
  const url =
    "https://macwall.app/wallpaper/nature/mount-fuji-2e5181dc-aaa2-4f12-93e4-39a11e827200"
  assert.equal(row.type, 9)
  assert.equal(
    row.components[0].content,
    `**[Mount \\*Fuji\\*](${url})**\nNature · 4K · 15s loop\n-# by jjk`
  )
  assert.equal(row.accessory.type, 11)
  assert.match(row.accessory.media.url, /^https:\/\/cdn\.macwall\.app\/cdn-cgi\/image\/width=1280,height=720,.*format=jpeg.*\/thumbs\/2e5181dc[^/]*\.jpg$/)
})

test("missing facts drop out of the line", () => {
  assert.equal(
    wallpaperRow(wallpaper(2)).components[0].content,
    "**[Wall 2](https://macwall.app/wallpaper/anime/wall-2)**\nAnime"
  )
  assert.equal(qualityLabel("1920x1080"), "1080p")
  assert.equal(qualityLabel("7680x4320"), "8K")
  assert.equal(qualityLabel("junk"), null)
  assert.equal(loopLength(170.04), "2m 50s loop")
  assert.equal(loopLength(120), "2m loop")
  assert.equal(loopLength(0), null)
})

test("one drop is one card: headline and ping, rows, then the buttons", () => {
  const [payload, ...rest] = buildWallpaperDropPayloads(
    [wallpaper(1), wallpaper(2)],
    { roleId: ROLE }
  )
  assert.equal(rest.length, 0)
  assert.equal(payload.username, "MacWall")
  assert.equal(payload.flags, IS_COMPONENTS_V2)
  assert.equal(payload.components.length, 1)
  const card = payload.components[0]
  assert.equal(card.type, 17)
  assert.match(card.components[0].content, new RegExp(`^<@&${ROLE}>\n## 🎨 2 new wallpapers\n`))
  assert.equal(card.components.filter((c) => c.type === 9).length, 2)
  assert.deepEqual(
    card.components.at(-1).components.map((b) => b.url),
    ["https://macwall.app/wallpapers", "https://macwall.app/upload"]
  )
  assert.deepEqual(payload.allowed_mentions, { parse: [], roles: [ROLE] })
})

test("a bulk drop stays inside Discord's limits and points to the rest", () => {
  const rows = Array.from({ length: 25 }, (_, i) => wallpaper(i))
  const payloads = buildWallpaperDropPayloads(rows, { roleId: "not-an-id" })
  assert.equal(payloads.length, MAX_CARDS_PER_DROP / CARDS_PER_MESSAGE)
  for (const payload of payloads) {
    assert.ok(countComponents(payload.components) <= MAX_COMPONENTS)
  }
  assert.match(payloads[0].components[0].components[0].content, /^## 🎨 25 new wallpapers/)
  assert.doesNotMatch(JSON.stringify(payloads), /<@&/)
  assert.match(JSON.stringify(payloads.at(-1)), /\*\*\+9 more\*\*/)
  assert.doesNotMatch(JSON.stringify(payloads[0]), /Upload yours/)
  assert.equal(buildWallpaperDropPayloads([]).length, 0)
})

test("the webhook is asked to send components", () => {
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
  assert.deepEqual(cronPathsAt("*/5 * * * *", at(1)), [
    "/api/cron/checkout-recovery",
    "/api/cron/discord-welcome",
    "/api/cron/removed-wallpapers",
  ])
  assert.deepEqual(cronPathsAt("nope", at(1)), [])
})
