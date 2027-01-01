import assert from "node:assert/strict"
import test from "node:test"
import { isHtmlOnlyPage } from "../lib/http/markdown-negotiation.ts"
import {
  wallpaperHold,
  wallpaperSlugHold,
} from "../lib/seo/wallpaper-indexing.ts"
import { loadFunctions } from "./source-harness.mjs"

const checker = "scripts/seo-check.mjs"

test("SEO check reads the paid offer's starting price and keeps the trial separate", () => {
  const { offerPrice } = loadFunctions(checker, ["typesOf", "offerPrice"])
  assert.equal(offerPrice({ "@type": "Offer", price: "0" }), "0")
  assert.equal(
    offerPrice({ "@type": "AggregateOffer", lowPrice: "9", highPrice: "90" }),
    "9"
  )
  assert.equal(offerPrice({ "@type": "AggregateOffer", price: "9" }), undefined)
})

test("SEO check finds legacy UUIDs beyond the newest uploads", () => {
  const id = "918d4150-36a6-4bab-aead-172e566fd0c9"
  const path = `/wallpaper/space/stars-${id}`
  const { uuidWallpaper } = loadFunctions(checker, ["uuidWallpaper"], {
    detailPaths: ["/wallpaper/others/sunset-918d4150", path],
  })
  assert.deepEqual(uuidWallpaper(), { id, path })
})

test("SEO check follows section redirects and catches a missing target", async () => {
  const failures = []
  let html = '<section id="crawlers"></section>'
  const { expectRedirect } = loadFunctions(
    checker,
    ["sitePath", "expectRedirect"],
    {
      origin: "https://example.org",
      fail: (_, path, reason) => failures.push({ path, reason }),
      request: async (path) =>
        path === "/crawlers"
          ? new Response(null, {
              status: 308,
              headers: { location: "/ai-info#crawlers" },
            })
          : new Response(html),
    }
  )
  await expectRedirect("/crawlers", "/ai-info#crawlers")
  assert.deepEqual(failures, [])
  html = '<section id="other"></section>'
  await expectRedirect("/crawlers", "/ai-info#crawlers")
  assert.match(failures[0].reason, /missing destination section/)
})

test("only the HTML-only form may omit its twin and it must still return 200", async () => {
  const problems = []
  let status = 200
  const { checkMarkdownTwin } = loadFunctions(
    checker,
    ["link", "checkMarkdownTwin"],
    {
      isHtmlOnlyPage,
      request: async () =>
        new Response("", { status, headers: { "content-type": "text/html" } }),
    }
  )
  await checkMarkdownTwin("/upload", "", problems)
  assert.deepEqual(problems, [])
  status = 404
  await checkMarkdownTwin("/upload", "", problems)
  assert.match(problems.pop(), /HTML fallback/)
  await checkMarkdownTwin("/blog", "", problems)
  assert.match(problems.pop(), /no rel=alternate/)
})

test("social images use the preview build while CDN images keep their origin", () => {
  const { socialImageTarget } = loadFunctions(
    checker,
    ["sitePath", "isOwnUrl", "socialImageTarget"],
    { origin: "http://localhost:3000", CANONICAL_ORIGIN: "https://macwall.app" }
  )
  const path = "/blog/thumbs/example-og.jpg?v=2"
  assert.equal(socialImageTarget("https://macwall.app" + path), path)
  const cdn = "https://cdn.macwall.app" + path
  assert.equal(socialImageTarget(cdn), cdn)
})

test("SEO check reads ready-made previews and wants byte ranges from our own files", () => {
  const mediaUrls = new Map()
  const failures = []
  const globals = {
    origin: "http://localhost:3000",
    CANONICAL_ORIGIN: "https://macwall.app",
    mediaUrls,
    walkJson: () => {},
    fail: (...args) => failures.push(args),
  }
  const { collectMedia, needsByteRanges } = loadFunctions(
    checker,
    ["collectMedia", "isOwnUrl", "needsByteRanges"],
    globals
  )
  const page = "/wallpaper/anime/gojo-close-up"
  const rail =
    "https://cdn.macwall.app/cdn-cgi/media/mode=video/videos/other.mp4"
  collectMedia(
    page,
    `<video src="/previews/gojo-close-up.mp4"></video><video src="${rail}"></video>`,
    []
  )
  assert.deepEqual([...mediaUrls], [["/previews/gojo-close-up.mp4", page]])
  assert.deepEqual(failures, [])
  assert.equal(needsByteRanges("/previews/gojo-close-up.mp4"), true)
  assert.equal(needsByteRanges("https://macwall.app/media/home/a.mp4"), true)
  assert.equal(needsByteRanges(rail), false)
})

test("SEO check wants one of each search tag, inside the head", () => {
  const { headTagProblems } = loadFunctions(checker, [
    "decode",
    "tagsOf",
    "splitHead",
    "attribute",
    "headTagProblems",
  ])
  const tags =
    '<title>A</title><meta content="B" name="description"/><link href="https://macwall.app/a" rel="canonical"/><meta name="robots" content="index"/>'
  const page = (head, body = "") =>
    `<!doctype html><html lang="en"><head>${head}</head><body>${body}</body></html>`
  assert.deepEqual(headTagProblems(page(tags), false), [])
  // A drawing's own title and a script that mentions </head> don't count.
  assert.deepEqual(
    headTagProblems(
      page(
        `<script>"</head>"</script>${tags}`,
        "<svg><title>Icon</title></svg>"
      ),
      false
    ),
    []
  )
  assert.deepEqual(headTagProblems(page("", tags), false), [
    "after </head>: title, description, canonical, robots",
  ])
  assert.deepEqual(
    headTagProblems(page(`${tags}<title>Again</title>`), false),
    ["2 title tags, not one"]
  )
  const bare = '<title>A</title><meta name="description" content="B">'
  assert.deepEqual(headTagProblems(page(bare), true), [])
  assert.deepEqual(headTagProblems(page(bare), false), ["no canonical tag"])
})

test("SEO check finds snippet limits, a second canonical and missing basics", () => {
  const names = [
    "decode",
    "tagsOf",
    "link",
    "splitHead",
    "attribute",
    "snippetProblems",
    "canonicalHeaderProblems",
    "basicsProblems",
  ]
  const check = loadFunctions(checker, names)
  const robots = (content, name = "robots") =>
    `<meta name="${name}" content="${content}">`
  const open = robots("index, follow, max-snippet:-1")
  assert.deepEqual(check.snippetProblems(open, ""), [])
  assert.deepEqual(check.snippetProblems(open, "nosnippet"), [
    "X-Robots-Tag: nosnippet",
  ])
  assert.deepEqual(check.snippetProblems(robots("max-snippet:20"), ""), [
    "robots: max-snippet:20",
  ])
  assert.equal(
    check.snippetProblems(open + robots("noindex", "bingbot"), "").length,
    1
  )
  // A page held on purpose says so everywhere.
  assert.deepEqual(
    check.snippetProblems(robots("noindex, follow"), "noindex, follow"),
    []
  )

  const page = '<link rel="canonical" href="https://macwall.app/a">'
  const preconnect = "<https://cdn.macwall.app>; rel=preconnect"
  assert.deepEqual(check.canonicalHeaderProblems(page, preconnect), [])
  assert.deepEqual(check.canonicalHeaderProblems(page, null), [])
  assert.equal(
    check.canonicalHeaderProblems(
      page,
      `${preconnect}, <https://macwall.app/b>; rel="canonical"`
    ).length,
    1
  )

  const good =
    '<html lang="en"><meta charSet="utf-8"><meta name="viewport" content="width=device-width">'
  assert.deepEqual(check.basicsProblems(good), [])
  assert.equal(
    check.basicsProblems('<html><meta http-equiv="refresh" content="0">')
      .length,
    4
  )
})

test("SEO check flags insecure resources and test hosts, not outside links", () => {
  const { ownUrlProblems } = loadFunctions(
    checker,
    ["decode", "splitHead", "attribute", "isOwnUrl", "ownUrlProblems"],
    { origin: "http://localhost:3000", CANONICAL_ORIGIN: "https://macwall.app" }
  )
  assert.deepEqual(
    ownUrlProblems(
      '<a href="http://example.org/">x</a><img src="http://localhost:3000/a.jpg"><a href="/b">b</a>'
    ),
    []
  )
  for (const bad of [
    '<img src="http://example.org/a.jpg">',
    '<a href="http://macwall.app/pricing">x</a>',
    '<a href="http://localhost:4000/">x</a>',
    '<a href="https://macwall.example.workers.dev/">x</a>',
  ])
    assert.equal(ownUrlProblems(bad).length, 1, bad)
})

test("SEO check compares FAQ data with what the page shows", () => {
  const { faqProblems } = loadFunctions(checker, [
    "decode",
    "textOf",
    "plainText",
    "walkJson",
    "typesOf",
    "faqProblems",
  ])
  const faq = (name, text) => [
    {
      "@type": "FAQPage",
      mainEntity: [{ "@type": "Question", name, acceptedAnswer: { text } }],
    },
  ]
  const html = "<h3>Is it paid?</h3><p>Yes. It costs <b>₹499</b> once.</p>"
  assert.deepEqual(
    faqProblems(html, faq("Is it paid?", "Yes. It costs $12.99 once.")),
    []
  )
  assert.equal(faqProblems(html, faq("Is it new?", "Yes.")).length, 1)
  assert.equal(faqProblems(html, faq("Is it paid?", "No, never.")).length, 1)
})

test("SEO check reads robots.txt as a crawler does", () => {
  const { robotsAllows } = loadFunctions(checker, ["robotsAllows"])
  const text = [
    "User-agent: *",
    "Disallow: /",
    "",
    "User-Agent: Googlebot",
    "User-Agent: Bingbot",
    "Allow: /",
    "Disallow: /md/",
    "Disallow: /open$",
    "Disallow: /*.zip",
  ].join("\n")
  assert.equal(robotsAllows(text, "Bingbot", "/pricing"), true)
  assert.equal(robotsAllows(text, "Googlebot", "/md/pricing"), false)
  assert.equal(robotsAllows(text, "Googlebot", "/open"), false)
  assert.equal(robotsAllows(text, "Googlebot", "/openapi.json"), true)
  assert.equal(robotsAllows(text, "Googlebot", "/a/b.zip"), false)
  assert.equal(robotsAllows(text, "PerplexityBot", "/pricing"), false)
  assert.equal(robotsAllows("", "Googlebot", "/"), true)
})

test("SEO check reads the sitemap files' limits and dates", () => {
  const { sitemapFileProblems } = loadFunctions(checker, [
    "sitemapFileProblems",
  ])
  const now = Date.parse("2026-12-26T12:00:00Z")
  const file = (entries, bytes = 100) => [{ path: "/s.xml", bytes, entries }]
  const entry = (loc, lastmod = "2026-12-24") => ({ loc, lastmod })
  assert.deepEqual(
    sitemapFileProblems(file([entry("/a"), entry("/b")]), now),
    []
  )
  assert.match(
    sitemapFileProblems(file([entry("/a"), entry("/a")]), now)[0],
    /twice/
  )
  assert.match(
    sitemapFileProblems(file([{ loc: "/a" }]), now)[0],
    /no readable/
  )
  assert.match(
    sitemapFileProblems(file([entry("/a", "2027-02-01")]), now)[0],
    /future/
  )
  assert.match(sitemapFileProblems(file([], 60 * 1024 * 1024), now)[0], /50 MB/)
})

test("SEO check holds people the URL doesn't name, through the catalog record", () => {
  const { heldPaths } = loadFunctions(checker, ["heldPaths"], {
    wallpaperHold,
    wallpaperSlugHold,
  })
  const byName = "/wallpaper/others/wallpaper-001"
  const bySlug = "/wallpaper/others/leo-messi"
  const other = "/wallpaper/cars/tesla-roadster"
  const held = heldPaths(
    [byName, bySlug, other],
    [
      { path: byName, name: "Ronaldo Red Neon", tags: [], category: "Others" },
      {
        path: other,
        name: "Tesla Roadster",
        tags: ["elon-musk"],
        category: "Cars",
      },
    ]
  )
  assert.deepEqual([...held.keys()].sort(), [bySlug, byName])
})

test("SEO check collects this site's links from the page body", () => {
  const pageLinks = new Map()
  const { collectLinks } = loadFunctions(
    checker,
    [
      "decode",
      "tagsOf",
      "splitHead",
      "attribute",
      "sitePath",
      "isOwnUrl",
      "isCheckableLink",
      "collectLinks",
    ],
    {
      origin: "http://localhost:3000",
      CANONICAL_ORIGIN: "https://macwall.app",
      NEVER_FETCH: [],
      pageLinks,
    }
  )
  collectLinks(
    "/a",
    '<head></head><a href="/b#part">b</a><a href="https://macwall.app/c">c</a><a href="#top">t</a><a href="https://example.org/d">d</a><a href="/checkout">buy</a>'
  )
  assert.deepEqual(
    [...pageLinks],
    [
      ["/b", "/a"],
      ["/c", "/a"],
    ]
  )
})

test("SEO check never follows links that act on a click", () => {
  const { isCheckableLink } = loadFunctions(checker, ["isCheckableLink"], {
    NEVER_FETCH: [/^\/download\/latest/, /^\/api\/installers\//],
  })
  for (const path of ["/blog/a", "/openapi.json", "/wallpaper/cars/a"])
    assert.equal(isCheckableLink(path), true, path)
  for (const path of [
    "/download/latest",
    "/checkout?plan=pro",
    "/api/checkout/x",
    "/open?id=1",
    "/admin",
  ])
    assert.equal(isCheckableLink(path), false, path)
})

test("SEO check refuses a catalog list that is mostly missing", async () => {
  const recordsFrom = (list) =>
    loadFunctions(checker, ["catalogRecords"], {
      pool: (items, work) => Promise.all(items.map(work)),
      request: async (path) => ({
        status: 200,
        json: async () =>
          path === "/api/catalog/paths"
            ? { byId: { a: "/wallpaper/cars/a", b: "/wallpaper/cars/b" } }
            : list(Number(path.match(/page=(\d+)/)[1])),
      }),
    }).catalogRecords()
  const page = (ids, total = 2) => ({
    wallpapers: ids.map((id) => ({ id })),
    total,
    limit: 1,
  })
  const records = await recordsFrom((n) => page([n === 1 ? "a" : "b"]))
  assert.deepEqual(
    [...records].map((record) => record.path),
    ["/wallpaper/cars/a", "/wallpaper/cars/b"]
  )
  await assert.rejects(
    recordsFrom((n) => page(n === 1 ? ["a"] : [])),
    /1 of 2/
  )
  await assert.rejects(recordsFrom(() => ({ wallpapers: [{ id: "a" }] })))
})

/** Runs `sitemapCoverage` on made-up wallpapers; `noindex` lists page paths. */
function coverage(records, listed, noindex = []) {
  const now = Date.parse("2027-01-02T00:00:00Z")
  const asked = []
  const { sitemapCoverage } = loadFunctions(checker, ["sitemapCoverage"], {
    wallpaperHold,
    SITEMAP_LAG_MS: 24 * 60 * 60 * 1000,
    MAX_UNEXPLAINED: 3,
    pool: (items, fn) => Promise.all(items.map(fn)),
  })
  const answersNoindex = async (path) => {
    asked.push(path)
    return noindex.includes(path)
  }
  return sitemapCoverage(
    records.map(([slug, createdAt = "2026-10-01T00:00:00Z", tags = []]) => ({
      path: `/wallpaper/nature/${slug}`,
      name: "Rain",
      category: "Nature",
      tags,
      createdAt,
    })),
    new Set(listed.map((slug) => `/wallpaper/nature/${slug}`)),
    now,
    answersNoindex
  ).then((result) => ({ ...result, asked }))
}

test("SEO check accounts for every catalog wallpaper the sitemap leaves out", async () => {
  const { counts, missing, asked } = await coverage(
    [
      ["rain"],
      ["copied-rain-moewalls-com"],
      ["tagged-rain", undefined, ["Messi"]],
      ["plain"],
      ["new-rain", "2027-01-01T12:00:00Z"],
    ],
    ["rain"],
    ["/wallpaper/nature/plain"]
  )
  assert.deepEqual(counts, { listed: 1, held: 2, noindex: 1, recent: 1 })
  assert.deepEqual(missing, [])
  assert.deepEqual(asked, ["/wallpaper/nature/plain"])
})

test("SEO check fails for one indexable wallpaper missing from the sitemap", async () => {
  const day = "2026-12-31T23:59:59Z"
  for (const created of [undefined, day, "not a date", null]) {
    const { missing } = await coverage([["rain"], ["lost", created]], ["rain"])
    assert.deepEqual(missing, ["/wallpaper/nature/lost"], String(created))
  }
})

test("SEO check reports an empty sitemap without fetching every page", async () => {
  const { missing, asked } = await coverage(
    [["a"], ["b"], ["c"], ["d"]],
    [],
    ["/wallpaper/nature/a"]
  )
  assert.equal(missing.length, 4)
  assert.deepEqual(asked, [])
})
