import "./alias-hooks.mjs"
import assert from "node:assert/strict"
import test from "node:test"

const categorySeo = await import("../lib/seo/category-seo.ts")
const landing = await import("../lib/seo/landing-pages.ts")
const compare = await import("../lib/seo/compare-pages.ts")
const facts = await import("../lib/seo/comparison-facts.ts")
const site = await import("../lib/macwall-site.ts")

const words = (text) =>
  text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*/g, "")
    .split(/\s+/)
    .filter(Boolean).length

/** A MacWall price as any of the price helpers can print it. */
function macwallPriceStrings() {
  const prices = new Set()
  for (const at of [
    Date.parse("2026-11-06T00:00:00Z"),
    Date.parse("2026-12-03T00:00:00Z"),
  ]) {
    const p = facts.macwallPriceFacts(at)
    for (const value of [p.pro, p.proRegular, p.plus])
      prices.add(value)
  }
  return [...prices]
}

test("category hubs: nine entries, short keyword-first intros, no prices", () => {
  assert.equal(categorySeo.categorySeoEntries.length, 9)
  assert.deepEqual(
    categorySeo.categorySeoEntries.map((entry) => entry.name),
    [...site.macwall.categories]
  )
  for (const entry of categorySeo.categorySeoEntries) {
    // Owner, 2026-12-09: one or two short lines, ranking keywords first.
    const count = words(entry.intro)
    assert.ok(count >= 10 && count <= 40, `${entry.name} intro is ${count} words`)
    assert.match(entry.intro, /^\*\*[^*]+ live wallpapers for Mac/)
    assert.doesNotMatch(entry.intro, /\$\d|₹/)
    // The macOS requirements moved below the grid.
    const body = JSON.stringify(categorySeo.categoryHubSections(entry.name))
    assert.match(body, /macOS 15/)
    assert.match(body, /macOS 26/)
    assert.ok(entry.faq.length >= 2 && entry.faq.length <= 3)
    for (const faq of entry.faq) assert.doesNotMatch(faq.answer, /\$\d/)
    assert.ok(entry.description.length <= 160, `${entry.name} description`)
    assert.ok(categorySeo.categoryCollections(entry.name).length > 0)
  }
  assert.match(categorySeo.categorySeo.Anime.intro, /for Mac and MacBook/)
  assert.equal(categorySeo.categoryDisplayLabel("Others"), "More")
  assert.match(
    categorySeo.galleryIndexSeo.title,
    /^Mac Wallpapers: Catalog of [\d,]+\+ Live Wallpaper Entries$/
  )
})

test("category pages delegate to category-seo and drop the old template", () => {
  const page = landing.wallpaperCategoryPage("Cars", { total: 162 })
  assert.equal(page.title, "Car Live Wallpapers for Mac")
  assert.equal(page.pathname, "/wallpapers/cars")
  assert.match(page.sections[0].text, /^\*\*Car live wallpapers for Mac/)
  assert.doesNotMatch(JSON.stringify(page), /Browse cars/)
  assert.equal(
    landing.wallpaperCategoryPage("Others").headline,
    "More live wallpapers for Mac"
  )
})

test("/download names no MacWall price and links the getting-started docs", () => {
  const text = JSON.stringify({ ...landing.downloadPage })
  for (const price of macwallPriceStrings())
    assert.ok(!text.includes(price), price)
  for (const path of [
    "/docs/install-macwall",
    "/docs/set-a-live-wallpaper",
    "/docs/troubleshooting",
    "/docs/license-and-activation",
  ]) {
    assert.ok(text.includes(path), path)
  }
})

test("comparison FAQs never quote a MacWall price; bodies follow the sale calendar", () => {
  const pages = [
    landing.wallpaperEngineAlternativePage,
    landing.macwallVsBackdropPage,
    landing.macwallVsWallspacePage,
    landing.macwallVsWallperPage,
    landing.livelyWallpaperMacPage,
    landing.screenSaverMacPage,
    compare.twentyFourHourWallpaperPage,
    compare.plashAlternativePage,
    compare.dynamicWallpaperClubPage,
    compare.iwallpaperAlternativePage,
    compare.compareIndexPage,
  ]
  // $12.99 (Wallspace Pro) and $4.99 (Wallpaper Engine) are also competitor
  // prices, quoted with their sources.
  const competitorPrices = new Set(["$12.99", "$4.99"])
  const macwallOnly = macwallPriceStrings().filter(
    (price) => !competitorPrices.has(price)
  )
  for (const page of pages) {
    for (const faq of page.faq ?? []) {
      for (const price of macwallOnly) {
        assert.ok(
          !faq.answer.includes(price),
          `${page.pathname}: ${faq.question}`
        )
      }
    }
  }

  const during = facts.macwallPriceFacts(Date.parse("2026-11-20T00:00:00Z"))
  const after = facts.macwallPriceFacts(Date.parse("2026-12-03T00:00:00Z"))
  assert.equal(during.onSale, true)
  assert.match(during.summary, /regular \$12\.99/)
  assert.equal(after.onSale, false)
  assert.ok(after.summary.startsWith("$12.99 one-time for 3 Macs"))
})

test("comparison pages cite dated sources and carry real dates", () => {
  for (const page of compare.comparisonPages) {
    const sources = facts.pageCitations(page.sections)
    assert.ok(sources.length > 0, `${page.pathname} has a Sources list`)
    for (const source of sources) assert.match(source.url, /^https:\/\//)
    assert.match(page.publishedAt ?? "", /^\d{4}-\d{2}-\d{2}$/, page.pathname)
    assert.match(page.updatedAt ?? "", /^\d{4}-\d{2}-\d{2}$/, page.pathname)
    assert.match(
      JSON.stringify(page.sections),
      /accessed \d{1,2} [A-Z][a-z]+ \d{4}/
    )
  }
  assert.ok(
    landing.wallpaperEngineAlternativePage.title.includes(
      facts.comparisonTitleYear(
        landing.wallpaperEngineAlternativePage.updatedAt
      )
    )
  )
  const lively = compare
    .macWallpaperApps()
    .find((app) => app.name === "Lively Wallpaper")
  assert.equal(lively.platforms, "Windows 10 (1903+) and 11; no Mac version")
})

test("the Wallper comparison is listed on /compare and says where Wallper is stronger", () => {
  const page = landing.macwallVsWallperPage
  assert.ok(compare.comparisonPages.includes(page))
  assert.ok(page.description.length >= 110 && page.description.length <= 160)
  const wallper = compare
    .macWallpaperApps()
    .find((app) => app.name === "Wallper")
  assert.equal(wallper.comparePath, page.pathname)
  const index = compare.compareIndexPage
  assert.ok(JSON.stringify(index.sections).includes(`](${page.pathname})`))
  assert.ok(index.title.includes(`${compare.macWallpaperApps().length} Compared`))

  const body = JSON.stringify(page.sections)
  assert.match(body, /Pick Wallper if/)
  assert.match(body, /longer trial, the larger library/)
  assert.match(body, /macOS 14\.6/)
  // Wallper shows synced lyrics too, so they are not MacWall's alone.
  assert.match(body, /Both apps can show synced lyrics/)
})

test("every comparison page is in the sitemap and has a Markdown version", async () => {
  const { createJiti } = await import("jiti")
  const { fileURLToPath } = await import("node:url")
  const jiti = createJiti(import.meta.url, {
    alias: {
      "@": fileURLToPath(new URL("..", import.meta.url)),
      "server-only": fileURLToPath(
        new URL("../node_modules/server-only/empty.js", import.meta.url)
      ),
    },
  })
  const { indexableMarketingPaths } = await jiti.import("../lib/seo/routes.ts")
  const { siteMarkdownDocuments } = await jiti.import(
    "../lib/ai/site-content.ts"
  )
  const paths = indexableMarketingPaths()
  const documents = new Set(siteMarkdownDocuments().map((doc) => doc.path))
  for (const page of compare.comparisonPages) {
    assert.ok(paths.includes(page.pathname), `${page.pathname}: sitemap`)
    assert.ok(documents.has(page.pathname), `${page.pathname}: Markdown`)
  }
})
