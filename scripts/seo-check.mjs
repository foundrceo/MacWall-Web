#!/usr/bin/env node
/**
 * SEO regression guard. Crawls a running build (production, a Workers
 * preview or `next dev`) and checks the rendered site plus a few source-level
 * rules. Read-only: it only sends GET/HEAD requests and reads files in this
 * repo. No dependencies, so it runs on a bare checkout with Node 24.
 *
 * Usage:
 *   node scripts/seo-check.mjs [origin] [options]
 *
 *   origin              defaults to http://localhost:3000
 *   --wallpapers=N      wallpaper detail pages to sample (default 25)
 *   --only=/a,/b        crawl only these pages (site-wide checks still run)
 *   --checks=id,id      run only these checks (ids below)
 *   --skip=id,id        skip checks by id
 *   --concurrency=N     parallel requests (default 6)
 *   --catalog-label=X   test the catalog claim guard with another label,
 *                       e.g. --catalog-label=1,000+ (default: the current
 *                       macwallCatalog.liveCountLabel in lib/macwall-site.ts)
 *   --details=N         failure lines printed per check (default 30, 0 = all)
 *
 * Behind an HTTP(S) proxy (sandboxes, some CI runners) Node's fetch ignores
 * HTTPS_PROXY unless you opt in, and every request fails with ENOTFOUND:
 *   NODE_USE_ENV_PROXY=1 node scripts/seo-check.mjs https://macwall.app
 *
 * Checks (ids):
 *   page             title, description, canonical, OG/Twitter, Markdown twin
 *   head-tags        exactly one title, description, canonical and robots tag,
 *                    all before </head> in the HTML as sent
 *   snippet-limits   no nosnippet or short max-snippet, and no googlebot or
 *                    bingbot noindex that the robots tag doesn't have
 *   canonical-header no Link header with a canonical other than the page's
 *   page-basics      <html lang>, charset, viewport and no meta refresh
 *   own-urls         no http:// resource and no link to a test host
 *   faq-visible      every FAQPage question and answer is in the page's text
 *   h1               exactly one <h1> outside <div hidden> (React's
 *                    out-of-line Suspense segments live in those)
 *   duplicates       no two indexable pages share a title, H1 or description
 *   gallery-links    gallery hubs have 20+ /wallpaper/ links before <footer>
 *   server-text      no "0+ downloads" placeholders, no purchase-count lines
 *   blog-words       every /blog/ article body has at least 400 words
 *   jsonld           JSON-LD parses; no Markdown ('](' or '**') in strings;
 *                    breadcrumb only on WebPage types; every {"@id"}
 *                    reference resolves; no dateModified from the last hour
 *   offer-price      while the sale banner shows, the default-region
 *                    SoftwareApplication Offers include the banner's sale
 *                    price and not its struck-through regular price
 *   faq-price        while the sale banner shows, no FAQPage answer quotes a
 *                    regular (pre-sale) MacWall price
 *   redirects        non-canonical URLs answer with exactly one 308 to a 200
 *                    (and an unknown wallpaper is a 404 with no Location)
 *   soft-404         made-up root, blog and collection URLs answer 404
 *   host-redirects   http:// and www. end on the page through permanent
 *                    redirects (production only; more than one is a note)
 *   edge             Markdown negotiation, public asset caching, CDN
 *                    preconnect, byte ranges on the home page's videos
 *   home             homepage title, downloads label, crawlable links, JSON-LD
 *   urls             every sitemap.xml, rss.xml and llms.txt URL on this
 *                    site answers 200 (no 3xx/4xx/5xx)
 *   internal-links   links in the crawled pages that no list above covers
 *                    answer 200; a redirect is a note
 *   robots-txt       plain text, names the sitemap, and lets search and AI
 *                    search crawlers reach the main pages
 *   sitemap-files    no duplicate URL, a real <lastmod> on every page, and
 *                    each file within 50,000 URLs and 50 MB
 *   media            sampled preview videos and thumbnails answer 200/206
 *                    with no `cf-resized: err=` header; an .mp4 on this site
 *                    must answer 206
 *   og-image         og:image answers 200 and is 1200x630
 *   catalog-claim    the API total (catalog entries) is at least the number
 *                    in liveCountLabel, and llms.txt states that label
 *   sitemap-coverage every wallpaper in the catalog is in the sitemap, or is
 *                    out of it for a known reason: held by a review rule, a
 *                    page that answers noindex, or added in the last day
 *   sitemap-hygiene  no -moewalls-com / -wallhaven-com slugs and no
 *                    real-person (likeness) detail URLs in the sitemap,
 *                    including people named only in the title or tags; those
 *                    pages answer noindex
 *   ai-text          llms.txt, llms-full.txt and ai-info.md carry no retired
 *                    claims ('Low Power Mode', 'charged in USD')
 *   social-proof     /api/social-proof exposes the downloads line only
 *   source-prices    no literal '$12.99' outside the price modules
 *   source-phrases   no retired product claims in AI, docs and blog copy
 *   source-dates     productInfoLastReviewedIso >= currentVersionReleasedIso
 *
 * Exits 1 when any check fails. Notes are printed and never fail.
 */

import { readdirSync, readFileSync, statSync, appendFileSync } from "node:fs"
import { join, relative } from "node:path"
import { fileURLToPath } from "node:url"
import { isHtmlOnlyPage } from "../lib/http/markdown-negotiation.ts"
import {
  wallpaperHold,
  wallpaperSlugHold,
} from "../lib/seo/wallpaper-indexing.ts"

const args = process.argv.slice(2)
const origin = (
  args.find((a) => !a.startsWith("--")) ?? "http://localhost:3000"
).replace(/\/$/, "")
const flag = (name) => {
  const hit = args.find((a) => a.startsWith(`--${name}=`))
  return hit ? hit.slice(name.length + 3) : undefined
}
const wallpaperSample = Number(flag("wallpapers") ?? 25)
const only = flag("only")?.split(",").filter(Boolean)
const skip = new Set(flag("skip")?.split(",").filter(Boolean) ?? [])
const onlyChecks = flag("checks")?.split(",").filter(Boolean)
const concurrency = Math.max(1, Number(flag("concurrency") ?? 6))
const detailLimit = Number(flag("details") ?? 30)
const catalogLabelOverride = flag("catalog-label")

const ROOT = fileURLToPath(new URL("../", import.meta.url))
const CANONICAL_ORIGIN = "https://macwall.app"
const BRAND = "MacWall"
const BRAND_SUFFIX = ` | ${BRAND}`
const USER_AGENT =
  "MacWallSeoCheck/2.0 (+https://macwall.app/ai-info#crawlers; bot; read-only)"
const CRAWL_STARTED = Date.now()
const CATEGORY_SLUGS = [
  "anime",
  "nature",
  "cars",
  "gaming",
  "space",
  "heroes",
  "dark",
  "abstract",
  "others",
]
/** Other apps named in comparison copy; a price next to them isn't MacWall's. */
const COMPETITOR_NAMES = [
  "Wallspace",
  "Wallper",
  "Backdrop",
  "Plash",
  "Wallpaper Engine",
  "WallpaperMachine",
  "Lively",
  "iWallpaper",
  "Dynamic Wallpaper Club",
  "24 Hour Wallpaper",
  "Live Wallpaper Engine HD",
  "4K Live Wallpaper",
  "Hanami",
  "Irvue",
  "Unsplash",
  "Paper",
  "Parallels",
  "Steam",
]
const WEBPAGE_TYPES = new Set([
  "WebPage",
  "AboutPage",
  "CheckoutPage",
  "CollectionPage",
  "ContactPage",
  "FAQPage",
  "ItemPage",
  "MedicalWebPage",
  "ProfilePage",
  "QAPage",
  "RealEstateListing",
  "SearchResultsPage",
])
/** Never request these: they count downloads or are crawler-disallowed. */
const NEVER_FETCH = [/^\/download\/latest/, /^\/api\/installers\//]

// ---------------------------------------------------------------- reporting

const failures = new Map()
const notes = []
const ran = new Set()
function fail(check, target, message) {
  if (!failures.has(check)) failures.set(check, [])
  failures.get(check).push(target ? `${target}: ${message}` : message)
}
function note(check, message) {
  notes.push(`${check}: ${message}`)
}
const enabled = (check) => {
  if (skip.has(check) || (onlyChecks && !onlyChecks.includes(check)))
    return false
  ran.add(check)
  return true
}

// ------------------------------------------------------------------ helpers

function decode(text) {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;|&#160;|&#xa0;/gi, " ")
}

function textOf(html) {
  return decode(
    html
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/<(script|style|template)\b[\s\S]*?<\/\1>/gi, " ")
      .replace(/<[^>]+>/g, " ")
  )
    .replace(/\s+/g, " ")
    .trim()
}

function meta(html, attr, key) {
  const re = new RegExp(`<meta[^>]*${attr}="${key}"[^>]*>`, "i")
  const tag = html.match(re)?.[0]
  return tag ? decode(tag.match(/content="([^"]*)"/i)?.[1] ?? "") : undefined
}

function link(html, rel, type) {
  const tags = html.match(/<link[^>]*>/gi) ?? []
  const tag = tags.find(
    (t) => t.includes(`rel="${rel}"`) && (!type || t.includes(`type="${type}"`))
  )
  return tag?.match(/href="([^"]*)"/i)?.[1]
}

/** The element starting at `start` (an opening tag), matched by depth. */
function elementEnd(html, start, tag) {
  const re = new RegExp(`<${tag}\\b|</${tag}\\s*>`, "gi")
  re.lastIndex = start + 1
  let depth = 1
  for (let m = re.exec(html); m; m = re.exec(html)) {
    depth += m[0][1] === "/" ? -1 : 1
    if (depth === 0) return m.index + m[0].length
  }
  return html.length
}

/** Removes every `<div hidden>` subtree (attribute, not a class name). */
function stripHiddenDivs(html) {
  let out = ""
  let cursor = 0
  const open = /<div\b[^>]*>/gi
  for (let m = open.exec(html); m; m = open.exec(html)) {
    if (m.index < cursor) continue
    const attrs = m[0].replace(/"[^"]*"|'[^']*'/g, '""')
    if (!/\shidden(?=[\s>=/])/i.test(attrs)) continue
    out += html.slice(cursor, m.index)
    cursor = elementEnd(html, m.index, "div")
    open.lastIndex = cursor
  }
  return out + html.slice(cursor)
}

function firstElement(html, tag) {
  const start = html.search(new RegExp(`<${tag}\\b`, "i"))
  if (start < 0) return undefined
  return html.slice(start, elementEnd(html, start, tag))
}

function sitePath(url) {
  const u = new URL(url, origin)
  return `${u.pathname}${u.search}`
}
function isOwnUrl(url) {
  try {
    const host = new URL(url, origin).host
    return (
      host === new URL(origin).host || host === new URL(CANONICAL_ORIGIN).host
    )
  } catch {
    return false
  }
}

async function request(url, init = {}) {
  const target = url.startsWith("http") ? url : `${origin}${url}`
  let lastError
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      return await fetch(target, {
        redirect: "manual",
        signal: AbortSignal.timeout(30_000),
        ...init,
        headers: { "user-agent": USER_AGENT, ...init.headers },
      })
    } catch (error) {
      lastError = error
      await new Promise((r) => setTimeout(r, 500 * (attempt + 1)))
    }
  }
  throw lastError
}

async function pool(items, fn) {
  const results = new Array(items.length)
  let next = 0
  await Promise.all(
    Array.from({ length: Math.min(concurrency, items.length) }, async () => {
      while (next < items.length) {
        const i = next++
        results[i] = await fn(items[i], i)
      }
    })
  )
  return results
}

function sample(list, n) {
  if (list.length <= n) return list
  const step = list.length / n
  return Array.from({ length: n }, (_, i) => list[Math.floor(i * step)])
}

const money = (text) => text.match(/\$\d+(?:\.\d{2})?/g) ?? []

// ------------------------------------------------------------ source facts

function readSource(path) {
  try {
    return readFileSync(join(ROOT, path), "utf8")
  } catch {
    return undefined
  }
}

function walk(dir, out = []) {
  let entries
  try {
    entries = readdirSync(join(ROOT, dir))
  } catch {
    return out
  }
  for (const name of entries) {
    if (name === "node_modules" || name.startsWith(".")) continue
    const path = join(dir, name)
    const stats = statSync(join(ROOT, path))
    if (stats.isDirectory()) walk(path, out)
    else if (/\.(ts|tsx|mjs|js)$/.test(name)) out.push(path)
  }
  return out
}

const siteSource = readSource("lib/macwall-site.ts") ?? ""
const sourceLabel = siteSource.match(/liveCountLabel:\s*"([^"]+)"/)?.[1]
const catalogLabel = catalogLabelOverride ?? sourceLabel

// ------------------------------------------------------------- site inputs

/** Every sitemap file with pages: `{ path, bytes, entries: [{ loc, lastmod }] }`. */
const sitemapFiles = []

/** Every page URL, following a sitemap index one level down. */
async function loadSitemap(path = "/sitemap.xml") {
  const res = await request(path)
  if (res.status !== 200) throw new Error(`${path} HTTP ${res.status}`)
  const xml = await res.text()
  const files = [
    ...xml.matchAll(/<sitemap>[\s\S]*?<loc>([^<]+)<\/loc>[\s\S]*?<\/sitemap>/g),
  ].map((m) => new URL(decode(m[1]).trim()).pathname)
  if (files.length > 0) {
    return (await Promise.all(files.map((file) => loadSitemap(file)))).flat()
  }
  const entries = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].flatMap((m) => {
    const loc = m[1].match(/<loc>([^<]+)<\/loc>/)?.[1]
    const lastmod = m[1].match(/<lastmod>([^<]+)<\/lastmod>/)?.[1]
    return loc ? [{ loc: decode(loc).trim(), lastmod: lastmod?.trim() }] : []
  })
  sitemapFiles.push({ path, bytes: Buffer.byteLength(xml), entries })
  return entries.map((entry) => entry.loc)
}

let sitemapUrls = []
try {
  sitemapUrls = await loadSitemap()
} catch (error) {
  fail("urls", "/sitemap.xml", String(error))
}
const sitemapPaths = sitemapUrls.map((u) => new URL(u).pathname || "/")
const detailPaths = sitemapPaths.filter((p) => p.startsWith("/wallpaper/"))
const sampledDetails = sample(detailPaths, wallpaperSample)
const pages = only ?? [
  ...sitemapPaths.filter((p) => !p.startsWith("/wallpaper/")),
  ...sampledDetails,
]

// -------------------------------------------------------------- page crawl

const pageData = new Map()
const statusCache = new Map()
const mediaUrls = new Map() // url -> first page it was seen on
const ogImages = new Map()
const pageLinks = new Map() // path on this site -> first page that links to it

function isGalleryHub(path) {
  return (
    path === "/wallpapers" ||
    new RegExp(`^/wallpapers/(${CATEGORY_SLUGS.join("|")})$`).test(path)
  )
}
function isGalleryPage(path) {
  return (
    /^\/wallpapers\/page\/\d+$/.test(path) ||
    new RegExp(`^/wallpapers/(${CATEGORY_SLUGS.join("|")})/page/\\d+$`).test(
      path
    )
  )
}

function jsonLdBlocks(html, path) {
  const blocks = []
  for (const m of html.matchAll(
    /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi
  )) {
    try {
      blocks.push(JSON.parse(m[1]))
    } catch (error) {
      if (enabled("jsonld"))
        fail("jsonld", path, `JSON-LD does not parse: ${error.message}`)
    }
  }
  return blocks
}

/** The HTML before and after </head>, without scripts, styles and drawings. */
function splitHead(html) {
  const plain = html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style|template|svg)\b[\s\S]*?<\/\1\s*>/gi, "")
  const end = plain.search(/<\/head\s*>/i)
  return end < 0
    ? { head: "", body: plain }
    : { head: plain.slice(0, end), body: plain.slice(end) }
}

/** An attribute of a tag, whatever its order or quotes. */
function attribute(tag, name) {
  const m = tag.match(
    new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'>]+))`, "i")
  )
  return m ? decode(m[1] ?? m[2] ?? m[3] ?? "") : undefined
}

function tagsOf(html, tag) {
  return html.match(new RegExp(`<${tag}(?=[\\s/>])[^>]*>`, "gi")) ?? []
}

/** Crawlers that don't run JavaScript may skip a tag that sits in the body. */
function headTagProblems(html, noindex) {
  const { head, body } = splitHead(html)
  const count = {
    title: (part) => tagsOf(part, "title").length,
    description: (part) =>
      tagsOf(part, "meta").filter(
        (tag) => attribute(tag, "name")?.toLowerCase() === "description"
      ).length,
    canonical: (part) =>
      tagsOf(part, "link").filter(
        (tag) => attribute(tag, "rel")?.toLowerCase() === "canonical"
      ).length,
    robots: (part) =>
      tagsOf(part, "meta").filter(
        (tag) => attribute(tag, "name")?.toLowerCase() === "robots"
      ).length,
  }
  const problems = []
  const late = []
  for (const [name, countIn] of Object.entries(count)) {
    const inHead = countIn(head)
    const inBody = countIn(body)
    if (inBody > 0) late.push(name)
    if (inHead + inBody > 1)
      problems.push(`${inHead + inBody} ${name} tags, not one`)
    // No robots tag means "index"; a noindex page needs no canonical.
    const optional = name === "robots" || (name === "canonical" && noindex)
    if (inHead + inBody === 0 && !optional) problems.push(`no ${name} tag`)
  }
  if (late.length) problems.unshift(`after </head>: ${late.join(", ")}`)
  return problems
}

/** Rules that would shorten or remove the page's text in results. */
function snippetProblems(html, robotsHeader) {
  const rules = tagsOf(html, "meta").flatMap((tag) => {
    const name = attribute(tag, "name")?.toLowerCase()
    return ["robots", "googlebot", "bingbot"].includes(name)
      ? [{ name, content: attribute(tag, "content") ?? "" }]
      : []
  })
  if (robotsHeader) rules.push({ name: "X-Robots-Tag", content: robotsHeader })
  const pageNoindex = rules.some(
    ({ name, content }) => name === "robots" && /noindex|none/i.test(content)
  )
  const problems = []
  for (const { name, content } of rules) {
    if (/\bnosnippet\b/i.test(content)) problems.push(`${name}: nosnippet`)
    const limit = content.match(/max-snippet\s*:\s*(-?\d+)/i)?.[1]
    if (limit !== undefined && Number(limit) >= 0 && Number(limit) < 50)
      problems.push(`${name}: max-snippet:${limit}`)
    if (name !== "robots" && !pageNoindex && /noindex|none/i.test(content))
      problems.push(`${name} says noindex, the robots tag doesn't`)
  }
  return problems
}

function canonicalHeaderProblems(html, linkHeader) {
  const header = linkHeader
    ?.split(/,(?=\s*<)/)
    .find((part) => /rel="?canonical"?/i.test(part))
    ?.match(/<([^>]+)>/)?.[1]
  const inPage = link(html, "canonical")
  return header && header !== inPage
    ? [`Link header says ${header}, the page ${inPage ?? "nothing"}`]
    : []
}

function basicsProblems(html) {
  const metas = tagsOf(html, "meta")
  const problems = []
  if (!attribute(tagsOf(html, "html")[0] ?? "", "lang"))
    problems.push("no lang on <html>")
  if (!metas.some((tag) => attribute(tag, "charset")))
    problems.push("no charset")
  if (!metas.some((tag) => attribute(tag, "name") === "viewport"))
    problems.push("no viewport")
  if (
    metas.some(
      (tag) => attribute(tag, "http-equiv")?.toLowerCase() === "refresh"
    )
  )
    problems.push("has a meta refresh")
  return problems
}

/** Resources a browser blocks on https, and links to hosts nobody else has. */
function ownUrlProblems(html) {
  const { head, body } = splitHead(html)
  const problems = new Set()
  for (const tag of `${head}${body}`.match(/<[a-z][^>]*>/gi) ?? [])
    for (const name of ["href", "src"]) {
      const url = attribute(tag, name)
      if (!url || !/^https?:\/\//i.test(url)) continue
      let target
      try {
        target = new URL(url)
      } catch {
        problems.add(`unreadable URL ${url}`)
        continue
      }
      // The build under test may itself run on one of these hosts.
      if (target.host === new URL(origin).host) continue
      if (
        /^(localhost|127\.0\.0\.1)$|\.(workers|pages)\.dev$/.test(
          target.hostname
        )
      )
        problems.add(`test host in ${name}: ${url}`)
      else if (
        target.protocol === "http:" &&
        (!/^<a\b/i.test(tag) || isOwnUrl(url))
      )
        problems.add(`http:// in ${name}: ${url}`)
    }
  return [...problems]
}

/** Letters and digits only, so markup and punctuation can't cause a miss. */
function plainText(text) {
  return textOf(text)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "")
}

function faqProblems(html, blocks) {
  const text = plainText(html)
  const problems = []
  for (const block of blocks)
    walkJson(block, (node) => {
      if (
        !node ||
        typeof node !== "object" ||
        !typesOf(node).includes("Question")
      )
        return
      const question = String(node.name ?? "")
      if (!text.includes(plainText(question)))
        problems.push(`question not on the page: "${question}"`)
      for (const answer of [node.acceptedAnswer].flat().filter(Boolean)) {
        // Prices on the page are in the visitor's currency; stop before one.
        const start = textOf(String(answer.text ?? "")).slice(0, 80)
        if (!text.includes(plainText(start.split(/[$€£₹]/)[0])))
          problems.push(`answer not on the page: "${question}"`)
      }
    })
  return problems
}

/** Paths a visitor's click may change something on, or that aren't pages. */
function isCheckableLink(path) {
  return (
    !NEVER_FETCH.some((re) => re.test(path)) &&
    !/^\/(?:api|auth|admin|md|_next|cdn-cgi|checkout|open|unsubscribe|activate)(?:[/?]|$)/.test(
      path
    )
  )
}

function collectLinks(page, html) {
  const { body } = splitHead(html)
  for (const tag of tagsOf(body, "a")) {
    const href = attribute(tag, "href")
    if (!href || !/^(?:\/|https?:)/.test(href) || !isOwnUrl(href)) continue
    const path = sitePath(href)
    if (isCheckableLink(path) && !pageLinks.has(path)) pageLinks.set(path, page)
  }
}

function typesOf(node) {
  return [node?.["@type"]].flat().filter((t) => typeof t === "string")
}

function walkJson(value, visit, key) {
  if (Array.isArray(value)) value.forEach((v) => walkJson(v, visit, key))
  else if (value && typeof value === "object") {
    visit(value)
    for (const [k, v] of Object.entries(value)) walkJson(v, visit, k)
  } else visit(value, key)
}

function checkPageMeta(path, html, problems) {
  const title = decode(html.match(/<title>([^<]*)<\/title>/i)?.[1] ?? "")
  const description = meta(html, "name", "description") ?? ""
  const robots = meta(html, "name", "robots") ?? ""
  const noindex = /noindex/i.test(robots)
  const detail = path.startsWith("/wallpaper/")

  // Detail titles drop the suffix rather than cut the wallpaper's name
  // (lib/seo/wallpaper-detail-copy.ts); titles that already say MacWall
  // keep their own wording (brandedTitle).
  if (!title.endsWith(BRAND_SUFFIX) && !title.includes(BRAND) && !detail)
    problems.push(`title doesn't name MacWall: ${title}`)
  if (title.length > 60 && !(detail && !title.endsWith(BRAND_SUFFIX)))
    problems.push(`title ${title.length} chars: ${title}`)
  if (description.length < 110 || description.length > 160)
    problems.push(`description ${description.length} chars`)
  if (/—/.test(title + description))
    problems.push("em dash in title/description")

  const canonical = link(html, "canonical")
  const expected = `${CANONICAL_ORIGIN}${path === "/" ? "" : path}`
  if (!noindex && canonical !== expected)
    problems.push(`canonical ${canonical ?? "missing"}`)

  for (const key of ["og:title", "og:description", "og:image", "og:url"])
    if (!meta(html, "property", key)) problems.push(`missing ${key}`)
  const ogUrl = meta(html, "property", "og:url")
  if (ogUrl && !noindex && ogUrl !== expected) problems.push(`og:url ${ogUrl}`)
  for (const key of ["twitter:card", "twitter:image"])
    if (!meta(html, "name", key)) problems.push(`missing ${key}`)
  return { title, description, noindex }
}

async function checkMarkdownTwin(path, html, problems) {
  const markdown = link(html, "alternate", "text/markdown")
  // The interactive submission form explicitly opts out of Markdown.
  // If it ever advertises a twin, verify it just like any other page.
  if (!markdown && isHtmlOnlyPage(path)) {
    const fallback = await request(path, {
      headers: { Accept: "text/markdown" },
    })
    if (
      fallback.status !== 200 ||
      !/^text\/html\b/i.test(fallback.headers.get("content-type") ?? "")
    )
      problems.push("HTML-only form missing its HTML fallback")
    await fallback.body?.cancel()
    return
  }
  // Wallpaper and numbered gallery pages have a twin but don't advertise it.
  if (!markdown && !/^\/wallpaper\/|\/page\/\d+$/.test(path))
    return problems.push("no rel=alternate text/markdown")
  const mdPath = new URL(markdown ?? `${path}.md`, origin).pathname
  if (mdPath !== (path === "/" ? "/index.md" : `${path}.md`))
    problems.push(`wrong markdown twin ${mdPath}`)
  const md = await request(mdPath)
  if (md.status !== 200) problems.push(`markdown twin HTTP ${md.status}`)
  if (!/noindex/i.test(md.headers.get("x-robots-tag") ?? ""))
    problems.push("markdown twin missing X-Robots-Tag noindex")
  if (!/accept/i.test(md.headers.get("vary") ?? ""))
    problems.push("markdown twin missing Vary: Accept")
  if (!/text\/markdown/.test(md.headers.get("content-type") ?? ""))
    problems.push("markdown twin wrong content-type")
  await md.body?.cancel()
  const negotiated = await request(path, {
    headers: { Accept: "text/markdown" },
  })
  if (negotiated.status !== 200)
    problems.push(`Accept: text/markdown HTTP ${negotiated.status}`)
  if (!/text\/markdown/.test(negotiated.headers.get("content-type") ?? ""))
    problems.push("Accept: text/markdown does not return Markdown")
  await negotiated.body?.cancel()
}

/** Banner prices from the server HTML: { regular, sale } or null. */
function saleBanner(html) {
  const start = html.indexOf('id="launch-banner"')
  if (start < 0) return null
  const strip = html.slice(start, start + 4000).replace(/<!-- -->/g, "")
  const m = strip.match(
    /<s\b[^>]*>\s*(\$\d+(?:\.\d{2})?)\s*<\/s>\s*<strong\b[^>]*>\s*(\$\d+(?:\.\d{2})?)/
  )
  return m ? { regular: m[1], sale: m[2] } : null
}

/** Offers of every SoftwareApplication node, flattened. */
function appOffers(blocks) {
  const offers = []
  for (const block of blocks)
    walkJson(block, (node) => {
      if (!node || typeof node !== "object" || Array.isArray(node)) return
      if (!typesOf(node).includes("SoftwareApplication")) return
      offers.push(...[node.offers].flat().filter(Boolean))
    })
  return offers
}

const offerRegion = (offer) =>
  JSON.stringify(offer.eligibleRegion ?? "").includes('"IN"') ? "IN" : "default"
// The multi-Mac license uses AggregateOffer.lowPrice for its starting price.
function offerPrice(offer) {
  return typesOf(offer).includes("AggregateOffer")
    ? offer.lowPrice
    : offer.price
}
const dollars = (value) =>
  value === undefined || value === null || value === ""
    ? undefined
    : `$${Number(value).toFixed(2)}`

/** Regular prices that are not also a current price (stale during a sale). */
function stalePrices(blocks, banner) {
  const offers = appOffers(blocks)
  // The banner is the visible truth: its struck-through price is stale even
  // when an outdated Offer still carries it.
  const current = new Set(
    offers
      .map((o) => dollars(offerPrice(o)))
      .filter((p) => p && p !== banner?.regular)
  )
  const regular = new Set()
  for (const o of offers)
    for (const spec of [o.priceSpecification].flat().filter(Boolean))
      if (/Strikethrough/i.test(JSON.stringify(spec.priceType ?? "")))
        regular.add(dollars(spec.price))
  if (banner) regular.add(banner.regular)
  return [...regular].filter((p) => p && !current.has(p) && p !== banner?.sale)
}

/**
 * True when `price` in `text` is attributed to MacWall: MacWall is the last
 * app named before it, or (`loose`) no app is named and the text talks about
 * a Pro license.
 */
function isMacwallPrice(text, price, loose = true) {
  const before = text.slice(0, text.indexOf(price))
  const mac = before.lastIndexOf(BRAND)
  const competitor = Math.max(
    ...COMPETITOR_NAMES.map((name) => before.lastIndexOf(name))
  )
  if (mac >= 0) return competitor < mac
  return (
    loose && competitor < 0 && /\b(Pro|license|licence|costs?)\b/i.test(before)
  )
}

function checkJsonLd(path, blocks) {
  const pageUrl = `${CANONICAL_ORIGIN}${path === "/" ? "" : path}`
  const normalize = (id) => {
    try {
      const u = new URL(id, pageUrl)
      return `${CANONICAL_ORIGIN}${u.pathname}${u.search}${u.hash}`
    } catch {
      return id
    }
  }
  const defined = new Set()
  const refs = []
  for (const block of blocks)
    walkJson(block, (node, key) => {
      if (typeof node === "string") {
        if (node.includes("](") || node.includes("**"))
          fail("jsonld", path, `Markdown in "${key}": ${node.slice(0, 90)}`)
        return
      }
      if (!node || typeof node !== "object" || Array.isArray(node)) return
      const keys = Object.keys(node)
      if (typeof node["@id"] === "string") {
        if (keys.length === 1) refs.push(node["@id"])
        else defined.add(normalize(node["@id"]))
      }
      if (
        "breadcrumb" in node &&
        !typesOf(node).some((t) => WEBPAGE_TYPES.has(t))
      )
        fail(
          "jsonld",
          path,
          `breadcrumb on ${typesOf(node).join("/") || "untyped node"}`
        )
      for (const field of ["dateModified"]) {
        const value = node[field]
        if (typeof value !== "string" || !value.includes("T")) continue
        const t = Date.parse(value)
        if (Number.isFinite(t) && t >= CRAWL_STARTED - 3_600_000)
          fail(
            "jsonld",
            path,
            `${field} ${value} is render time, not a content date`
          )
      }
    })
  for (const ref of new Set(refs))
    if (!defined.has(normalize(ref)))
      fail("jsonld", path, `@id ${ref} does not resolve to a node on the page`)
}

function checkFaqPrices(path, blocks, banner) {
  if (!banner) return
  const stale = stalePrices(blocks, banner)
  if (!stale.length) return
  for (const block of blocks)
    walkJson(block, (node) => {
      if (
        !node ||
        typeof node !== "object" ||
        !typesOf(node).includes("Question")
      )
        return
      const answers = [node.acceptedAnswer].flat().filter(Boolean)
      for (const answer of answers) {
        const text = String(answer.text ?? "")
        for (const sentence of text.split(/(?<=[.!?])\s+/))
          for (const price of money(sentence))
            if (
              stale.includes(price) &&
              isMacwallPrice(sentence, price) &&
              !/regular (default USD )?price/i.test(sentence)
            )
              fail(
                "faq-price",
                path,
                `"${node.name}" quotes ${price} while the banner shows ${banner.sale}`
              )
      }
    })
}

/** The page's own preview video and thumbnails (not the rails' loops). */
function collectMedia(path, html, blocks) {
  if (!path.startsWith("/wallpaper/")) return
  const slug = path.split("/").pop()
  const own = (url) => {
    const file = url
      .split(/[?#]/)[0]
      .split("/")
      .pop()
      .replace(/\.\w+$/, "")
    return file.length >= 8 && (slug.endsWith(file) || file.startsWith(slug))
  }
  // Transformed on the CDN, or a ready-made file in public/previews.
  const videos =
    html.match(
      /(?:https:\/\/cdn\.macwall\.app\/cdn-cgi\/media\/[^"'\\\s<>]+|\/previews\/[\w-]+)\.(?:mp4|mov|m4v|webm)/g
    ) ?? []
  // Legacy files don't carry the slug; the player's own src comes first.
  const preview = videos.find(own) ?? videos[0]
  if (!preview) fail("media", path, "no preview video URL in the page")
  const urls = new Set(preview ? [preview] : [])
  for (const block of blocks)
    walkJson(block, (node) => {
      if (!node || typeof node !== "object") return
      for (const key of ["thumbnailUrl", "contentUrl"])
        for (const url of [node[key]].flat())
          if (typeof url === "string" && url.startsWith("http") && own(url))
            urls.add(url)
    })
  for (const url of urls) if (!mediaUrls.has(url)) mediaUrls.set(url, path)
}

async function crawl(path) {
  const problems = []
  const res = await request(path)
  statusCache.set(path, res.status)
  if (res.status !== 200) {
    await res.body?.cancel()
    if (enabled("page")) fail("page", path, `HTTP ${res.status}`)
    return
  }
  const html = await res.text()
  const visible = stripHiddenDivs(html)
  const blocks = jsonLdBlocks(html, path)

  if (enabled("page")) {
    const info = checkPageMeta(path, html, problems)
    if (
      sitemapPaths.includes(path) &&
      (info.noindex || /noindex/i.test(res.headers.get("x-robots-tag") ?? ""))
    )
      problems.push("noindex page listed in sitemap")
    await checkMarkdownTwin(path, html, problems)
    for (const p of problems) fail("page", path, p)
    pageData.set(path, info)
  } else {
    pageData.set(path, checkPageMeta(path, html, []))
  }

  const robotsHeader = res.headers.get("x-robots-tag") ?? ""
  const { noindex } = pageData.get(path)
  for (const [check, find] of [
    ["head-tags", () => headTagProblems(html, noindex)],
    ["snippet-limits", () => snippetProblems(html, robotsHeader)],
    [
      "canonical-header",
      () => canonicalHeaderProblems(html, res.headers.get("link")),
    ],
    ["page-basics", () => basicsProblems(html)],
    ["own-urls", () => ownUrlProblems(html)],
    ["faq-visible", () => faqProblems(html, blocks)],
  ])
    if (enabled(check)) for (const p of find()) fail(check, path, p)
  if (enabled("internal-links")) collectLinks(path, html)

  const h1s = [...visible.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) =>
    textOf(m[1])
  )
  pageData.get(path).h1 = h1s[0]
  if (enabled("h1") && h1s.length !== 1)
    fail(
      "h1",
      path,
      `${h1s.length} <h1> outside <div hidden>${h1s.length ? `: ${h1s.join(" | ")}` : ""}`
    )

  if (enabled("gallery-links") && (isGalleryHub(path) || isGalleryPage(path))) {
    const footer = visible.search(/<footer\b/i)
    const head = footer < 0 ? visible : visible.slice(0, footer)
    const links = new Set(
      [
        ...head.matchAll(
          /href="(?:https:\/\/macwall\.app)?(\/wallpaper\/[^"#?]+)"/g
        ),
      ].map((m) => m[1])
    )
    const minimum = isGalleryHub(path) ? 20 : 1
    if (links.size < minimum)
      fail(
        "gallery-links",
        path,
        `${links.size} /wallpaper/ links before <footer> (need ${minimum})`
      )
  }

  if (enabled("server-text")) {
    const text = textOf(visible)
    if (/(^|[^\d,])0\+\s*(downloads|wallpapers|live wallpapers)/i.test(text))
      fail("server-text", path, 'renders a "0+" placeholder count')
    const purchase = text.match(
      /\b(?:\d[\d,]*\+?\s+(?:people|customers|users)\s+(?:bought|purchased|have bought)|someone\b[^.]{0,40}\b(?:bought|purchased|unlocked) MacWall)/i
    )
    if (purchase)
      fail("server-text", path, `purchase social proof: "${purchase[0]}"`)
  }

  if (
    enabled("blog-words") &&
    /^\/blog\/[^/]+$/.test(path) &&
    !/^\/blog\/page\//.test(path)
  ) {
    const article = firstElement(visible, "article")
    const words = article
      ? textOf(article)
          .split(" ")
          .filter((w) => /[\p{L}\p{N}]/u.test(w)).length
      : 0
    if (words < 400)
      fail("blog-words", path, `${words} words in <article> (need 400)`)
  }

  if (enabled("jsonld")) checkJsonLd(path, blocks)
  if (enabled("faq-price")) checkFaqPrices(path, blocks, saleBanner(html))
  if (enabled("media")) collectMedia(path, html, blocks)

  const og = meta(html, "property", "og:image")
  if (og && !ogImages.has(og)) ogImages.set(og, path)

  if (["/", "/pricing", "/download"].includes(path) && enabled("offer-price")) {
    const banner = saleBanner(html)
    const offers = appOffers(blocks).filter(
      (o) => offerRegion(o) === "default" && Number(offerPrice(o)) > 0
    )
    if (!offers.length)
      fail("offer-price", path, "no paid SoftwareApplication Offer")
    if (banner && offers.length) {
      const prices = offers.map((o) => dollars(offerPrice(o)))
      if (!prices.includes(banner.sale))
        fail(
          "offer-price",
          path,
          `banner shows ${banner.sale}, Offers say ${prices.join(", ")}`
        )
      if (prices.includes(banner.regular))
        fail(
          "offer-price",
          path,
          `Offer still at the regular ${banner.regular} during the sale`
        )
      for (const o of offers)
        if (!o.priceValidUntil)
          fail(
            "offer-price",
            path,
            `sale Offer "${o.name ?? offerPrice(o)}" has no priceValidUntil`
          )
    }
  }
}

await pool(pages, (path) =>
  crawl(path).catch((error) => fail("page", path, String(error)))
)

// --------------------------------------------------------- cross-page checks

if (enabled("duplicates")) {
  for (const field of ["title", "h1", "description"]) {
    const seen = new Map()
    for (const [path, info] of pageData) {
      if (info.noindex || !info[field]) continue
      const key = info[field].toLowerCase()
      seen.set(key, [...(seen.get(key) ?? []), path])
    }
    for (const [value, paths] of seen)
      if (paths.length > 1)
        fail(
          "duplicates",
          null,
          `${field} "${value.slice(0, 80)}" on ${paths.join(", ")}`
        )
  }
}

// ---------------------------------------------------------------- redirects

async function expectRedirect(from, to) {
  const res = await request(from)
  await res.body?.cancel()
  const location = res.headers.get("location")
  if (res.status !== 308 || !location)
    return fail(
      "redirects",
      from,
      `HTTP ${res.status}${location ? ` -> ${location}` : ""} (want 308 -> ${to})`
    )
  // Compare the whole redirect, including the section the reader lands on.
  const { hash } = new URL(location, origin)
  const target = sitePath(location) + hash
  if (target !== to) fail("redirects", from, `308 -> ${target} (want ${to})`)
  const next = await request(location.startsWith("http") ? location : target)
  if (hash && next.status === 200) {
    const html = await next.text()
    if (!html.includes(`id="${hash.slice(1)}"`))
      fail("redirects", from, `missing destination section ${hash}`)
  } else {
    await next.body?.cancel()
  }
  if (next.status !== 200)
    fail(
      "redirects",
      from,
      `308 -> ${target} answers ${next.status}, not 200 (chain or error)`
    )
}

function uuidWallpaper() {
  // New uploads may all have slug IDs. Sample a full UUID straight from the
  // sitemap to exercise both legacy routes even when that item is older.
  const uuid =
    /-([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i
  for (const path of detailPaths) {
    const match = path.match(uuid)
    if (match) return { id: match[1], path }
  }
  return undefined
}

if (enabled("redirects")) {
  const cases = [
    ["/live-wallpaper-mac", "/"],
    ["/alternatives", "/compare"],
    ["/blog/macwall-vs-wallper", "/alternatives/macwall-vs-wallper"],
    ["/best-live-wallpaper-mac", "/compare"],
    ["/learn", "/blog"],
    ["/learn/hardware-video-decode", "/blog/hardware-video-decode"],
    ["/faq/is-macwall-free", "/faq#is-macwall-free"],
    ["/crawlers", "/ai-info#crawlers"],
    ["/wallpapers/city", "/wallpapers/collections/city"],
    ["/wallpapers/sci-fi", "/wallpapers/collections/cyberpunk"],
    ["/wallpapers/video-games", "/wallpapers/gaming"],
    ["/wallpapers/page/1", "/wallpapers"],
    ["/wallpapers/anime/page/1", "/wallpapers/anime"],
    ["/pricing?amp=1", "/pricing"],
    ["/?amp=", "/"],
    ["/wallpaper", "/wallpapers"],
    ["/wallpaper?id=bogus", "/wallpapers"],
    [
      "/wallpapers/display/macbook-air/page/1",
      "/wallpapers/display/macbook-air",
    ],
    ["/wallpapers/collections/rain/page/1", "/wallpapers/collections/rain"],
    [
      "/wallpaper/space/accretion-disk-black-hole",
      "/wallpaper/space/gargantua-accretion-disk",
    ],
  ]
  const ID_SUFFIX =
    /-([0-9a-f]{8}(?:-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})?)$/
  const withId = detailPaths.filter((p) => ID_SUFFIX.test(p))
  const detail = withId[Math.floor(withId.length / 3)]
  if (detail) {
    const [, , category, slug] = detail.split("/")
    const wrong = CATEGORY_SLUGS.find((c) => c !== category)
    cases.push(
      [`/wallpaper/${wrong}/${slug}`, detail],
      [`/wallpaper/${category}/${slug.toUpperCase()}`, detail],
      [`${detail}/`, detail],
      [`${detail}?amp=1`, detail]
    )
  }
  const uuid = uuidWallpaper()
  if (uuid) {
    const category = uuid.path.split("/")[2]
    cases.push(
      [`/wallpaper/${category}/${uuid.id}`, uuid.path],
      [`/wallpaper?id=${uuid.id}`, uuid.path]
    )
  } else {
    fail(
      "redirects",
      null,
      "no UUID wallpaper found for the bare-UUID and ?id= cases"
    )
  }
  await pool(cases, ([from, to]) =>
    expectRedirect(from, to).catch((e) => fail("redirects", from, String(e)))
  )

  // An unknown wallpaper is a plain 404, never a redirect to somewhere else.
  const missing = await request("/wallpaper/space/does-not-exist-xyz")
  await missing.body?.cancel()
  if (missing.status !== 404 || missing.headers.get("location"))
    fail(
      "redirects",
      "/wallpaper/space/does-not-exist-xyz",
      `HTTP ${missing.status}${missing.headers.get("location") ? ` -> ${missing.headers.get("location")}` : ""} (want 404, no Location)`
    )
}

// ------------------------------------------------------- missing pages, hosts

if (enabled("soft-404")) {
  await pool(
    [
      "/does-not-exist-xyz",
      "/blog/does-not-exist-xyz",
      "/wallpapers/collections/does-not-exist-xyz",
    ],
    async (path) => {
      const res = await request(path)
      await res.body?.cancel()
      if (res.status !== 404)
        fail("soft-404", path, `HTTP ${res.status} (want 404)`)
    }
  )
}

/** Follows redirects from `start`; `request` never follows them itself. */
async function redirectChain(start) {
  const hops = []
  let url = start
  while (hops.length < 6) {
    const res = await request(url)
    await res.body?.cancel()
    const location = res.headers.get("location")
    if (res.status < 300 || res.status >= 400 || !location)
      return { hops, url, status: res.status }
    hops.push(res.status)
    url = new URL(location, url).href
  }
  return { hops, url, status: "a redirect loop" }
}

if (origin === CANONICAL_ORIGIN && enabled("host-redirects")) {
  const target = `${CANONICAL_ORIGIN}/pricing`
  for (const host of [
    "http://macwall.app",
    "http://www.macwall.app",
    "https://www.macwall.app",
  ]) {
    const start = `${host}/pricing`
    const { hops, url, status } = await redirectChain(start)
    if (status !== 200 || url !== target)
      fail("host-redirects", start, `ends on ${url} (${status})`)
    else if (hops.some((code) => code !== 301 && code !== 308))
      fail("host-redirects", start, `${hops.join(", ")}: not all permanent`)
    else if (hops.length > 1)
      note("host-redirects", `${start} takes ${hops.length} redirects, not one`)
  }
}

// --------------------------------------------------------------------- home

if (enabled("home")) {
  const res = await request("/")
  const html = res.status === 200 ? await res.text() : ""
  if (!html) fail("home", "/", `HTTP ${res.status}`)
  else {
    const title = decode(html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] ?? "")
    if (title !== "Live Wallpaper App for Mac: 4K, Lock Screen | MacWall")
      fail("home", "/", `title "${title}"`)
    const downloads = siteSource.match(
      /MACWALL_DOWNLOADS_LABEL\s*=\s*"([^"]+)"/
    )?.[1]
    if (downloads && !html.includes(downloads))
      fail("home", "/", `no "${downloads}" downloads label in the server HTML`)
    if (html.includes('aria-label="0+"'))
      fail("home", "/", 'renders an aria-label="0+" placeholder')
    if (/<link[^>]+rel="modulepreload"[^>]+chart-[^"]*\.js/.test(html))
      fail("home", "/", "modulepreloads a chart-*.js chunk")
    const hrefs = [...html.matchAll(/href="([^"#?]+)/g)].map((m) => m[1])
    for (const href of [
      "/compare",
      "/alternatives/wallpaper-engine",
      "/wallpapers/macbook",
      "/wallpapers/collections",
      "/faq",
    ])
      if (!hrefs.includes(href)) fail("home", "/", `no link to ${href}`)
    if (!hrefs.some((h) => h.startsWith("/wallpapers/display/")))
      fail("home", "/", "no link to a /wallpapers/display/ page")
    const graph = [
      ...html.matchAll(
        /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi
      ),
    ].flatMap((m) => {
      try {
        const block = JSON.parse(m[1])
        return block["@graph"] ?? [block]
      } catch {
        return []
      }
    })
    const webPage = graph.find((n) => typesOf(n).includes("WebPage"))
    if (
      !String(webPage?.mainEntity?.["@id"] ?? "").endsWith(
        "/#softwareapplication"
      )
    )
      fail("home", "/", "WebPage mainEntity is not #softwareapplication")
    const video = graph.find((n) => typesOf(n).includes("VideoObject"))
    if (!video?.contentUrl) fail("home", "/", "no VideoObject contentUrl")
    else {
      const head = await fetch(video.contentUrl, { method: "HEAD" }).catch(
        () => null
      )
      if (head?.status !== 200)
        fail("home", video.contentUrl, `HEAD ${head?.status ?? "failed"}`)
    }
  }
}

// --------------------------------------------------------------------- edge

if (enabled("edge")) {
  // Markdown negotiation answers with the twin, which is not noindexed here.
  const md = await request("/pricing", { headers: { accept: "text/markdown" } })
  await md.body?.cancel()
  if (md.headers.get("x-robots-tag"))
    fail(
      "edge",
      "/pricing (Accept: text/markdown)",
      `x-robots-tag: ${md.headers.get("x-robots-tag")}`
    )
  if (!/\/pricing\.md$/.test(md.headers.get("content-location") ?? ""))
    fail(
      "edge",
      "/pricing (Accept: text/markdown)",
      `content-location: ${md.headers.get("content-location") ?? "missing"} (want /pricing.md)`
    )

  const poster = await request("/hero/hero-video-poster.avif", {
    method: "HEAD",
  })
  if (!/max-age=86400/.test(poster.headers.get("cache-control") ?? ""))
    fail(
      "edge",
      "/hero/hero-video-poster.avif",
      `cache-control: ${poster.headers.get("cache-control") ?? "missing"}`
    )

  const home = await request("/")
  const film = (await home.text()).match(/\/media\/[^"'\\\s<>]+\.mp4/)?.[0]
  if (film) {
    const part = await request(film, { headers: { range: "bytes=0-1" } })
    await part.body?.cancel()
    if (part.status !== 206)
      fail("edge", film, `HTTP ${part.status} to a Range request (want 206)`)
  }
  if (
    !/<https:\/\/cdn\.macwall\.app>;\s*rel=preconnect/.test(
      home.headers.get("link") ?? ""
    )
  )
    fail(
      "edge",
      "/",
      "Link header has no preconnect to https://cdn.macwall.app"
    )
}

// --------------------------------------------------------------------- urls

async function statusOf(path) {
  if (statusCache.has(path)) return statusCache.get(path)
  let res = await request(path, { method: "HEAD" })
  if (res.status === 405) res = await request(path)
  await res.body?.cancel()
  statusCache.set(path, res.status)
  return res.status
}

async function feedUrls(path, pattern) {
  const res = await request(path)
  if (res.status !== 200) {
    fail("urls", path, `HTTP ${res.status}`)
    return []
  }
  const body = await res.text()
  return [...body.matchAll(pattern)].map((m) => decode(m[1]))
}

if (enabled("urls")) {
  const sources = [
    ["sitemap.xml", sitemapUrls],
    ["rss.xml", await feedUrls("/rss.xml", /<(?:link|guid|url)>([^<]+)<\//g)],
    ["llms.txt", await feedUrls("/llms.txt", /\]\((https?:\/\/[^)\s]+)\)/g)],
  ]
  const checked = new Map()
  for (const [source, urls] of sources)
    for (const url of urls) {
      if (!isOwnUrl(url)) continue
      const path = sitePath(url)
      if (NEVER_FETCH.some((re) => re.test(path))) continue
      if (!checked.has(path)) checked.set(path, source)
    }
  await pool([...checked], async ([path, source]) => {
    const status = await statusOf(path).catch((e) => String(e))
    if (status !== 200)
      fail("urls", path, `HTTP ${status} (listed in ${source})`)
  })
}

if (enabled("internal-links")) {
  // The sitemap's own URLs are the `urls` check's.
  const listed = new Set(sitemapPaths)
  const targets = [...pageLinks].filter(([path]) => !listed.has(path))
  const checked = sample(targets, 300)
  if (checked.length < targets.length)
    note(
      "internal-links",
      `requested ${checked.length} of ${targets.length} link targets outside the sitemap`
    )
  await pool(checked, async ([path, page]) => {
    const status = await statusOf(path).catch((e) => String(e))
    if (status >= 300 && status < 400)
      note("internal-links", `${page} links to ${path}, which redirects`)
    else if (status !== 200)
      fail("internal-links", page, `links to ${path}: HTTP ${status}`)
  })
}

// --------------------------------------------------------- robots.txt, sitemap

/** Whether robots.txt lets `bot` fetch `path`: its own group, longest rule. */
function robotsAllows(text, bot, path) {
  const groups = []
  let group
  let inRules = true
  for (const line of text.split(/\r?\n/)) {
    const m = line.replace(/#.*/, "").match(/^\s*([\w-]+)\s*:\s*(.*?)\s*$/)
    if (!m) continue
    const [key, value] = [m[1].toLowerCase(), m[2]]
    if (key === "user-agent") {
      if (inRules) groups.push((group = { bots: [], rules: [] }))
      inRules = false
      group.bots.push(value.toLowerCase())
    } else if (group && (key === "allow" || key === "disallow")) {
      inRules = true
      if (value) group.rules.push({ allow: key === "allow", value })
    }
  }
  const named = groups.filter((g) => g.bots.includes(bot.toLowerCase()))
  const rules = (
    named.length ? named : groups.filter((g) => g.bots.includes("*"))
  ).flatMap((g) => g.rules)
  const matching = rules.filter(({ value }) => {
    const pattern = value
      .replace(/[.+?^{}()|[\]\\]/g, "\\$&")
      .replace(/\*/g, ".*")
      .replace(/\$(?!$)/g, "\\$")
    return new RegExp(`^${pattern}`).test(path)
  })
  matching.sort(
    (a, b) =>
      b.value.length - a.value.length || Number(b.allow) - Number(a.allow)
  )
  return matching[0]?.allow ?? true
}

if (enabled("robots-txt")) {
  const res = await request("/robots.txt")
  const text = await res.text()
  const type = res.headers.get("content-type") ?? ""
  if (res.status !== 200 || !/^text\/plain\b/i.test(type))
    fail("robots-txt", "/robots.txt", `HTTP ${res.status} ${type}`)
  else {
    if (!/^sitemap:\s*https:\/\/\S+\/sitemap\.xml\s*$/im.test(text))
      fail("robots-txt", "/robots.txt", "doesn't name the sitemap")
    const mainPages = [
      "/",
      "/download",
      "/pricing",
      "/wallpapers",
      sitemapPaths.find((path) => /^\/blog\/[^/]+$/.test(path)),
      detailPaths[0],
    ].filter(Boolean)
    for (const bot of [
      "Googlebot",
      "Bingbot",
      "Applebot",
      "OAI-SearchBot",
      "PerplexityBot",
      "Claude-SearchBot",
    ])
      for (const path of mainPages)
        if (!robotsAllows(text, bot, path))
          fail("robots-txt", "/robots.txt", `keeps ${bot} out of ${path}`)
  }
}

function sitemapFileProblems(files, now) {
  const problems = []
  const seen = new Set()
  for (const { path, bytes, entries } of files) {
    if (entries.length > 50_000)
      problems.push(`${path}: ${entries.length} URLs, over 50,000`)
    if (bytes > 50 * 1024 * 1024) problems.push(`${path}: over 50 MB`)
    for (const { loc, lastmod } of entries) {
      if (seen.has(loc)) problems.push(`${loc} is listed twice`)
      seen.add(loc)
      const time = Date.parse(lastmod ?? "")
      if (Number.isNaN(time)) problems.push(`${loc}: no readable <lastmod>`)
      // A day of slack: a date without a time is midnight UTC.
      else if (time > now + 86_400_000)
        problems.push(`${loc}: <lastmod> ${lastmod} is in the future`)
    }
  }
  return problems
}

if (enabled("sitemap-files"))
  for (const problem of sitemapFileProblems(sitemapFiles, CRAWL_STARTED))
    fail("sitemap-files", null, problem)

// -------------------------------------------------------------------- media

async function readDimensions(bytes) {
  const b = new Uint8Array(bytes)
  if (b[0] === 0x89 && b[1] === 0x50) {
    const v = new DataView(b.buffer)
    return { width: v.getUint32(16), height: v.getUint32(20) }
  }
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2
    while (i < b.length) {
      if (b[i] !== 0xff) return undefined
      const marker = b[i + 1]
      const length = (b[i + 2] << 8) | b[i + 3]
      if (
        marker >= 0xc0 &&
        marker <= 0xcf &&
        ![0xc4, 0xc8, 0xcc].includes(marker)
      )
        return {
          height: (b[i + 5] << 8) | b[i + 6],
          width: (b[i + 7] << 8) | b[i + 8],
        }
      i += 2 + length
    }
  }
  if (String.fromCharCode(...b.slice(8, 12)) === "WEBP") {
    const chunk = String.fromCharCode(...b.slice(12, 16))
    const v = new DataView(b.buffer)
    if (chunk === "VP8X")
      return {
        width: 1 + (b[24] | (b[25] << 8) | (b[26] << 16)),
        height: 1 + (b[27] | (b[28] << 8) | (b[29] << 16)),
      }
    if (chunk === "VP8 ")
      return {
        width: v.getUint16(26, true) & 0x3fff,
        height: v.getUint16(28, true) & 0x3fff,
      }
    if (chunk === "VP8L") {
      const bits = v.getUint32(21, true)
      return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 }
    }
  }
  return undefined
}

/** Safari plays no video without byte ranges, and only our own files can lack them. */
function needsByteRanges(url) {
  return isOwnUrl(url) && url.endsWith(".mp4")
}

if (enabled("media")) {
  await pool([...mediaUrls], async ([url, page]) => {
    const res = await request(url, {
      headers: { range: "bytes=0-1023" },
    }).catch((e) => ({ status: String(e), headers: new Headers() }))
    await res.body?.cancel?.()
    const resized = res.headers.get("cf-resized") ?? ""
    if (res.status !== 200 && res.status !== 206)
      fail(
        "media",
        page,
        `${res.status} ${resized} ${url}`.replace(/\s+/g, " ")
      )
    else if (res.status !== 206 && needsByteRanges(url))
      fail("media", page, `HTTP ${res.status} to a Range request ${url}`)
    else if (/err=/.test(resized))
      fail("media", page, `cf-resized ${resized} on ${url}`)
  })
}

// Social tags point at production even in a preview. Test files shipped by
// this build against its origin, and leave external image CDNs alone.
function socialImageTarget(url) {
  return isOwnUrl(url) ? sitePath(url) : url
}

if (enabled("og-image")) {
  await pool([...ogImages], async ([url, page]) => {
    const res = await request(socialImageTarget(url)).catch((e) => ({
      status: String(e),
      headers: new Headers(),
    }))
    if (res.status !== 200) {
      await res.body?.cancel?.()
      const extra = [res.headers.get("location"), res.headers.get("cf-resized")]
        .filter(Boolean)
        .join(" ")
      return fail(
        "og-image",
        page,
        `HTTP ${res.status} ${extra} ${url}`.replace(/\s+/g, " ")
      )
    }
    const size = await readDimensions(await res.arrayBuffer())
    if (!size) fail("og-image", page, `unreadable image ${url}`)
    else if (size.width !== 1200 || size.height !== 630)
      fail(
        "og-image",
        page,
        `${size.width}x${size.height}, not 1200x630: ${url}`
      )
  })
}

// ------------------------------------------------------- catalog and claims

if (enabled("catalog-claim")) {
  const claimed = Number(catalogLabel?.replace(/[^\d]/g, ""))
  if (!claimed) {
    fail("catalog-claim", "lib/macwall-site.ts", "liveCountLabel not found")
  } else {
    const res = await request("/api/wallpapers?limit=1")
    const total = res.status === 200 ? (await res.json()).total : undefined
    if (!(total >= claimed))
      fail(
        "catalog-claim",
        "/api/wallpapers",
        `total ${total ?? `HTTP ${res.status}`} is below the "${catalogLabel}" claim`
      )
    if (!catalogLabelOverride) {
      const llms = await request("/llms.txt")
      const text = llms.status === 200 ? await llms.text() : ""
      if (!text.includes(`${catalogLabel} `))
        fail(
          "catalog-claim",
          "/llms.txt",
          `doesn't state the current "${catalogLabel}" label`
        )
    }
  }
}

/** Every public wallpaper as `{ path, name, tags, category }`. */
async function catalogRecords() {
  const json = async (path) => {
    const res = await request(path)
    if (res.status === 200) return res.json()
    await res.body?.cancel()
    throw new Error(`${path} HTTP ${res.status}`)
  }
  const list = (page) => json(`/api/wallpapers?limit=60&page=${page}`)
  const [{ byId }, first] = await Promise.all([
    json("/api/catalog/paths"),
    list(1),
  ])
  const rest = Array.from(
    { length: Math.ceil(first.total / first.limit) - 1 },
    (_, i) => i + 2
  )
  const pagesOfRecords = [first, ...(await pool(rest, list))]
  const records = pagesOfRecords
    .flatMap((page) => page.wallpapers)
    .flatMap((record) =>
      byId[record.id] ? [{ ...record, path: byId[record.id] }] : []
    )
  // Uploads during the crawl may shift a page, but a short list hides people.
  if (!(records.length >= first.total * 0.95))
    throw new Error(`${records.length} of ${first.total} records read`)
  return records
}

let catalogRead
/** The same list for every check that needs it, read once. */
const readCatalog = () => (catalogRead ??= catalogRecords())

/** The sitemap is rebuilt a few times a day, so a new upload may not be in it. */
const SITEMAP_LAG_MS = 24 * 60 * 60 * 1000
/** More than this many unexplained pages is a broken sitemap: don't fetch them. */
const MAX_UNEXPLAINED = 400

/**
 * Accounts for every catalog wallpaper:
 *
 *   catalog = in the sitemap + held by a rule + answers noindex + new today
 *
 * Whatever is left over is `missing`: a page search engines may index that the
 * sitemap doesn't list.
 */
async function sitemapCoverage(records, listed, now, answersNoindex) {
  const counts = { listed: 0, held: 0, noindex: 0, recent: 0 }
  const unexplained = []
  for (const record of records) {
    if (listed.has(record.path)) counts.listed += 1
    else if (wallpaperHold(record.path.split("/").pop(), record))
      counts.held += 1
    else if (now - Date.parse(record.createdAt) < SITEMAP_LAG_MS)
      counts.recent += 1
    else unexplained.push(record.path)
  }
  if (unexplained.length > MAX_UNEXPLAINED)
    return { counts, missing: unexplained }
  const missing = []
  await pool(unexplained, async (path) => {
    if (await answersNoindex(path)) counts.noindex += 1
    else missing.push(path)
  })
  return { counts, missing }
}

/** Whether a page that loads tells search engines to leave it out. */
async function answersNoindex(path) {
  const res = await request(path)
  const html = await res.text()
  return (
    res.status === 200 &&
    /noindex/i.test(
      `${meta(html, "name", "robots")} ${res.headers.get("x-robots-tag")}`
    )
  )
}

if (enabled("sitemap-coverage")) {
  try {
    const records = await readCatalog()
    const { counts, missing } = await sitemapCoverage(
      records,
      new Set(detailPaths),
      CRAWL_STARTED,
      answersNoindex
    )
    note(
      "sitemap-coverage",
      `${records.length} wallpapers = ${counts.listed} in the sitemap + ${counts.held} held + ${counts.noindex} noindex + ${counts.recent} new + ${missing.length} missing`
    )
    for (const path of missing)
      fail("sitemap-coverage", path, "may be indexed but isn't in the sitemap")
  } catch (error) {
    fail("sitemap-coverage", "catalog", `not checked: ${error.message}`)
  }
}

/** Holds by path; the record also shows people the URL doesn't name. */
function heldPaths(paths, records) {
  const held = new Map()
  for (const path of paths) {
    const hold = wallpaperSlugHold(path.split("/").pop())
    if (hold) held.set(path, hold)
  }
  for (const record of records) {
    const hold = wallpaperHold(record.path.split("/").pop(), record)
    if (hold) held.set(record.path, hold)
  }
  return held
}

if (enabled("sitemap-hygiene")) {
  let records = []
  try {
    records = await readCatalog()
  } catch (error) {
    fail("sitemap-hygiene", "catalog", `titles not checked: ${error.message}`)
  }
  const held = heldPaths(detailPaths, records)
  const listed = new Set(detailPaths)
  for (const [path, hold] of held)
    if (listed.has(path))
      fail(
        "sitemap-hygiene",
        path,
        hold === "source"
          ? "scraped-source slug in the sitemap"
          : "real-person (likeness) wallpaper in the sitemap"
      )
  // The pages most easily missed: nothing in the URL says who is shown.
  const byRecord = [...held.keys()].filter(
    (path) => !wallpaperSlugHold(path.split("/").pop())
  )
  await pool(byRecord.slice(0, 20), async (path) => {
    const res = await request(path)
    const html = await res.text()
    if (
      res.status === 200 &&
      !/noindex/i.test(
        `${meta(html, "name", "robots")} ${res.headers.get("x-robots-tag")}`
      )
    )
      fail("sitemap-hygiene", path, "real-person wallpaper without noindex")
  })
}

if (enabled("ai-text")) {
  const retired = [/Low Power Mode/i, /charged in USD/i, /25,000\+ users/i]
  for (const path of ["/llms.txt", "/llms-full.txt", "/ai-info.md"]) {
    const res = await request(path)
    if (res.status !== 200) {
      fail("ai-text", path, `HTTP ${res.status}`)
      continue
    }
    const text = await res.text()
    for (const re of retired)
      // The docs in llms-full.txt correctly say it no longer pauses by itself.
      if (
        re.test(text) &&
        !(path === "/llms-full.txt" && /Low Power/.test(re.source))
      )
        fail("ai-text", path, `contains "${text.match(re)[0]}"`)
  }
}

if (enabled("social-proof")) {
  const res = await request("/api/social-proof")
  if (res.status !== 200)
    fail("social-proof", "/api/social-proof", `HTTP ${res.status}`)
  else {
    const body = await res.json().catch(() => ({}))
    const keys = Object.keys(body)
    if (
      keys.join() !== "downloadsLine" ||
      !/downloads$/.test(body.downloadsLine)
    )
      fail(
        "social-proof",
        "/api/social-proof",
        `exposes ${keys.join(", ") || "nothing"}, want only downloadsLine`
      )
  }
}

// ------------------------------------------------------------ source checks

const isComment = (line) => /^\s*(\*|\/\/|\/\*)/.test(line)

if (enabled("source-prices")) {
  const allowed = [
    /^lib\/license\//,
    /^lib\/pricing\//,
    /^lib\/admin\//,
    /^components\/analytics\/purchase-conversion-tracker\.tsx$/,
  ]
  const competitorFiles = new Set([
    "lib/seo/compare-pages.ts",
    "lib/seo/landing-pages.ts",
  ])
  for (const file of ["app", "components", "lib", "worker"].flatMap((d) =>
    walk(d)
  )) {
    const rel = relative(ROOT, join(ROOT, file))
    if (allowed.some((re) => re.test(rel))) continue
    readSource(rel)
      .split("\n")
      .forEach((line, i) => {
        if (!line.includes("$12.99") || isComment(line)) return
        // Comparison rows quote other apps' prices (with a sourceLabel);
        // only a price attributed to MacWall on the same line fails there.
        if (competitorFiles.has(rel) && !isMacwallPrice(line, "$12.99", false))
          return
        fail("source-prices", `${rel}:${i + 1}`, line.trim().slice(0, 110))
      })
    if (!/^lib\/analytics\/|^components\/analytics\//.test(rel))
      readSource(rel)
        .split("\n")
        .forEach((line, i) => {
          if (/macwall\.pro\.price\b/.test(line) && !isComment(line))
            fail(
              "source-prices",
              `${rel}:${i + 1}`,
              "uses the deprecated macwall.pro.price; use proPriceFor()"
            )
        })
  }
}

if (enabled("source-phrases")) {
  const copyDirs = [
    "lib/ai",
    "lib/docs",
    "lib/blog",
    "lib/faq",
    "app/llms.txt",
    "app/llms-full.txt",
  ]
  const everywhere = [
    [
      /charged in USD/i,
      "says 'charged in USD' (Checkout may charge local currency)",
    ],
    [/no sign-up/i, "says 'no sign-up' (the trial needs an email)"],
    [/Every wallpaper in MacWall is a 4K/i, "claims every wallpaper is 4K"],
    [
      /Discord community for review/i,
      "sends submissions to Discord for review",
    ],
    [/25,000\+ users|downloadsLabel\}\s+users/i, "calls downloads 'users'"],
  ]
  const aiOnly = [
    [/Low Power Mode/i, "mentions Low Power Mode (removed in 4.1.0)"],
  ]
  const gifClaim = (line) =>
    (/\b(MP4|MOV|M4V)\b[^.\n]{0,24}\bGIFs?\b/i.test(line) ||
      /\b(import|imports|add|adds|drop|upload|supports?|plays?)\b[^.\n]{0,40}\bGIFs?\b/i.test(
        line
      ) ||
      /\bGIFs?\b[^.\n]{0,40}\b(work|supported|import)/i.test(line)) &&
    !/convert|n't|\bnot\b|\bno\b|first|terrible/i.test(line)
  for (const file of copyDirs.flatMap((d) => walk(d))) {
    const rel = relative(ROOT, join(ROOT, file))
    const ai = /^lib\/ai\/|^app\/llms/.test(rel)
    readSource(rel)
      .split("\n")
      .forEach((line, i) => {
        if (isComment(line)) return
        for (const [re, why] of [...everywhere, ...(ai ? aiOnly : [])])
          if (re.test(line)) fail("source-phrases", `${rel}:${i + 1}`, why)
        if (gifClaim(line))
          fail(
            "source-phrases",
            `${rel}:${i + 1}`,
            `GIF import claim: ${line.trim().slice(0, 90)}`
          )
      })
  }
}

if (enabled("source-dates")) {
  const reviewed = siteSource.match(
    /productInfoLastReviewedIso:\s*"([^"]+)"/
  )?.[1]
  // The released version comes from the updater feed (scripts/sync-release.mjs).
  const released = readSource("lib/release/current-release.json").match(
    /"dateIso":\s*"([^"]+)"/
  )?.[1]
  if (!reviewed || !released)
    fail(
      "source-dates",
      "lib/macwall-site.ts",
      "review or release date not found"
    )
  else if (reviewed < released)
    fail(
      "source-dates",
      "lib/macwall-site.ts",
      `productInfoLastReviewedIso ${reviewed} is older than the ${released} release`
    )
}

// ------------------------------------------------------------------ summary

const lines = []
for (const check of ran) {
  const list = failures.get(check) ?? []
  lines.push(list.length ? `✗ ${check}: ${list.length} failing` : `✓ ${check}`)
}
for (const [check, list] of failures) {
  if (!ran.has(check)) lines.push(`✗ ${check}: ${list.length} failing`)
  console.log(`\n✗ ${check} (${list.length})`)
  const shown = detailLimit > 0 ? list.slice(0, detailLimit) : list
  for (const item of shown) console.log(`  - ${item}`)
  if (shown.length < list.length)
    console.log(`  … ${list.length - shown.length} more`)
}
if (notes.length) {
  console.log(`\nNotes (${notes.length})`)
  const shown = detailLimit > 0 ? notes.slice(0, detailLimit) : notes
  for (const item of shown) console.log(`  - ${item}`)
  if (shown.length < notes.length)
    console.log(`  … ${notes.length - shown.length} more`)
}
console.log(`\n${lines.join("\n")}`)
console.log(
  `\n${pages.length} pages crawled, ${failures.size} of ${ran.size} checks failing (${origin}, catalog label "${catalogLabel}")`
)

if (process.env.GITHUB_STEP_SUMMARY) {
  const md = [
    `### SEO check: ${origin}`,
    "",
    ...lines.map((l) => `- ${l}`),
    "",
    ...[...failures].flatMap(([check, list]) => [
      `<details><summary>${check} (${list.length})</summary>`,
      "",
      ...list.slice(0, 200).map((item) => `- \`${item.replace(/`/g, "'")}\``),
      "",
      "</details>",
    ]),
  ]
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${md.join("\n")}\n`)
}

process.exit(failures.size ? 1 : 0)
