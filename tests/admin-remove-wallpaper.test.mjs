import assert from "node:assert/strict"
import fs from "node:fs"
import test from "node:test"
import { loadFunctions } from "./source-harness.mjs"

/** removeAdminWallpaper with the database call recorded, never sent. */
function library(error = null) {
  const calls = []
  const { removeAdminWallpaper } = loadFunctions(
    "lib/admin/wallpapers.ts",
    ["removeAdminWallpaper"],
    {
      REMOVAL_REASON_MAX: 500,
      getSupabaseAdmin: () => ({
        rpc: async (name, args) => {
          calls.push({ name, args })
          return { error }
        },
      }),
    }
  )
  return { calls, removeAdminWallpaper }
}

const { isSameOriginRequest } = loadFunctions("lib/admin/auth.ts", [
  "isSameOriginRequest",
])

const MISTY = {
  id: "misty-lake",
  name: "Misty Lake",
  category: "Nature",
  isListed: true,
}

function route({
  denied = null,
  fails = false,
  refreshFails = false,
  wallpaper = MISTY,
} = {}) {
  const calls = []
  const { POST } = loadFunctions(
    "app/api/admin/wallpapers/[id]/remove/route.ts",
    ["POST"],
    {
      NextResponse: { json: Response.json },
      requireAdminApi: async () => denied,
      isSameOriginRequest,
      console: { error() {} },
      getAdminWallpaper: async () => wallpaper,
      expireWallpaperPages: (w) => calls.push(["expire", w.id]),
      removeAdminWallpaper: async (...args) => {
        if (fails) throw new Error("database down")
        calls.push(["remove", ...args])
      },
      revalidateMarketingCatalog: async () => {
        if (refreshFails) throw new Error("cache down")
        calls.push(["refresh"])
      },
    }
  )
  const send = (body, headers = { "sec-fetch-site": "same-origin" }) =>
    POST(
      new Request("https://example.test/", {
        method: "POST",
        headers,
        body: body === undefined ? "" : JSON.stringify(body),
      }),
      { params: Promise.resolve({ id: "misty-lake" }) }
    )
  return { calls, send }
}

test("a removal hides the wallpaper, rejects its rights and logs the reason", async () => {
  const f = library()
  await f.removeAdminWallpaper("misty-lake", "  Rights holder asked  ")
  assert.deepEqual(f.calls, [
    {
      name: "set_wallpaper_rights_status",
      args: {
        p_wallpaper_id: "misty-lake",
        p_rights_status: "rejected",
        p_listed: false,
        p_notes: "Rights holder asked",
        p_actor: "admin",
      },
    },
  ])
})

test("no reason, no removal; a missing wallpaper reads as one", async () => {
  const empty = library()
  await assert.rejects(empty.removeAdminWallpaper("misty-lake", "  "), /reason/)
  assert.equal(empty.calls.length, 0)
  const gone = library({ message: "wallpaper_not_found" })
  await assert.rejects(
    gone.removeAdminWallpaper("x", "asked"),
    /no longer exists/
  )
})

test("only an admin can remove, and the site refreshes afterwards", async () => {
  const outsider = route({ denied: Response.json({}, { status: 401 }) })
  assert.equal((await outsider.send({ reason: "asked" })).status, 401)
  assert.equal(outsider.calls.length, 0)
  const admin = route()
  for (const body of [undefined, {}, { reason: " " }, { reason: 5 }])
    assert.equal((await admin.send(body)).status, 400)
  assert.equal(admin.calls.length, 0)
  assert.equal((await admin.send({ reason: "asked" })).status, 200)
  // The shared soft refresh first, then only this wallpaper's own pages.
  assert.deepEqual(admin.calls, [
    ["remove", "misty-lake", "asked"],
    ["refresh"],
    ["expire", "misty-lake"],
  ])
  const broken = route({ fails: true })
  assert.equal((await broken.send({ reason: "asked" })).status, 500)
  assert.equal(broken.calls.length, 0)
})

test("a missing or already removed wallpaper is not removed again", async () => {
  for (const [wallpaper, status] of [
    [null, 404],
    [{ ...MISTY, isListed: false }, 409],
  ]) {
    const f = route({ wallpaper })
    assert.equal((await f.send({ reason: "asked" })).status, status)
    assert.equal(f.calls.length, 0)
  }
})

test("the screen says hidden, not taken down, and promises no time", () => {
  const read = (name) =>
    fs
      .readFileSync(`components/admin/wallpapers/${name}`, "utf8")
      .replace(/\s+/g, " ")
  const dialog = read("remove-wallpaper-dialog.tsx")
  assert.match(dialog, /This is not a full takedown/)
  for (const left of [
    /saved pages and lists, old links, search results and Macs that have it/,
    /video and picture stay online at their direct addresses/,
    /uploader isn’t told/,
  ])
    assert.match(dialog, left)
  const editor = read("wallpaper-editor.tsx")
  assert.match(
    editor,
    /Hidden from the catalog.{0,160}old links can still show it/
  )
  const shown = [
    dialog,
    editor,
    read("wallpaper-grid.tsx"),
    read("use-wallpaper-catalog.ts"),
  ]
    .join(" ")
    .replace(/\/\*.*?\*\//g, "")
  assert.doesNotMatch(shown, /Removed? (from|“)|>Removed</)
  assert.doesNotMatch(shown, /no longer lists? it|stop listing it/)
  assert.doesNotMatch(
    dialog.slice(dialog.indexOf("<DialogDescription>")),
    /hour|minute|immediately|everywhere|completely|permanently/i
  )
})

test("a request from anywhere but the admin site is refused", async () => {
  for (const headers of [
    { "sec-fetch-site": "cross-site" },
    { "sec-fetch-site": "same-site" },
    { "sec-fetch-site": "none" },
    { origin: "https://docs.macwall.app", host: "macwall.app" },
    { origin: "null", host: "macwall.app" },
    {},
  ]) {
    const f = route()
    assert.equal((await f.send({ reason: "asked" }, headers)).status, 403)
    assert.equal(f.calls.length, 0, JSON.stringify(headers))
  }
  const older = route()
  const own = { origin: "https://macwall.app", host: "macwall.app" }
  assert.equal((await older.send({ reason: "asked" }, own)).status, 200)
})

test("a failed refresh still reports the removal as done", async () => {
  const f = route({ refreshFails: true })
  const response = await f.send({ reason: "asked" })
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { ok: true, refreshRequested: false })
  assert.deepEqual(f.calls, [["remove", "misty-lake", "asked"]])
})

test("a long reason is cut to what the log keeps", async () => {
  const f = library()
  await f.removeAdminWallpaper("misty-lake", "x".repeat(900))
  assert.equal(f.calls[0].args.p_notes.length, 500)
})

test("one wallpaper at a time, and public pages read listed ones only", () => {
  const route = fs.readFileSync(
    "app/api/admin/wallpapers/[id]/remove/route.ts",
    "utf8"
  )
  assert.doesNotMatch(route, /ids|forEach|r2Delete/)
  const cron = fs.readFileSync(
    "app/api/cron/discord-wallpapers/route.ts",
    "utf8"
  )
  assert.match(cron, /\.eq\("is_publicly_listed", true\)/)
  const fetcher = fs.readFileSync("lib/public-catalog/fetch.ts", "utf8")
  assert.doesNotMatch(fetcher, /SERVICE_ROLE|getSupabaseAdmin/)
})
