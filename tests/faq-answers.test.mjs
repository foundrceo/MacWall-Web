import "./alias-hooks.mjs"

import assert from "node:assert/strict"
import fs from "node:fs"
import { registerHooks } from "node:module"
import test from "node:test"

// lib/seo/routes.ts imports "@/lib/blog", a folder: resolve it to its index.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "@/lib/blog") {
      return nextResolve(
        new URL("../lib/blog/index.ts", import.meta.url).href,
        context
      )
    }
    return nextResolve(specifier, context)
  },
})

const {
  FAQ_HUB_PATH,
  faqAnswers,
  faqHubSeoPage,
  faqMarkdownDocuments,
  faqPricePaths,
  getAllFaqSlugs,
  getFaqAnswer,
} = await import("../lib/faq/answers.ts")
const { LYRIC_STYLE_COUNT } = await import("../lib/macwall-pricing-copy.ts")
const { faqHubJsonLd } = await import("../lib/faq/json-ld.ts")
const { getDocsPage } = await import("../lib/docs/pages.ts")
const { getBlogArticle } = await import("../lib/blog/index.ts")
const { displayPageDef } = await import("../lib/seo/display-pages.ts")
const { indexableMarketingPaths } = await import("../lib/seo/routes.ts")
const { formatPriceCents, offersFor, proPriceFor } =
  await import("../lib/pricing/sale-aware-price.ts")

const at = (iso) => Date.parse(iso)
const words = (text) => text.split(/\s+/).filter(Boolean).length
/** Everything a reader or crawler sees for one answer. */
const pageText = (answer) =>
  JSON.stringify([answer.answer, answer.description, answer.details])

/** Moments across the sale calendar: Black Friday everywhere, then none. */
const MOMENTS = [
  "2026-11-06T12:00:00Z",
  "2026-11-15T00:00:00Z",
  "2026-11-28T00:00:00Z",
  "2026-12-03T00:00:00Z",
].map(at)

test("10 to 15 answers with unique slugs, each at /faq#{slug}", () => {
  const slugs = getAllFaqSlugs()
  assert.ok(slugs.length >= 10 && slugs.length <= 15, `${slugs.length}`)
  assert.equal(new Set(slugs).size, slugs.length)
  for (const answer of faqAnswers()) {
    assert.match(answer.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/)
    assert.equal(answer.pathname, `${FAQ_HUB_PATH}#${answer.slug}`)
    assert.match(answer.publishedAt, /^\d{4}-\d{2}-\d{2}$/)
    assert.match(answer.updatedAt, /^\d{4}-\d{2}-\d{2}$/)
    assert.ok(answer.updatedAt >= answer.publishedAt)
  }
})

test("every direct answer is 40 to 60 words of plain text, sale or not", () => {
  for (const now of MOMENTS) {
    for (const answer of faqAnswers(now)) {
      const count = words(answer.answer)
      assert.ok(
        count >= 40 && count <= 60,
        `${answer.slug} at ${new Date(now).toISOString()}: ${count} words`
      )
      // It renders as plain text in the lead and in JSON-LD.
      assert.doesNotMatch(answer.answer, /\*\*|\[|\]\(|`|—/)
    }
  }
})

test("titles and descriptions fit the SEO rules and carry no price", () => {
  for (const answer of faqAnswers()) {
    const title = /\bMacWall\b/.test(answer.title)
      ? answer.title
      : `${answer.title} | MacWall`
    assert.ok(title.length <= 60, `${answer.slug} title ${title.length}`)
    const length = answer.description.length
    assert.ok(length >= 110 && length <= 160, `${answer.slug} desc ${length}`)
    assert.doesNotMatch(answer.title + answer.description, /—|\$\d/)
    assert.ok(answer.question.endsWith("?"), answer.slug)
  }
})

test("no answer quotes a regular price while that region's sale runs", () => {
  for (const now of MOMENTS) {
    for (const region of ["default", "india"]) {
      const offers = offersFor(region, now)
      if (offers[0].saleCents === null) continue
      const regular = offers.map((price) =>
        formatPriceCents(price.regularCents)
      )
      for (const answer of faqAnswers(now)) {
        for (const price of regular) {
          // India's 10-Mac regular price equals the default Pro price, which
          // is fine to show when only India is at full price.
          if (
            region === "india" &&
            offers.some(
              (offer) => formatPriceCents(offer.currentCents) === price
            )
          )
            continue
          assert.ok(
            !pageText(answer).includes(price),
            `${answer.slug} shows ${price} during the ${region} sale`
          )
        }
      }
    }
  }
})

test("prices follow the sale calendar", () => {
  const during = getFaqAnswer("is-macwall-free", at("2026-11-20T00:00:00Z"))
  const proSale = proPriceFor("default", at("2026-11-20T00:00:00Z"))
  assert.ok(during.answer.includes(formatPriceCents(proSale.currentCents)))
  assert.match(
    during.answer,
    /Black Friday sale, 30% off until the end of Nov 30, 2026, your time\./
  )
  assert.ok(!pageText(during).includes("$12.99"))

  const after = getFaqAnswer("is-macwall-free", at("2026-12-03T00:00:00Z"))
  assert.match(after.answer, /It costs \$12\.99\.$/)
  // Only the standard price is published; regional prices stay at checkout.
  const mid = getFaqAnswer("is-macwall-free", at("2026-11-15T00:00:00Z"))
  assert.ok(!/India|\$3\.49|\$4\.99/.test(pageText(mid)))

  // The priced answers live on the hub, so the hub is what gets revalidated.
  assert.deepEqual(faqPricePaths(), [FAQ_HUB_PATH])
})

test("doc links point at pages (and sections) that exist", () => {
  const appPage = (pathname) =>
    fs.existsSync(
      new URL(`../app/(product)${pathname}/page.tsx`, import.meta.url)
    )
  for (const answer of faqAnswers()) {
    assert.ok(answer.docLinks.length >= 2, answer.slug)
    for (const link of answer.docLinks) {
      const [path, fragment] = link.href.split("#")
      const [, section, slug] = path.split("/")
      const post = section === "blog" ? getBlogArticle(slug) : undefined
      const exists =
        section === "docs"
          ? Boolean(getDocsPage(slug))
          : section === "blog"
            ? Boolean(post)
            : path.startsWith("/wallpapers/display/")
              ? Boolean(displayPageDef(path.split("/").at(-1)))
              : appPage(path)
      assert.ok(exists, `${answer.slug} links ${link.href}`)
      // A link into a post's section needs a heading with that id.
      if (fragment && post)
        assert.ok(
          post.sections.some((block) => block.id === fragment),
          `${answer.slug} links ${link.href}: no #${fragment}`
        )
    }
  }
})

test("links between answers point at answers that exist", () => {
  const slugs = new Set(getAllFaqSlugs())
  for (const answer of faqAnswers()) {
    for (const [, slug] of pageText(answer).matchAll(/\/faq#([a-z0-9-]+)/g))
      assert.ok(slugs.has(slug), `${answer.slug} links /faq#${slug}`)
  }
})

test("the lyric style count on /pricing and home matches the docs list", () => {
  const docs = JSON.stringify(getDocsPage("music-lyrics-edge-glow"))
  const [, count, list] = docs.match(/There are (\d+) styles: ([^.]+)\./)
  assert.equal(Number(count), LYRIC_STYLE_COUNT)
  assert.equal(list.split(/, | and /).length, LYRIC_STYLE_COUNT)
})

test("the battery and CPU questions are one answer", () => {
  const answer = getFaqAnswer("does-macwall-drain-battery")
  assert.match(answer.question, /battery/i)
  assert.match(answer.question, /CPU/)
  assert.equal(getFaqAnswer("macwall-cpu-use"), undefined)
  const text = pageText(answer)
  assert.match(text, /Activity Monitor/)
  assert.match(text, /media hardware/)
})

test("FAQPage JSON-LD on the hub: every question, each answer the visible lead", () => {
  const origin = "https://macwall.app"
  const answers = faqAnswers()
  const graph = faqHubJsonLd(answers, origin)["@graph"]
  const page = graph.find((node) => node["@type"] === "FAQPage")
  const crumbs = graph.find((node) => node["@type"] === "BreadcrumbList")
  assert.equal(page["@id"], `${origin}/faq#webpage`)
  assert.equal(page.mainEntity.length, getAllFaqSlugs().length)
  answers.forEach((answer, index) => {
    const question = page.mainEntity[index]
    assert.equal(question.name, answer.question)
    assert.equal(question.acceptedAnswer.text, answer.answer)
    assert.equal(question.url, `${origin}/faq#${answer.slug}`)
  })
  assert.deepEqual(page.breadcrumb, { "@id": crumbs["@id"] })
  assert.deepEqual(
    crumbs.itemListElement.map((crumb) => [crumb.name, crumb.item]),
    [
      ["MacWall", origin],
      ["FAQ", `${origin}/faq`],
    ]
  )
})

test("the hub's Markdown twin, llms.txt entry and the sitemap cover every answer", () => {
  const documents = faqMarkdownDocuments()
  assert.equal(documents.length, 1)
  assert.equal(documents[0].path, FAQ_HUB_PATH)
  assert.doesNotMatch(documents[0].summary, /\$\d/)
  const markdown = documents[0].render()
  assert.match(markdown, /^---\n/)
  assert.match(markdown, /\n# MacWall questions/)
  for (const answer of faqAnswers()) {
    assert.ok(markdown.includes(`### ${answer.question}`), answer.slug)
    assert.ok(markdown.includes(answer.answer), answer.slug)
  }
  assert.ok(faqHubSeoPage().sections.length > 1)

  const paths = indexableMarketingPaths()
  assert.ok(paths.includes(FAQ_HUB_PATH))
  assert.ok(!paths.some((path) => path.startsWith("/faq/")))
})
