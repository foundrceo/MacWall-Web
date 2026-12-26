#!/usr/bin/env node
/**
 * Checks the site's written pages before they go out: every blog article,
 * commercial page and tool page. Read-only and offline: it loads the same
 * content modules the site renders, so no build or server is needed.
 *
 * Usage:
 *   npm run content:check                          every page
 *   npm run content:check -- --since=2026-12-20    pages dated since then
 *   npm run content:check -- --only=/blog/a,/b     just these pages
 *
 *   --details=N   lines printed per check (default 15, 0 = all)
 *
 * Exits 1 when a page breaks a blocking rule (FAIL); notes never stop a
 * batch. A batch is always compared with the whole site for repeated titles,
 * search phrases and text.
 *
 * What it can't see: text written in a page's own component rather than its
 * content module (parts of /, /pricing, /bend and /affiliate, which are read
 * from their Markdown twins), whether a wallpaper page still exists, whether
 * a source still says what the copy claims, and whether a test took place.
 * Prices are read as they are outside a sale, so a price the site's helpers
 * put in during a sale isn't reported, and one typed by hand is.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { createJiti } from "jiti"
import {
  matchRedirect,
  requestContextFromRequest,
} from "vinext/config/config-matchers"
import {
  RULES,
  calendarDay,
  checkContent,
  isChecked,
  substance,
} from "./lib-content-check.mjs"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const flag = (name) =>
  process.argv.find((arg) => arg.startsWith(`--${name}=`))?.split("=")[1]
const since = flag("since")
const only = flag("only")?.split(",").filter(Boolean)
const details = Number(flag("details") ?? 15) || Infinity
if (since !== undefined && !calendarDay(since)) {
  console.error(`--since=${since} is not a date like 2026-12-20.`)
  process.exit(1)
}
if (only?.length === 0) {
  console.error("--only= names no page.")
  process.exit(1)
}

// Site modules, loaded as TypeScript with the project's `@/` alias.
const jiti = createJiti(import.meta.url, {
  alias: {
    "@": root,
    "server-only": join(root, "node_modules/server-only/empty.js"),
  },
})
const load = (path) => jiti.import(join(root, path))
const source = (path) => readFileSync(join(root, path), "utf8")

// Read everything at the last moment no sale ran, so the price helpers give
// regular prices and any other amount in the copy was typed there.
const realNow = Date.now
const today = new Date(realNow()).toISOString().slice(0, 10)
const { anySiteSaleLive } = await load("lib/sale.shared.ts")
let quiet = realNow()
while (anySiteSaleLive(quiet)) quiet -= 6 * 60 * 60 * 1000
Date.now = () => quiet

const [
  { blogArticles },
  { blogCoverAlt },
  { blogTilePoster },
  landing,
  { comparisonPages, compareIndexPage, macWallpaperApps },
  { macwallPriceFacts },
  { macwallPricingCopy },
  toolModule,
  { findMarkdownDocument, siteMarkdownDocuments },
  { displayPageDefs, displayPagePath, macbookHubDef, displayIndexDef },
  collections,
  { categorySeoEntries, galleryIndexSeo },
  { docsPages },
  { faqHubPage, getAllFaqSlugs },
  { indexableMarketingPaths },
  { default: nextConfig },
] = await Promise.all(
  [
    "lib/blog/index.ts",
    "lib/blog/cover-alt.ts",
    "lib/blog/tile-media.ts",
    "lib/seo/landing-pages.ts",
    "lib/seo/compare-pages.ts",
    "lib/seo/comparison-facts.ts",
    "lib/macwall-pricing-copy.ts",
    "lib/tools/tools.ts",
    "lib/ai/site-content.ts",
    "lib/seo/display-pages.ts",
    "lib/seo/wallpaper-collections.ts",
    "lib/seo/category-seo.ts",
    "lib/docs/pages.ts",
    "lib/faq/answers.ts",
    "lib/seo/routes.ts",
    "next.config.mjs",
  ].map(load)
)

/** The parts of a page this check reads, fixed now while the clock is quiet. */
const take = (page, extra) => ({
  path: page.pathname,
  title: page.title,
  headline: page.headline,
  description: page.description,
  keywords: page.keywords ?? [],
  sections: page.sections ?? [],
  faq: page.faq ?? [],
  publishedAt: page.publishedAt,
  updatedAt: page.updatedAt,
  ...extra,
})

const hasCta = (file) =>
  /<(ArticleCta|LandingCta|CtaBand|GetMacWall|ComparisonArticle)\b|href="\/download"|primaryCta/.test(
    source(file)
  )

/** A page whose copy only exists as a component, read from its Markdown twin. */
async function twin(path, extra) {
  const markdown = await findMarkdownDocument(path).render()
  const [, front, body] = markdown.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
  const sections = []
  const faq = []
  let headline = ""
  let inFaq = false
  const chunks = body
    .split(/\n---\n\s*Source: /)[0]
    .split(/\n{2,}/)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
  for (const chunk of chunks) {
    const lines = chunk.split("\n")
    if (chunk.startsWith("# ")) headline = chunk.slice(2)
    else if (chunk === "## Frequently asked questions") inFaq = true
    else if (inFaq && chunk.startsWith("### "))
      faq.push({ question: chunk.slice(4), answer: "" })
    else if (inFaq) {
      const last = faq.at(-1)
      last.answer = `${last.answer} ${chunk}`.trim()
    } else if (chunk.startsWith("## "))
      sections.push({ type: "h2", text: chunk.slice(3) })
    else if (chunk.startsWith("### "))
      sections.push({ type: "h3", text: chunk.slice(4) })
    else if (chunk.startsWith("|")) {
      const [columns, , ...rows] = lines.map((line) =>
        line
          .replace(/^\| ?| ?\|$/g, "")
          .split(/(?<!\\)\s*\|\s*/)
          .map((cell) => cell.replace(/\\\|/g, "|"))
      )
      sections.push({ type: "table", columns, rows })
    } else if (chunk.startsWith("- "))
      sections.push({ type: "ul", items: lines.map((line) => line.slice(2)) })
    else if (/^\d+\. /.test(chunk))
      sections.push({
        type: "ol",
        items: lines.map((line) => line.replace(/^\d+\. /, "")),
      })
    else sections.push({ type: "p", text: chunk })
  }
  const field = (name) =>
    front.match(new RegExp(`^${name}: "(.*)"$`, "m"))?.[1].replace(/\\"/g, '"')
  const description = field("description") ?? ""
  // seoPageToMarkdown repeats the description under the heading.
  if (sections.length > 1 && sections[0].text === description) sections.shift()
  return {
    path,
    title: field("title"),
    headline,
    description,
    keywords: [...front.matchAll(/^ {2}- "(.*)"$/gm)].map((match) => match[1]),
    sections,
    faq,
    partial: true,
    publishedAt: field("published"),
    updatedAt: field("updated"),
    ...extra,
  }
}

const ARTICLE_TEMPLATE = "app/(product)/blog/[slug]/page.tsx"
const TOOL_TEMPLATE = "app/(product)/tools/[slug]/page.tsx"
const pageFile = (path) => `app/(product)${path === "/" ? "" : path}/page.tsx`

const articleCta = hasCta(ARTICLE_TEMPLATE)
const articles = blogArticles.map((article) =>
  take(article, {
    kind: "article",
    comparison: article.category === "comparisons",
    templateCta: articleCta,
    images: [
      {
        src: blogTilePoster(article.slug, article.category, "tile"),
        alt: blogCoverAlt[article.slug],
      },
    ],
  })
)

const commercialPages = [
  landing.downloadPage,
  landing.screenSaverMacPage,
  compareIndexPage,
  ...comparisonPages,
]
const commercial = [
  await twin("/", { kind: "commercial" }),
  await twin("/pricing", {
    kind: "commercial",
    title: macwallPricingCopy.pageTitle,
  }),
  await twin("/bend", {
    kind: "commercial",
    title: source(pageFile("/bend")).match(/^ {2}title: "(.+)",$/m)?.[1],
  }),
  ...(findMarkdownDocument("/affiliate")
    ? [await twin("/affiliate", { kind: "commercial" })]
    : []),
  ...[
    ...new Map(commercialPages.map((page) => [page.pathname, page])).values(),
  ].map((page) => take(page, { kind: "commercial" })),
].map((page) => ({
  ...page,
  comparison: /^\/(alternatives|compare)(\/|$)/.test(page.path),
  templateCta: hasCta(pageFile(page.path)),
}))

const TOOL_SHARED_HEADINGS = new Set([
  "Native resolution of every Mac",
  "Live wallpapers for each screen",
])
const { tools, toolSeoPage, toolsHubPage, TOOLS_SHARED_FACTS, TOOLS_HUB_FAQ } =
  toolModule
const toolCta = hasCta(TOOL_TEMPLATE)
const toolPages = [
  // The hub's words live beside its page record, not in `sections`.
  take(
    {
      ...toolsHubPage,
      sections: [
        { type: "p", text: toolsHubPage.description },
        {
          type: "ul",
          items: tools.map(
            (tool) => `[${tool.name}](${tool.pathname}): ${tool.summary}`
          ),
        },
        {
          type: "ul",
          items: TOOLS_SHARED_FACTS.map(
            (fact) => `**${fact.label}**: ${fact.value}`
          ),
        },
      ],
      faq: TOOLS_HUB_FAQ,
    },
    { kind: "tool", templateCta: hasCta(pageFile("/tools")) }
  ),
  ...tools.map((tool) => {
    const page = toolSeoPage(tool)
    const shared = page.sections.findIndex(
      (block) => block.type === "h2" && TOOL_SHARED_HEADINGS.has(block.text)
    )
    return take(page, {
      kind: "tool",
      templateCta: toolCta,
      ...(shared < 0 ? {} : { sharedFrom: shared }),
    })
  }),
]

const listing = (path, page) =>
  take({ ...page, sections: [], faq: [], pathname: path }, { kind: "listing" })
const listings = [
  listing("/wallpapers", galleryIndexSeo),
  listing("/faq", faqHubPage),
  ...categorySeoEntries.map((entry) =>
    listing(`/wallpapers/${entry.slug}`, entry)
  ),
  ...collections.wallpaperCollections
    .filter(collections.collectionPublishable)
    .map((entry) =>
      listing(collections.wallpaperCollectionPath(entry.slug), entry)
    ),
  ...displayPageDefs.map((entry) =>
    listing(displayPagePath(entry.slug), entry)
  ),
  listing("/wallpapers/macbook", macbookHubDef),
  listing("/wallpapers/display", displayIndexDef),
  ...docsPages.map((page) => listing(page.pathname, page)),
]

const pages = [...articles, ...commercial, ...toolPages, ...listings]

// ---------------------------------------------------------------------------
// What exists on the site
// ---------------------------------------------------------------------------

/** Static routes in app/: folders without a [param], route groups removed. */
function staticRoutes(dir = "app", route = "") {
  return readdirSync(join(root, dir), { withFileTypes: true }).flatMap(
    (entry) => {
      if (entry.isDirectory()) {
        if (/^[[_@]/.test(entry.name)) return []
        const part = /^\(.*\)$/.test(entry.name) ? "" : `/${entry.name}`
        return staticRoutes(`${dir}/${entry.name}`, `${route}${part}`)
      }
      return /^(page|route)\.tsx?$/.test(entry.name) ? [route || "/"] : []
    }
  )
}

const live = new Set([
  ...staticRoutes(),
  ...indexableMarketingPaths(),
  ...siteMarkdownDocuments().map((document) => document.path),
  ...pages.map((page) => page.path),
])
const redirects = await nextConfig.redirects()
const hasFile = (path) => existsSync(join(root, "public", decodeURI(path)))
const redirected = (path) => {
  const request = new Request(new URL(path, "https://macwall.app"))
  return Boolean(
    matchRedirect(path, redirects, requestContextFromRequest(request))
  )
}

const sectionIds = new Map(
  pages
    .filter((page) => page.kind !== "listing")
    .map((page) => [
      page.path,
      new Set(page.sections.flatMap((block) => (block.id ? [block.id] : []))),
    ])
)
const site = {
  hasFile,
  status(path) {
    if (redirected(path)) return "redirect"
    if (live.has(path) || live.has(path.replace(/\.md$/, ""))) return "ok"
    if (/^\/wallpaper\/[^/]+\/[^/]+$/.test(path)) return "unknown"
    return hasFile(path) ? "ok" : "missing"
  },
  ids(path) {
    if (path === "/faq") return new Set(getAllFaqSlugs())
    // Other pages also set ids in their components, so only articles are sure.
    return path.startsWith("/blog/") ? (sectionIds.get(path) ?? null) : null
  },
}

/** Every app /compare lists, with what a link to its own page contains. */
const appKey = (url) =>
  url.match(/\bid\d+|\/app\/\d+|github\.com\/[^/]+\/[^/?#]+/)?.[0] ??
  new URL(url).hostname.replace(/^www\./, "")
const apps = macWallpaperApps()
  .filter((app) => app.name !== "MacWall")
  .flatMap((app) => {
    const short = app.name.split(/ - |: | Wallpaper for /)[0]
    const names = new Set([
      app.name,
      app.name.replace(/^Lively Wallpaper$/, "Lively"),
    ])
    // "Paper" alone is an ordinary word.
    if (short !== "Paper") names.add(short)
    return [...names].map((name) => ({ name, siteUrl: app.siteUrl }))
  })
  .map(({ name, siteUrl }) => ({
    name,
    keys: [
      appKey(siteUrl),
      ...(/^Wallpaper Engine/.test(name) ? ["wallpaperengine.io"] : []),
      ...(name === "Plash" ? ["sindresorhus.com/plash"] : []),
      ...(name === "Backdrop" ? ["cindori.com"] : []),
    ],
  }))

const price = macwallPriceFacts(quiet)
const prices = { allowed: [price.pro], other: [price.plus, price.max] }
Date.now = realNow

// ---------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------

const checked = pages.filter(isChecked)
const unknown = only?.filter((path) => !checked.some((p) => p.path === path))
if (unknown?.length) {
  console.error(
    `Not an article, commercial or tool page: ${unknown.join(", ")}`
  )
  process.exit(1)
}
const dated = (page) => page.updatedAt ?? page.publishedAt ?? ""
const batch =
  only || since
    ? new Set(
        checked
          .filter((page) => !only || only.includes(page.path))
          .filter((page) => !since || dated(page) >= since)
          .map((page) => page.path)
      )
    : undefined

// A batch of nothing must not pass, and a page without a date can't be in one.
if (batch?.size === 0) {
  console.error("No page matches, so nothing was checked.")
  process.exit(1)
}
const undated = since && !only ? checked.filter((page) => !dated(page)) : []

const count = (kind) => checked.filter((page) => page.kind === kind).length
console.log(
  `${batch ? `${batch.size} of ` : ""}${checked.length} pages: ${count("article")} articles, ${count("commercial")} commercial, ${count("tool")} tools${since ? `, dated since ${since}` : ""}\n`
)

if (undated.length)
  console.log(
    `Left out, no date: ${undated.map((page) => page.path).join(", ")}\n`
  )

const problems = checkContent(pages, { site, apps, prices, today, batch })
function report(title, lines, { blocking }) {
  console.log(
    `${lines.length === 0 ? "ok  " : blocking ? "FAIL" : "note"}  ${title}: ${lines.length}`
  )
  for (const line of lines.slice(0, details)) console.log(`        ${line}`)
  if (lines.length > details)
    console.log(`        … ${lines.length - details} more (--details=0)`)
}
for (const [rule, title] of Object.entries(RULES)) {
  const own = problems.filter((problem) => problem.rule === rule)
  const blocking = own.filter((problem) => problem.blocking)
  const notes = own.filter((problem) => !problem.blocking)
  const text = (problem) => problem.text
  if (blocking.length || !notes.length)
    report(title, blocking.map(text), { blocking: true })
  if (notes.length) report(title, notes.map(text), { blocking: false })
}

const shown = checked.filter((page) => !batch || batch.has(page.path))
const failing = new Set(
  problems
    .filter((problem) => problem.blocking)
    .flatMap((problem) => problem.paths)
    .filter((path) => shown.some((page) => page.path === path))
)
const thin = shown
  .filter((page) => page.kind === "article")
  .sort((a, b) => substance(a).details - substance(b).details)[0]
if (thin)
  console.log(
    `\nFewest concrete statements in an article: ${thin.path}, ${substance(thin).details}.`
  )
console.log(
  `${failing.size} of ${shown.length} pages have something to fix first.`
)
process.exit(problems.some((problem) => problem.blocking) ? 1 : 0)
