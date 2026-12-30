/**
 * The rules behind scripts/content-check.mjs, kept free of network and files
 * so tests can run them.
 *
 * A page here is `{ path, kind, title, headline, description, keywords,
 * sections, faq, publishedAt, updatedAt }` with the site's ContentBlock
 * sections (lib/content/types.ts), plus what only the caller can know:
 *
 *   kind          "article" | "commercial" | "tool" are checked; "listing"
 *                 (gallery, collections, docs…) only takes part in the title
 *                 and search-phrase comparisons
 *   comparison    the page compares MacWall with other apps
 *   partial       only part of the page's text could be read, so what looks
 *                 missing is a note
 *   templateCta   the page's template renders a download or buy button
 *   sharedFrom    index of the first block the template adds to every page of
 *                 its kind; those blocks don't count as copied or own text
 *   images        pictures outside `sections` (an article's cover)
 */

const CHECKED_KINDS = new Set(["article", "commercial", "tool"])
export const isChecked = (page) => CHECKED_KINDS.has(page.kind)

/** Least visible words and concrete statements a page of each kind needs. */
export const SUBSTANCE = {
  article: { words: 400, details: 12, formats: 2 },
  commercial: { words: 150, details: 5, formats: 2 },
  tool: { words: 150, details: 5, formats: 2 },
}

/** Share of the shorter page's five-word runs that another page also has. */
export const COPIED_BLOCK = 0.4
export const COPIED_NOTE = 0.15
/** Share of a page's five-word runs found on no other checked page. */
export const OWN_TEXT_BLOCK = 0.5
export const OWN_TEXT_NOTE = 0.75
const SHINGLE_WORDS = 5
/** Runs on more pages than this are left to the own-text rule, for speed. */
const SHINGLE_PAGE_CAP = 200
/** Days after which a source should be read again. */
export const SOURCE_MAX_AGE_DAYS = 180

// ---------------------------------------------------------------------------
// Text
// ---------------------------------------------------------------------------

const LINK = /(!?)\[([^\]]*)\]\(([^)\s]+)\)/g

/** What a reader sees of a piece of inline Markdown. */
export function visibleText(text) {
  return text
    .replace(LINK, "$2")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
}

export function linksIn(text) {
  return [...text.matchAll(LINK)]
    .filter((match) => !match[1])
    .map((match) => ({ label: match[2], href: match[3] }))
}

const words = (text) =>
  visibleText(text)
    .toLowerCase()
    .replace(/[’']/g, "'")
    .match(/[\p{L}\p{N}][\p{L}\p{N}'.×-]*/gu) ?? []

export function sentencesOf(text) {
  return text
    .split(/(?<=[.!?][*"”)]*)\s+(?=[\p{Lu}\p{N}*[“"])/u)
    .map((sentence) => sentence.trim())
    .filter(Boolean)
}

/** Index of the "Sources" heading, or -1. */
function sourcesIndex(sections) {
  return sections.findIndex(
    (block) => block.type === "h2" && /^sources$/i.test(block.text.trim())
  )
}

/** The "Sources" list items of a page. */
export function sourceItems(page) {
  const start = sourcesIndex(page.sections)
  if (start < 0) return []
  const items = []
  for (const block of page.sections.slice(start + 1)) {
    if (block.type === "h2") break
    if (block.type === "ul" || block.type === "ol") items.push(...block.items)
    if (block.type === "p") items.push(block.text)
  }
  return items
}

/**
 * Every separate piece of copy on a page. `about` holds the table headers a
 * cell belongs to, which say whose price or feature the cell gives.
 */
export function unitsOf(page, { meta = true, sources = false } = {}) {
  const units = []
  const add = (text, where, about = "") => {
    if (text?.trim()) units.push({ text, where, about })
  }
  if (meta) {
    add(page.title, "title")
    add(page.headline, "headline")
    add(page.description, "description")
  }
  const start = sourcesIndex(page.sections)
  let heading = ""
  page.sections.forEach((block, index) => {
    const inSources = start >= 0 && index >= start
    if (inSources && block.type === "h2" && index !== start) heading = ""
    if (inSources && !sources) return
    switch (block.type) {
      case "h2":
      case "h3":
        heading = visibleText(block.text)
        add(block.text, "heading")
        break
      case "p":
        add(block.text, "text", heading)
        break
      case "ul":
      case "ol":
        for (const item of block.items) add(item, "list", heading)
        break
      case "table":
        for (const row of block.rows)
          row.forEach((cell, column) =>
            add(cell, "table", `${block.columns[column] ?? ""} | ${row[0]}`)
          )
        for (const column of block.columns) add(column, "table")
        add(block.caption, "caption")
        break
      case "image":
      case "video":
        add(block.caption, "caption")
        break
    }
  })
  for (const item of page.faq ?? []) {
    add(item.question, "question")
    add(item.answer, "answer", item.question)
  }
  return units
}

const quote = (text, length = 150) => {
  const plain = visibleText(text).replace(/\s+/g, " ").trim()
  return `“${plain.length > length ? `${plain.slice(0, length - 1)}…` : plain}”`
}

// ---------------------------------------------------------------------------
// Search phrase and title
// ---------------------------------------------------------------------------

/** Words that don't change what a search on a Mac site is after. */
const PHRASE_NOISE = new Set(
  "a an and for from how in is my of on the to with your do i can mac macos macs".split(
    " "
  )
)

const singular = (word) =>
  word.length > 3 && /[^su]s$/.test(word) ? word.slice(0, -1) : word

const phraseWords = (phrase) => [
  ...new Set(
    words(phrase)
      .filter((word) => !PHRASE_NOISE.has(word))
      .map(singular)
  ),
]

/**
 * Two phrases with the same key ask for the same page. A phrase left with one
 * word keeps the rest: "macos wallpapers" (Apple's own) and "mac wallpapers"
 * are different searches.
 */
export function phraseKey(phrase) {
  const key = phraseWords(phrase).sort()
  return key.length > 1
    ? key.join(" ")
    : words(phrase).map(singular).sort().join(" ")
}

const titleKey = (title) =>
  words(title.replace(/\s*\|\s*MacWall\s*$/i, "")).join(" ")

function groupBy(items, key) {
  const groups = new Map()
  for (const item of items) {
    const value = key(item)
    if (value) groups.set(value, [...(groups.get(value) ?? []), item])
  }
  return groups
}

/** Groups of pages that share a title or a main search phrase. */
export function repeatedIdentity(pages) {
  const problems = []
  const repeated = (key, label, show) => {
    for (const group of groupBy(pages, key).values()) {
      if (group.length < 2 || !group.some(isChecked)) continue
      problems.push({
        rule: label,
        blocking: true,
        paths: group.map((page) => page.path),
        text: `${group.map((page) => page.path).join(" = ")}: ${show(group[0])}`,
      })
    }
  }
  repeated(
    (page) => titleKey(page.title ?? ""),
    "unique-title",
    (page) => quote(page.title)
  )
  repeated(
    (page) => phraseKey(page.keywords?.[0] ?? ""),
    "unique-query",
    (page) => quote(page.keywords[0])
  )

  // The main phrase of one page listed as a side phrase of another.
  const owners = groupBy(pages.filter(isChecked), (page) =>
    phraseKey(page.keywords?.[0] ?? "")
  )
  for (const page of pages.filter(isChecked)) {
    const main = phraseKey(page.keywords?.[0] ?? "")
    for (const keyword of page.keywords?.slice(1) ?? []) {
      const key = phraseKey(keyword)
      if (key === main) continue
      for (const owner of owners.get(key) ?? []) {
        if (owner.path === page.path) continue
        problems.push({
          rule: "shared-query",
          blocking: false,
          paths: [page.path, owner.path],
          text: `${page.path} also lists ${quote(keyword)}, the main phrase of ${owner.path}`,
        })
      }
    }
  }
  return problems
}

// ---------------------------------------------------------------------------
// Copied text
// ---------------------------------------------------------------------------

/** Five-word runs of a page's own body: no sources, no template blocks. */
export function shinglesOf(page) {
  const own = {
    ...page,
    sections: page.sections.slice(0, page.sharedFrom ?? undefined),
  }
  const runs = new Set()
  for (const unit of unitsOf(own, { meta: false })) {
    const list = words(unit.text)
    for (let i = 0; i + SHINGLE_WORDS <= list.length; i += 1)
      runs.add(list.slice(i, i + SHINGLE_WORDS).join(" "))
  }
  return runs
}

export function copiedText(pages) {
  const checked = pages.filter(isChecked)
  const runs = checked.map(shinglesOf)
  const holders = new Map()
  runs.forEach((set, index) => {
    for (const run of set) {
      const list = holders.get(run)
      if (list) list.push(index)
      else holders.set(run, [index])
    }
  })

  const shared = new Map()
  for (const list of holders.values()) {
    if (list.length < 2 || list.length > SHINGLE_PAGE_CAP) continue
    for (let i = 0; i < list.length; i += 1)
      for (let j = i + 1; j < list.length; j += 1) {
        const pair = list[i] * checked.length + list[j]
        shared.set(pair, (shared.get(pair) ?? 0) + 1)
      }
  }

  const problems = []
  for (const [pair, count] of shared) {
    const a = Math.floor(pair / checked.length)
    const b = pair % checked.length
    const share = count / Math.min(runs[a].size, runs[b].size)
    if (share < COPIED_NOTE) continue
    problems.push({
      rule: "copied-text",
      blocking: share >= COPIED_BLOCK,
      share,
      paths: [checked[a].path, checked[b].path],
      text: `${checked[a].path} ~ ${checked[b].path}: ${Math.round(share * 100)}% of the shorter page is on both`,
    })
  }
  problems.sort((x, y) => y.share - x.share)

  runs.forEach((set, index) => {
    if (set.size === 0) return
    let own = 0
    for (const run of set) if (holders.get(run).length === 1) own += 1
    const share = own / set.size
    if (share >= OWN_TEXT_NOTE) return
    problems.push({
      rule: "own-text",
      blocking: share < OWN_TEXT_BLOCK,
      share,
      paths: [checked[index].path],
      text: `${checked[index].path}: only ${Math.round(share * 100)}% of its text is its own`,
    })
  })
  return problems
}

// ---------------------------------------------------------------------------
// Rules for one page
// ---------------------------------------------------------------------------

const SLOW_START =
  /^(in this (guide|article|post)|this (guide|article|post)|welcome to|have you ever|are you (looking|tired)|looking (for|to)|if you'?re looking|let'?s (dive|take|explore)|when it comes to|in today'?s|nowadays|these days|imagine)\b/i

export function openingProblems(page) {
  const first = page.sections[0]
  if (!first) return [{ blocking: true, text: "has no body text" }]
  if (first.type !== "p")
    return [
      { blocking: true, text: `opens with a ${first.type}, not an answer` },
    ]
  const text = visibleText(first.text)
  const count = words(text).length
  const problems = []
  if (SLOW_START.test(text))
    problems.push({ blocking: true, text: `starts slowly: ${quote(text, 90)}` })
  else if (sentencesOf(text)[0]?.endsWith("?")) {
    const answered = !sentencesOf(text)[1]?.endsWith("?") && count > 25
    problems.push({
      blocking: !answered,
      text: `opens with a question${answered ? "; start with its answer" : ""}: ${quote(text, 90)}`,
    })
  }
  if (count < 12)
    problems.push({
      blocking: true,
      text: `the opening paragraph is only ${count} words`,
    })
  else if (count > 110)
    problems.push({
      blocking: false,
      text: `the opening paragraph is ${count} words; put the answer in the first 60`,
    })

  const wanted = phraseWords(page.keywords?.[0] ?? "")
  // Word beginnings, so "schedule" also finds "scheduled" and "scheduling".
  const stem = (word) => word.slice(0, Math.max(4, word.length - 3))
  const inText = words(text).map(singular)
  const missing = wanted.filter(
    (word) => !inText.some((other) => other.startsWith(stem(word)))
  )
  if (missing.length > wanted.length / 2)
    problems.push({
      blocking: false,
      text: `the opening paragraph leaves out ${missing.join(", ")} from ${quote(page.keywords[0])}`,
    })
  return problems
}

/** A sentence that gives the reader something to do, use or check. */
const DETAIL = [
  // An instruction, or what to do in a given case.
  /^(?:\*\*)?(?:add|apply|ask|assign|check|choose|click|close|compare|connect|copy|crop|disconnect|download|drag|drop|export|find|go|hold|import|install|keep|leave|look|make|move|open|pause|pick|play|press|quit|read|reduce|remove|repeat|restart|run|save|select|set|start|switch|test|try|turn|type|unplug|update|use|wait|watch)\b/i,
  /^(?:\*\*)?(?:if|when|once|after|before|with|on|in|for)\b[^.]*,/i,
  // A product, setting or place named inside the sentence.
  /[\p{Ll},:(] (?!Mac\b|MacWall\b|I\b)[\p{Lu}][\p{Ll}]+/u,
  /\d/, // a number, size, version or date
  /\*\*[^*]+\*\*/, // a named control or key term
  /[→>]\s*\S/, // a menu path
  /`[^`]+`/,
  /\]\(https?:/, // a source
  /\b(Command|Control|Option|Shift|Esc|⌘|⌥|⌃)\b/,
]

export function substance(page) {
  const units = unitsOf(page, { meta: false })
  const count = units.reduce((sum, unit) => sum + words(unit.text).length, 0)
  const details = new Set(
    units
      .filter((unit) => ["text", "list", "answer"].includes(unit.where))
      .flatMap((unit) => sentencesOf(unit.text))
      .filter((sentence) => DETAIL.some((pattern) => pattern.test(sentence)))
  ).size
  // A table row is one statement whatever its cells hold.
  const rows = page.sections
    .filter((block) => block.type === "table")
    .reduce((sum, block) => sum + block.rows.length, 0)
  const types = new Set(page.sections.map((block) => block.type))
  const formats = [
    types.has("ol"),
    types.has("ul"),
    types.has("table"),
    types.has("image") || types.has("video"),
    (page.faq?.length ?? 0) > 0,
  ].filter(Boolean).length
  return { words: count, details: details + rows, formats }
}

export function substanceProblems(page) {
  const need = SUBSTANCE[page.kind]
  const have = substance(page)
  const problems = []
  if (have.words < need.words)
    problems.push({
      blocking: true,
      text: `${have.words} words, at least ${need.words} needed`,
    })
  if (have.details < need.details)
    problems.push({
      blocking: true,
      text: `${have.details} concrete statements (a step, a number, a named setting, a source), at least ${need.details} needed`,
    })
  if (have.formats < need.formats)
    problems.push({
      blocking: false,
      text: "no more than one of: steps, list, table, picture, FAQ",
    })
  return problems
}

/**
 * `site` answers what the page can't: `status(pathname)` is "ok",
 * "redirect", "missing" or "unknown", and `ids(pathname)` the section ids of
 * a page, or null when they can't be read.
 */
export function linkProblems(page, site) {
  const problems = []
  const seen = new Set()
  const ownIds = new Set(
    page.sections.filter((block) => block.id).map((block) => block.id)
  )
  for (const unit of unitsOf(page, { sources: true }))
    for (const { href, label } of linksIn(unit.text)) {
      if (seen.has(href)) continue
      seen.add(href)
      if (!label.trim())
        problems.push({ blocking: true, text: `link without text: ${href}` })
      const local = href.replace(/^https?:\/\/(www\.)?macwall\.app(?=\/|$)/, "")
      if (/^(https?:|mailto:|macwall:)/.test(local)) continue
      if (local.startsWith("#")) {
        if (!ownIds.has(local.slice(1)))
          problems.push({ blocking: true, text: `no section ${local}` })
        continue
      }
      const [target, hash] = (local || "/").split("#")
      const path = target.split("?")[0].replace(/(.)\/+$/, "$1")
      if (!path.startsWith("/")) {
        problems.push({ blocking: true, text: `relative link ${href}` })
        continue
      }
      const place = hash ? `${path}#${hash}` : path
      if (seen.has(`at ${place}`)) continue
      seen.add(`at ${place}`)
      const status = site.status(path)
      if (status === "missing")
        problems.push({ blocking: true, text: `broken link ${href}` })
      else if (status === "redirect")
        problems.push({ blocking: false, text: `${href} redirects` })
      else if (status === "unknown")
        problems.push({
          blocking: false,
          text: `${href} can only be checked on a running site`,
        })
      else if (hash) {
        const ids = path === page.path ? ownIds : site.ids(path)
        if (ids && !ids.has(hash))
          problems.push({ blocking: true, text: `no section ${href}` })
      }
    }
  return problems
}

// --- Other apps -------------------------------------------------------------

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

/** Which known apps a text names, in order: `[{ name, index }]`. */
export function namesIn(text, apps) {
  const list = [...apps].sort((a, b) => b.name.length - a.name.length)
  if (!list.length) return []
  const pattern = new RegExp(
    `(?<![\\p{L}\\p{N}])(${["MacWall", ...list.map((app) => app.name)]
      .sort((a, b) => b.length - a.length)
      .map(escape)
      .join("|")})(?![\\p{L}\\p{N}])`,
    "gu"
  )
  return [...text.matchAll(pattern)].map((match) => ({
    name: match[1],
    index: match.index,
  }))
}

const CLAIM =
  /\d|\b(free|paid|subscription|requires?|needs?|supports?|includes?|runs?|plays?|costs?|only|no|not|can't|doesn't|isn't|has|lacks?|watermark)\b/i

const isOutside = ({ href }) =>
  /^https?:/.test(href) &&
  !/^https?:\/\/([\w-]+\.)*macwall\.app(\/|$)/.test(href)

const externalLinks = (page) =>
  unitsOf(page, { sources: true })
    .flatMap((unit) => linksIn(unit.text))
    .filter(isOutside)

/** Drops links to our own pages: "see Plash vs MacWall" claims nothing. */
const withoutOwnLinks = (text) =>
  text.replace(LINK, (match, image, label, href) =>
    isOutside({ href }) ? match : "…"
  )

/**
 * Claims about another app need a page that says so, on this page. A
 * comparison must cite each app it is about (named in its title or heading);
 * an app it only mentions gets a note.
 */
export function comparisonSourceProblems(page, apps) {
  const urls = externalLinks(page).map(({ href }) => href)
  const claims = new Map()
  for (const unit of unitsOf(page, { meta: false }))
    for (const sentence of sentencesOf(withoutOwnLinks(unit.text))) {
      const context = unit.where === "table" ? unit.about : ""
      if (!CLAIM.test(visibleText(sentence))) continue
      for (const { name } of namesIn(
        `${visibleText(sentence)} ${visibleText(context)}`,
        apps
      ))
        if (name !== "MacWall" && !claims.has(name)) claims.set(name, sentence)
    }
  if (!claims.size) return []
  const subjects = new Set(
    namesIn(`${page.title} ${page.headline}`, apps).map(({ name }) => name)
  )
  if (urls.length === 0)
    return [
      {
        blocking: true,
        text: `no outside source for claims about ${[...claims.keys()].join(", ")}`,
      },
    ]
  return [...claims].flatMap(([name, sentence]) => {
    const { keys } = apps.find((app) => app.name === name)
    if (urls.some((url) => keys.some((key) => url.includes(key)))) return []
    return [
      {
        blocking: Boolean(page.comparison) && subjects.has(name),
        text: `no source from ${name} itself: ${quote(sentence, 110)}`,
      },
    ]
  })
}

const MONTHS =
  "January February March April May June July August September October November December".split(
    " "
  )
const READ_ON = new RegExp(
  `\\b(?:accessed|read|checked)(?: on)? (\\d{1,2}) (${MONTHS.join("|")}) (\\d{4})\\b`,
  "i"
)

/** "2026-12-26" for a real calendar day, else null. */
export function calendarDay(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso ?? "")) return null
  const date = new Date(`${iso}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(iso)
    ? iso
    : null
}

const daysBetween = (from, to) =>
  Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000)

export function sourceDateProblems(page, today) {
  const problems = []
  const old = []
  for (const item of sourceItems(page)) {
    const link = linksIn(item).find(isOutside)
    if (!link) continue
    const match = item.match(READ_ON)
    const iso =
      match &&
      calendarDay(
        `${match[3]}-${String(MONTHS.findIndex((m) => m.toLowerCase() === match[2].toLowerCase()) + 1).padStart(2, "0")}-${match[1].padStart(2, "0")}`
      )
    if (!iso)
      problems.push({
        blocking: true,
        text: `source without the day it was read: ${link.label} (${link.href})`,
      })
    else if (iso > today)
      problems.push({
        blocking: true,
        text: `source read in the future (${iso}): ${link.label}`,
      })
    else if (daysBetween(iso, today) > SOURCE_MAX_AGE_DAYS) old.push(iso)
  }
  if (old.length)
    problems.push({
      blocking: false,
      text: `${old.length} source${old.length > 1 ? "s" : ""} last read over ${SOURCE_MAX_AGE_DAYS} days ago (oldest ${old.sort()[0]})`,
    })
  if (page.kind === "article" && externalLinks(page).length === 0)
    problems.push({ blocking: false, text: "no outside source at all" })
  return problems
}

// --- Prices and "free" ------------------------------------------------------

const AMOUNT =
  /(?:US)?\$\s?\d[\d,]*(?:\.\d{1,2})?|(?:[₹€£¥₺]|\b(?:Rs\.?|INR|EUR|GBP|TRY|PKR)\s?)\s?\d[\d,]*(?:\.\d{1,2})?|\b\d[\d,]*(?:\.\d{1,2})?\s?(?:€|₹|£|₺)/g
const SALE_PRICE =
  /\b\d{1,2}\s?(?:%|percent) off\b|\b(?:HOLIDAY30|BLACKFRIDAY)\b|\b(?:sale|discount(?:ed)?|promo|coupon) (?:price|code)\b/i

/** The app an amount at `index` belongs to: the last one named before it. */
function ownerAt(names, index) {
  const before = names.filter((entry) => entry.index < index)
  return (before.at(-1) ?? names[0])?.name ?? null
}

/** As `ownerAt`, falling back to the table header or heading above the text. */
function ownerIn(unit, names, about, index) {
  const nearest = unit.where === "table" ? about[0] : about.at(-1)
  return ownerAt(names, index) ?? nearest?.name ?? null
}

/**
 * `prices.allowed` is what copy may quote for MacWall ("$12.99"),
 * `prices.other` its other regular prices (more Macs).
 */
export function priceProblems(page, apps, prices) {
  const problems = []
  for (const unit of unitsOf(page)) {
    const text = visibleText(unit.text)
    const about = namesIn(visibleText(unit.about), apps)
    const names = namesIn(text, apps)
    const ownerOf = (index) => ownerIn(unit, names, about, index)
    for (const match of text.matchAll(AMOUNT)) {
      const amount = match[0].replace(/^US|\s/g, "")
      const owner = ownerOf(match.index)
      if (owner && owner !== "MacWall") continue
      if (prices.allowed.includes(amount)) continue
      const around = quote(
        text.slice(Math.max(0, match.index - 50), match.index + 60)
      )
      if (!amount.startsWith("$"))
        problems.push({ blocking: true, text: `regional price ${around}` })
      else if (prices.other.includes(amount))
        problems.push({
          blocking: false,
          text: `price for more Macs (${amount}): ${around}`,
        })
      else if (owner)
        problems.push({
          blocking: true,
          text: `${amount} is not MacWall's regular price: ${around}`,
        })
      else
        problems.push({
          blocking: false,
          text: `${amount} without saying whose price it is: ${around}`,
        })
    }
    const sale = text.match(SALE_PRICE)
    if (sale) {
      const owner = ownerOf(sale.index)
      if (!owner || owner === "MacWall")
        problems.push({
          blocking: true,
          text: `sale price or code: ${quote(text.slice(Math.max(0, sale.index - 50), sale.index + 60))}`,
        })
    }
  }
  return problems
}

/** Uses of "free" that are true: the trial, updates, or no claim at all. */
const HONEST_FREE = [
  /\b(?:not|never|isn't|aren't|no|nothing|without|nor)\b[^.;:]{0,40}\bfree\b/gi,
  /\bfree\b(?:(?!\b(?:after|when|once)\b)[^.;]){0,40}\btrial\b/gi,
  /\btrial\b (?:is|are)\b[^.;,]{0,15}\bfree\b/gi,
  /\btry\b[^.;]{0,25}\bfree\b/gi,
  /\bfree (?:to try )?for (?:the first )?(?:(?:24|twenty-four) hours|(?:3|three) days)\b/gi,
  /\bneither free\b/gi,
  /\bfree (?:24|day|for a day)\b[- ]?h?(?:ours?)?/gi,
  /\bfree (?:app |macwall )?updates?\b/gi,
  /\b(?:updates?|upgrades?)\b[^.;]{0,30}\bfree\b/gi,
  /\bfree (?:to )?download\b/gi,
  /\bdownloads?\b[^.;]{0,30}\bfree\b/gi,
  /\bfree (?:up|space|storage|disk|memory|browser|tools?|plans?|picks?|options?|apps?|account)\b/gi,
  /\b(?:feel|break|leave|leaves|keep) free\b/gi,
  /\b[\w]+-free\b/gi,
]
const PAID_PART =
  "(?:MacWall|Notch Hub|[Ll]yrics|[Mm]usic scenes?|Edge Glow|Depth Effect|Bend|[Ll]ive Lock Screen|MacWall Pro|Pro license)"
const CALLED_FREE = [
  // "The Notch Hub is free", "lyrics stay free"
  new RegExp(
    `\\b${PAID_PART}\\b[^,.;:]{0,30}\\b(?:is|are|stays?|remains?|comes?|works?)\\b(?! neither)[^,.;:]{0,20}\\bfree\\b`
  ),
  // "free synced lyrics", "MacWall's free version", "lyrics for free"
  new RegExp(`\\b[Ff]ree (?:[a-z]+ ){0,2}${PAID_PART}\\b`),
  new RegExp(`\\bMacWall(?:'s|’s)? (?:[a-z]+ )?free\\b`),
  new RegExp(`\\b${PAID_PART}\\b[^,.;:]{0,30}\\bfor free\\b`),
]
/**
 * MacWall itself called a free app or said to have a free plan. Read before
 * HONEST_FREE, which drops "free app" because other apps really are free.
 */
const FREE_APP = [
  /\bMacWall(?: app)?(?:,| is| has| offers| includes| comes with| remains| stays)(?: also| still)?(?: one of the best| the best| an?)? free (?![a-z0-9 -]*\btrial\b)(?:[a-z-]+ ){0,3}(?:apps?|plan|version|tier|account|option|pick)\b/i,
  /\bfree MacWall\b(?! (?:trial|updates?|download|tools?)\b)/i,
]
/**
 * "Free live wallpapers", "wallpapers are free" and "a free download": true of
 * some other apps, never of MacWall unless the same sentence names the trial.
 */
const FREE_WALLPAPERS = [
  /\bfree (?!and\b|or\b|on\b|for\b|to\b|with\b|in\b|from\b|trial\b)(?:[\w-]+ ){0,3}?(?:wallpapers\b(?! (?:tools?|apps?|options?)\b)|wallpaper(?= (?:for|on|to|downloads?)\b|[.,;:!]|$))/i,
  /\bfree wallpapers?\b(?! (?:tools?|apps?|options?|resizer|maker|creator|converter|website|site)\b)/i,
  /\bwallpapers? (?:is|are|stays?|remains?|comes?)(?: [\w-]+){0,2} free\b/i,
  /\b(?:download|get|play|set|use)s?\b[^.;:]{0,30}\bwallpapers?\b[^.;:,]{0,15}\bfor free\b/i,
]
const FREE_DOWNLOAD =
  /\bfree downloads?\b|\bdownload MacWall (?:now |today )?(?:for )?free\b/i
const SAYS_TRIAL = /\btrial\b|\b(?:24|twenty-four)[- ]hours?\b|\b(?:3|three)[- ]days?\b/i
const SAYS_PAID = /\bPro\b|\bpaid\b|\bpay\b|\$\d/
/** Words that make unnamed copy ours: "our wallpapers", "we offer". */
const OURS =
  /\bour (?:[\w-]+ ){0,4}(?:wallpapers?|gallery|catalog|collection|library|downloads?)\b|\bwe(?:'ve| have| offer| give| provide| add| make| publish)\b|\bthis (?:(?:web)?site|gallery)\b/i
/** An invitation to take them: "Browse free live wallpapers for your Mac". */
const INVITES =
  /^(?:browse|choose|discover|download|enjoy|explore|find|get|grab|pick|try)\b/i

/**
 * The problem with a sentence that offers free wallpapers or a free download,
 * or null. `ownerOf(index)` is the app that part is about; `ownPage` says the
 * page sells MacWall, so copy that names no app is about it. In a `label` (a
 * title or heading) elsewhere, wallpapers that name no app get a note.
 */
function freeOffer(sentence, ownerOf, { ownPage, label }) {
  // "MacWall has no free wallpapers" offers none.
  const text = sentence.replace(HONEST_FREE[0], (match) =>
    " ".repeat(match.length)
  )
  if (SAYS_TRIAL.test(text)) return null
  const wallpapers = FREE_WALLPAPERS.map((pattern) => text.match(pattern)).find(
    Boolean
  )
  const download = SAYS_PAID.test(text) ? null : text.match(FREE_DOWNLOAD)
  const offer = wallpapers ?? download
  if (!offer) return null
  const owner = ownerOf(offer.index)
  if (owner && owner !== "MacWall") return null
  const what = wallpapers ? "wallpapers" : "download"
  // A named place that isn't an app ("from Apple's site") is someone else's.
  const elsewhere =
    /\b(?:from|on|at|in) (?!Mac\b|macOS\b)(?:the )?\p{Lu}/u.test(
      text.slice(offer.index)
    )
  if (
    owner ||
    (!elsewhere && (ownPage || OURS.test(text) || INVITES.test(text)))
  )
    return { blocking: true, text: `calls MacWall's ${what} free` }
  return label && wallpapers && !elsewhere
    ? { blocking: false, text: "check who is free here" }
    : null
}

const NO_COST = /\b(?:at no (?:extra )?cost|costs? nothing|free of charge)\b/gi

/**
 * After the trial the whole app needs Pro. Blocks a clause that calls a part
 * of MacWall, its wallpapers or its download free. Notes, for a person to
 * read, one where "free" and MacWall share a sentence and no other app is
 * named, and a title or heading that offers free wallpapers from nobody.
 */
export function freeClaimProblems(page, apps) {
  const problems = []
  const ownPage = page.kind === "commercial" && !page.comparison
  for (const unit of unitsOf(page)) {
    const about = namesIn(visibleText(unit.about), apps)
    const label = ["title", "headline", "heading"].includes(unit.where)
    const yes = visibleText(unit.text).match(/^Yes\b[^.]*/)?.[0]
    if (
      unit.where === "answer" &&
      /\bfree\b/i.test(unit.about) &&
      new RegExp(`\\b${PAID_PART}\\b`).test(unit.about) &&
      yes &&
      !/trial|24/.test(yes)
    )
      problems.push({
        blocking: true,
        text: `calls a paid part free: ${quote(`${unit.about} ${unit.text}`)}`,
      })
    for (const raw of sentencesOf(unit.text)) {
      const sentence = visibleText(raw)
      if (sentence.endsWith("?")) continue
      let rest = sentence.replace(NO_COST, "free")
      if (!/\bfree\b/i.test(rest)) continue
      if (FREE_APP.some((pattern) => pattern.test(rest))) {
        problems.push({
          blocking: true,
          text: `calls MacWall free: ${quote(sentence)}`,
        })
        continue
      }
      const named = namesIn(rest, apps)
      const offer = freeOffer(
        rest,
        (index) => ownerIn(unit, named, about, index),
        { ownPage, label }
      )
      if (offer) {
        problems.push({
          blocking: offer.blocking,
          text: `${offer.text}: ${quote(sentence)}`,
        })
        continue
      }
      for (const pattern of HONEST_FREE) rest = rest.replace(pattern, " ")
      if (!/\bfree\b/i.test(rest)) continue
      const certain = CALLED_FREE.some((pattern) => pattern.test(rest))
      const names = namesIn(rest, apps).map(({ name }) => name)
      if (
        !certain &&
        (!names.length || names.some((name) => name !== "MacWall"))
      )
        continue
      problems.push({
        blocking: certain,
        text: `${certain ? "calls a paid part free" : "check who is free here"}: ${quote(sentence)}`,
      })
    }
  }
  return problems
}

// --- Wording ----------------------------------------------------------------

const FILLER = [
  /\bin today'?s (?:digital|modern|fast-paced|busy)\b/i,
  /\b(?:fast-paced|ever-changing|ever-evolving) world\b/i,
  /\blook no further\b/i,
  /\bgame[- ]changer\b/i,
  /\b(?:unleash|unlock) (?:the|your) (?:full |true )?(?:power|potential|creativity)\b/i,
  /\b(?:take|bring|elevate) your [\w ]{1,30} to the next level\b/i,
  /\belevate your\b/i,
  /\b(?:dive|delve) (?:in|into|deeper|deep)\b/i,
  /\bit'?s (?:worth|important) (?:noting|to note)\b/i,
  /\b(?:in conclusion|to sum up|all in all|at the end of the day)\b/i,
  /\bwithout further ado\b/i,
  /\bseamless(?:ly)? (?:integrat|experience|blend)/i,
  /\b(?:cutting-edge|state-of-the-art|next-generation|best-in-class|world-class)\b/i,
  /\b(?:a|the) (?:myriad|plethora|treasure trove) of\b/i,
  /\bneedless to say\b/i,
  /\bwhether you'?re an? [\w ]+ or an? [\w ]+, /i,
  /\b(?:rest assured|say goodbye to|we'?ve got you covered)\b/i,
  /\bin the (?:realm|world) of\b/i,
]

const TESTED =
  /\b(?:we|we've|our team|i|i've) (?:have |also |personally |recently )?(?:tested|measured|benchmarked|timed|tried(?: out)?)\b|\b(?:in|from|during) our (?:own )?(?:tests?|testing|benchmarks?|measurements?|lab)\b|\bour (?:tests?|testing|benchmarks?|measurements?) (?:show|found|prove|confirm)|\bhands-on (?:test|review)/i

function wordingProblems(page, patterns, describe) {
  const problems = []
  for (const unit of unitsOf(page))
    for (const sentence of sentencesOf(unit.text)) {
      const text = visibleText(sentence).replace(/’/g, "'")
      const pattern = patterns.find((entry) => entry.test(text))
      if (pattern) problems.push(describe(text, text.match(pattern)[0]))
    }
  return problems
}

export const fillerProblems = (page) =>
  wordingProblems(page, FILLER, (text, match) => ({
    blocking: true,
    text: `filler “${match}”: ${quote(text, 110)}`,
  }))

/**
 * "We tested" needs a record on the page: the Mac, the macOS version and the
 * day. With all three it is only a note, because a script can't tell whether
 * the test took place.
 */
export function testedProblems(page) {
  const body = unitsOf(page)
    .map((unit) => visibleText(unit.text))
    .join("\n")
  const recorded =
    /\bM\d(?: (?:Pro|Max|Ultra))?\b|\bIntel\b/.test(body) &&
    /\bmacOS \d+\.\d+/.test(body) &&
    new RegExp(
      `\\b(?:tested|measured|timed|tried)\\b(?:[^.]|\\.(?=\\d)){0,120}\\b\\d{1,2} (?:${MONTHS.join("|")}) \\d{4}`,
      "i"
    ).test(body)
  return wordingProblems(page, [TESTED], (text) => ({
    blocking: !recorded,
    text: `${recorded ? "keep the record of this test" : "a test without its Mac, macOS version and day"}: ${quote(text, 120)}`,
  }))
}

// --- Pictures, calls to action, dates ----------------------------------------

/** `site.hasFile(path)` says whether a root-relative file is in /public. */
export function imageProblems(page, site) {
  const problems = []
  const images = [
    ...(page.images ?? []),
    ...page.sections.filter((block) => block.type === "image"),
  ]
  for (const image of images) {
    const alt = image.alt?.trim() ?? ""
    if (!alt)
      problems.push({ blocking: true, text: `no alt text: ${image.src}` })
    else if (/\.(jpe?g|png|webp|avif)$/i.test(alt) || alt.length < 12)
      problems.push({
        blocking: true,
        text: `alt text says too little: ${image.src} ${quote(alt)}`,
      })
    if (image.src?.startsWith("/") && !site.hasFile(image.src))
      problems.push({ blocking: true, text: `missing picture ${image.src}` })
  }
  return problems
}

const NEXT_STEP =
  /^(?:https:\/\/macwall\.app)?\/(?:download|pricing|wallpapers?|upload|tools)(?:[/#?]|$)/

export function ctaProblems(page) {
  const inCopy = unitsOf(page)
    .flatMap((unit) => linksIn(unit.text))
    .some(({ href }) => NEXT_STEP.test(href))
  if (!page.templateCta && !inCopy)
    return [{ blocking: true, text: "no button or link to a next step" }]
  if (page.kind === "article" && !inCopy)
    return [
      {
        blocking: false,
        text: "only the template's button; the copy itself links to no product, gallery or tool page",
      },
    ]
  return []
}

export function dateProblems(page, today) {
  const problems = []
  for (const field of ["publishedAt", "updatedAt"]) {
    const value = page[field]
    if (value === undefined) continue
    if (!calendarDay(value))
      problems.push({ blocking: true, text: `${field} ${value} is not a date` })
    else if (value > today)
      problems.push({
        blocking: true,
        text: `${field} ${value} is in the future`,
      })
  }
  if (page.kind === "article" && !page.publishedAt)
    problems.push({ blocking: true, text: "no publishedAt" })
  else if (!page.publishedAt && !page.updatedAt)
    problems.push({ blocking: false, text: "no date at all" })
  if (page.publishedAt && page.updatedAt && page.updatedAt < page.publishedAt)
    problems.push({
      blocking: true,
      text: `updated ${page.updatedAt}, before it was published ${page.publishedAt}`,
    })
  return problems
}

function identityProblems(page) {
  const problems = []
  if (!page.title?.trim()) problems.push({ blocking: true, text: "no title" })
  if (!page.keywords?.[0]?.trim())
    problems.push({ blocking: true, text: "no main search phrase" })
  return problems
}

// ---------------------------------------------------------------------------
// Everything
// ---------------------------------------------------------------------------

/** Rule ids with the line each one gets in the report, in report order. */
export const RULES = {
  identity: "Has a title and a main search phrase",
  "unique-title": "Titles used once",
  "unique-query": "Main search phrases used once",
  "shared-query": "Side phrases that belong to another page",
  "copied-text": "Pages that repeat each other",
  "own-text": "Pages with too little text of their own",
  opening: "Answer in the opening paragraph",
  substance: "Useful substance",
  links: "Internal links",
  "comparison-sources": "Sources for claims about other apps",
  "source-dates": "Dated sources",
  prices: "Prices",
  free: "“Free” claims",
  filler: "Filler phrases",
  tested: "Claims of a test",
  images: "Pictures and alt text",
  cta: "Calls to action",
  dates: "Page dates",
}

/** Rules that need the whole page to call something missing. */
const WHOLE_PAGE = new Set(["identity", "opening", "substance"])

/**
 * Every problem in `pages`: `{ rule, blocking, paths, text }`. With `batch`
 * (a Set of paths) only problems that touch one of those pages are returned;
 * they are still compared with the whole site.
 */
export function checkContent(pages, { site, apps, prices, today, batch }) {
  const rules = {
    identity: identityProblems,
    opening: openingProblems,
    substance: substanceProblems,
    links: (page) => linkProblems(page, site),
    "comparison-sources": (page) => comparisonSourceProblems(page, apps),
    "source-dates": (page) => sourceDateProblems(page, today),
    prices: (page) => priceProblems(page, apps, prices),
    free: (page) => freeClaimProblems(page, apps),
    filler: fillerProblems,
    tested: testedProblems,
    images: (page) => imageProblems(page, site),
    cta: ctaProblems,
    dates: (page) => dateProblems(page, today),
  }
  const inBatch = (path) => !batch || batch.has(path)
  const problems = [...repeatedIdentity(pages), ...copiedText(pages)].filter(
    (problem) => problem.paths.some(inBatch)
  )
  for (const page of pages.filter(isChecked)) {
    if (!inBatch(page.path)) continue
    for (const [rule, check] of Object.entries(rules))
      for (const problem of check(page))
        problems.push({
          rule,
          blocking: problem.blocking && !(page.partial && WHOLE_PAGE.has(rule)),
          paths: [page.path],
          text: `${page.path}: ${problem.text}`,
        })
  }
  return problems
}
