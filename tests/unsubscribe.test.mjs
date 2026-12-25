import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import ts from "typescript"
import { loadFunctions } from "./source-harness.mjs"

function tokens(env) {
  return loadFunctions(
    "lib/email/trial-unsubscribe.ts",
    [
      "unsubscribeSecrets",
      "bytesToBase64Url",
      "base64UrlToBytes",
      "importHmacKey",
      "signTrialUnsubscribeToken",
      "parseTrialUnsubscribeToken",
      "sameToken",
    ],
    { process: { env }, textEncoder: new TextEncoder() }
  )
}

const EMAIL = "test@example.test"

test("links already sent keep working after the signing key changes", async () => {
  const sent = await tokens({ CRON_SECRET: "first" }).signTrialUnsubscribeToken(EMAIL)
  const accepts = async (env, token) =>
    (await tokens(env).parseTrialUnsubscribeToken(token)) === EMAIL

  // Nothing changes until the new secrets exist.
  assert.equal(await accepts({ CRON_SECRET: "first" }, sent), true)
  assert.equal(await accepts({ CRON_SECRET: "first", UNSUBSCRIBE_SECRET: "own" }, sent), true)
  const rotated = { CRON_SECRET: "second", UNSUBSCRIBE_SECRET: "own", UNSUBSCRIBE_SECRET_OLD: "first" }
  assert.equal(await accepts(rotated, sent), true)
  assert.equal(await accepts({ CRON_SECRET: "second", UNSUBSCRIBE_SECRET: "own" }, sent), false)

  // New links use the dedicated key and don't depend on the cron one.
  const fresh = await tokens(rotated).signTrialUnsubscribeToken(EMAIL)
  assert.equal(await accepts({ UNSUBSCRIBE_SECRET: "own" }, fresh), true)
  assert.equal(await accepts(rotated, `${fresh.slice(0, -2)}xx`), false)
  assert.equal(await accepts(rotated, "not-a-token"), false)
})

/** Runs the page with elements as plain { type, props } objects. */
async function renderPage(query) {
  const path = "app/(product)/unsubscribe/trial/page.tsx"
  const parsed = ts.createSourceFile(path, fs.readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true)
  const page = parsed.statements.find((node) => ts.isFunctionDeclaration(node))
  const js = ts.transpileModule(page.getText(parsed).replace("export default ", ""), {
    fileName: path,
    compilerOptions: { target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.React },
  }).outputText
  // Only these exist: a page that writes while rendering fails here.
  const Page = new Function(
    "React",
    "parseTrialUnsubscribeToken",
    "TrialUnsubscribe",
    "UnsubscribeStatus",
    `${js}; return ${page.name.text}`
  )(
    { createElement: (type, props) => ({ type, props }) },
    async (token) => (token === "valid" ? EMAIL : null),
    "redeem",
    "status"
  )
  return Page({ searchParams: Promise.resolve(query) })
}

test("opening the link only checks it; the browser redeems it", async () => {
  assert.deepEqual(await renderPage({ t: "valid" }), { type: "redeem", props: { token: "valid" } })
  for (const query of [{ t: "broken" }, {}, { result: "other" }]) {
    assert.deepEqual(await renderPage(query), { type: "status", props: { state: "invalid" } })
  }
  for (const result of ["done", "failed"]) {
    assert.deepEqual(await renderPage({ result }), { type: "status", props: { state: result } })
  }
  const client = fs.readFileSync(
    "app/(product)/unsubscribe/trial/_components/trial-unsubscribe.client.tsx",
    "utf8"
  )
  assert.match(client, /fetch\(endpoint, \{ method: "POST"/)
  assert.match(client, /<noscript>\s*<form method="post"/)
})

test("one-click POST answers as before; the no-JavaScript form gets a page", async () => {
  const run = (outcome, query) =>
    loadFunctions("app/api/unsubscribe/trial/route.ts", ["POST"], {
      NextResponse: Object.assign(
        function (body, init) {
          return new Response(body, init)
        },
        {
          json: (body, init) => Response.json(body, init),
          redirect: (url, status) => Response.redirect(url, status),
        }
      ),
      unsubscribeTrialEmailByToken: async () => outcome,
    }).POST(new Request(`https://example.test/api/unsubscribe/trial?t=x${query}`, { method: "POST" }))

  assert.equal((await run({ ok: true }, "")).status, 200)
  assert.equal((await run({ ok: false, error: "invalid_token" }, "")).status, 400)
  assert.equal((await run({ ok: false, error: "update_failed" }, "")).status, 500)
  for (const [outcome, result] of [[{ ok: true }, "done"], [{ ok: false, error: "update_failed" }, "failed"]]) {
    const response = await run(outcome, "&page=1")
    assert.equal(response.status, 303)
    assert.equal(response.headers.get("location"), `https://example.test/unsubscribe/trial?result=${result}`)
  }
})

test("an address with wildcard characters matches only itself", () => {
  const { emailPattern } = loadFunctions("lib/email/trial-unsubscribe.ts", ["emailPattern"], {})
  assert.equal(emailPattern("a_b%c*d@example.com"), "a\\_b\\%c_d@example.com")
})
