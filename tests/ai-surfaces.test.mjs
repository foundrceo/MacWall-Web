import "./alias-hooks.mjs"

import assert from "node:assert/strict"
import test from "node:test"

const { llmsTxtHeader, llmsTxtSummary } = await import("../lib/ai/llms-txt.ts")
const { currentPromotionLines, licenseSummarySentence } =
  await import("../lib/ai/price-facts.ts")
const { getMacwallAiInfoPage } = await import("../lib/ai/macwall-ai-info.ts")
const { marketingAiSummaryLinks } =
  await import("../lib/marketing-ai-summary.ts")
const { getAboutPage } =
  await import("../lib/company/about-press.ts")

const at = (iso) => Date.parse(iso)
const ORIGIN = "https://macwall.app"

test("llms.txt quotes the regular starting price and lists no sale", () => {
  for (const iso of [
    "2026-11-06T12:00:00Z",
    "2026-11-15T00:00:00Z",
    "2026-11-27T00:00:00Z",
    "2026-12-03T00:00:00Z",
    "2026-12-24T12:00:00Z",
  ]) {
    const header = llmsTxtHeader(ORIGIN, at(iso))
    assert.match(header, /\$12\.99/)
    assert.doesNotMatch(header, /\$9\.09|Current promotion|Christmas Sale|Black Friday|New Year Sale/)
    assert.doesNotMatch(header, /India|\$4\.99|\$3\.49/)
    assert.deepEqual(currentPromotionLines(at(iso)), [])
  }
})

test("llms.txt summary states the shipped behavior, not the old copy", () => {
  for (const iso of ["2026-11-06T12:00:00Z", "2026-12-03T00:00:00Z"]) {
    const summary = llmsTxtSummary(at(iso))
    assert.doesNotMatch(summary, /Low Power Mode|low battery|charged in USD/)
    assert.match(summary, /Pause on battery/)
    assert.match(summary, /System Wallpaper/)
    assert.match(summary, /MacWall Native/)
    assert.match(summary, /macOS 27/)
    assert.match(summary, /local currency/)
    assert.match(summary, /paid app with a free 24-hour trial/)
  }
  assert.match(llmsTxtSummary(at("2026-12-03T00:00:00Z")), /\$12\.99/)
  assert.doesNotMatch(llmsTxtSummary(at("2026-12-03T00:00:00Z")), /India|\$4\.99/)
})

test("SEO quotes only the starting price, up to 99 Macs", () => {
  for (const iso of ["2026-11-06T12:00:00Z", "2026-12-03T00:00:00Z"]) {
    const text = licenseSummarySentence(at(iso)) + llmsTxtSummary(at(iso))
    assert.match(text, /up to 99 Macs/)
    for (const price of ["$19.99", "$34.99", "$245.92", "$4.99"]) {
      assert.ok(!text.includes(price), `${iso}: ${price}`)
    }
  }
  assert.match(licenseSummarySentence(at("2026-12-03T00:00:00Z")), /starts at \$12\.99 for 3 Macs/)
  assert.match(licenseSummarySentence(at("2026-12-24T12:00:00Z")), /starts at \$12\.99 for 3 Macs/)
  assert.doesNotMatch(licenseSummarySentence(at("2026-12-24T12:00:00Z")), /\$9\.09|Christmas Sale/)
})

test("/ai-info answers 'Is MacWall free?' with No and quotes no stale facts", () => {
  const page = getMacwallAiInfoPage(at("2026-11-06T12:00:00Z"))
  const free = page.faq.find((item) => item.question === "Is MacWall free?")
  assert.ok(free)
  assert.match(
    free.answer,
    /^No\. MacWall is a paid app with a free 24-hour trial/
  )

  const text = JSON.stringify(page)
  assert.doesNotMatch(text, /charged in USD/)
  assert.doesNotMatch(text, /Low Power Mode/)
  assert.doesNotMatch(text, /needs Screen Recording/)
  assert.doesNotMatch(text, /purchase:\d/)
  assert.doesNotMatch(text, /Wallper/i)
  assert.match(text, /local currency/)
  assert.doesNotMatch(text, /Current promotion|Black Friday|\$9\.09/)
  assert.match(text, /\$12\.99 one time/)
  assert.match(text, /macOS 27 Golden Gate/)
  assert.ok(page.faq.length >= 14, `${page.faq.length} FAQs`)

  const later = JSON.stringify(getMacwallAiInfoPage(at("2026-12-03T00:00:00Z")))
  assert.doesNotMatch(later, /Current promotion/)
  assert.match(later, /\$12\.99 one time/)

  const christmas = JSON.stringify(getMacwallAiInfoPage(at("2026-12-24T12:00:00Z")))
  assert.doesNotMatch(christmas, /Current promotion|Christmas Sale|\$9\.09/)
  assert.match(christmas, /\$12\.99 one time/)
})

test("footer AI prompts use live URLs and current assistant endpoints", () => {
  const links = Object.values(marketingAiSummaryLinks)
  assert.equal(links.length, 4)
  for (const { href } of links) {
    const prompt = decodeURIComponent(new URL(href).searchParams.get("q"))
    assert.doesNotMatch(prompt, /\/submit\b|zero-overhead|ranks among/)
    assert.match(prompt, /https:\/\/macwall\.app\/ai-info/)
    assert.ok(href.length < 1500, `${href.length} chars`)
  }
  assert.match(
    marketingAiSummaryLinks.chatgpt.href,
    /^https:\/\/chatgpt\.com\/\?q=/
  )
  assert.match(
    marketingAiSummaryLinks.claude.href,
    /^https:\/\/claude\.ai\/new\?q=/
  )
  assert.match(marketingAiSummaryLinks.googleAiMode.label, /Google AI Mode/)
})

test("/about (with the press kit) names the company and invents no people or figures", () => {
  const text = JSON.stringify(getAboutPage())
  assert.match(text, /OG APPS, LLC/)
  assert.match(text, /38,000\+ downloads/)
  assert.doesNotMatch(text, /customers|purchases|revenue|founded|founder/i)
  assert.doesNotMatch(text, /Wallper/i)
})
