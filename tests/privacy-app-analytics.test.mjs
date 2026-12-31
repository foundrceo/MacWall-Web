import assert from "node:assert/strict"
import fs from "node:fs"
import test from "node:test"

const page = fs
  .readFileSync("app/(product)/legal/privacy/page.tsx", "utf8")
  .replace(/&apos;/g, "'")
  .replace(/&[lr]dquo;/g, '"')
  .replace(/\s+/g, " ")
const start = page.indexOf("App analytics (PostHog).")
const section = page.slice(start, page.indexOf("</li>", start))

// The app's 4.2.0 release notes announce the switch; its 4.5.1 source has it.
test("the page says app analytics can be turned off, and nowhere denies it", () => {
  assert.match(
    section,
    /From version 4\.2 you can turn this off in the App's Settings with "Share anonymous usage data"; it is on unless you turn it off\./
  )
  assert.doesNotMatch(
    page,
    /(?:does not|doesn't) (?:currently )?have a setting to turn (?:App )?analytics off/i
  )
  // Download counts follow the same switch.
  assert.match(page, /Turn it off with usage data in the App's Settings/)
})

test("it promises no more than the source shows", () => {
  assert.match(section, /stops recording new usage events and crash reports/)
  assert.match(section, /Events already waiting may still be sent/)
  assert.match(section, /what was already sent isn't deleted/)
  assert.match(section, /what our server sends when you buy/)
  assert.doesNotMatch(section, /sends no usage|nothing is sent|never sends/i)
})

// 4.1.1 was the last release whose code put it in the analytics profile.
test("the trial email is described as past versions' behavior", () => {
  assert.match(
    section,
    /Some versions before 4\.2 also added the email you start a trial with to the same analytics profile; later versions don't\./
  )
  assert.doesNotMatch(section, /the email you enter is added/)
})
