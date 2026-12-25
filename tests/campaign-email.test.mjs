import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import ts from "typescript"

const SOURCE = "supabase/functions/send-app-update-emails/index.ts"
const PEOPLE = ["a", "b", "c"].map((name) => ({ email: `${name}@example.test` }))

/** Runs the real handler with fake neighbours; nothing leaves the process. */
async function campaign(body, { block, send } = {}) {
  const parsed = ts.createSourceFile(
    SOURCE,
    fs.readFileSync(SOURCE, "utf8"),
    ts.ScriptTarget.Latest,
    true
  )
  const code = parsed.statements
    .filter((node) => !ts.isImportDeclaration(node))
    .map((node) => node.getText(parsed))
    .join("\n")
  const js = ts.transpileModule(code, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None },
  }).outputText

  let handler
  const sent = []
  const logged = []
  const calls = []
  const globals = {
    Deno: {
      env: { get: (name) => (name === "LICENSE_EMAIL_FROM" ? "hi@macwall.app" : "test") },
      serve: (fn) => (handler = fn),
    },
    console: { error() {}, log() {} },
    setTimeout: (fn) => setImmediate(fn),
    createClient: () => ({
      rpc: async (name, _args, options) => {
        calls.push(name)
        return options?.head
          ? { count: PEOPLE.length - logged.length, error: null }
          : { data: PEOPLE, error: null }
      },
      from: () => ({
        upsert: async (row) => {
          logged.push(row)
          return { error: null }
        },
      }),
    }),
    BLACK_FRIDAY_SALE: { code: "" },
    HOLIDAY_SALE: { code: "" },
    buildLifecycleEmail: () => ({ subject: "Sale", html: "", text: "" }),
    lifecycleCheckoutHref: () => "",
    marketingFrom: (from) => from,
    logoUrl: () => "",
    postalAddress: () => null,
    siteBaseUrl: () => "https://macwall.app",
    supportEmail: () => "",
    unsubscribeUrlsFor: async () => null,
    marketingBlockReason: async (_supabase, email) => (block ? block(email) : null),
    sendMarketingEmail: async (args) => {
      sent.push(args)
      return send ? send(args.to) : { ok: true, id: "id" }
    },
  }
  new Function(...Object.keys(globals), js)(...Object.values(globals))
  const res = await handler(
    new Request("https://example.test", {
      method: "POST",
      headers: { "x-cron-secret": "test" },
      body: JSON.stringify({ campaign: "c", audience: "holiday_sale", ...body }),
    })
  )
  return { status: res.status, body: await res.json(), sent, logged, calls }
}

test("a test email goes to that one address and never to the audience", async () => {
  const run = await campaign({ testEmail: "me@example.test" })
  assert.equal(run.status, 200)
  assert.deepEqual(run.sent.map((mail) => mail.to), ["me@example.test"])
  assert.match(run.sent[0].mail.subject, /^\[Test\] /)
  assert.deepEqual(run.calls, [])
  assert.deepEqual(run.logged, [])

  for (const testEmail of ["", "me", "me@example.test, b@example.test", 5, null]) {
    const bad = await campaign({ testEmail })
    assert.equal(bad.status, 400)
    assert.equal(bad.sent.length, 0)
  }
})

test("one failed check skips that person for now, not the rest of the batch", async () => {
  for (const workers of [1, 3]) {
    const run = await campaign(
      { workers },
      {
        block: (email) => {
          if (email.startsWith("b")) throw new Error("suppression_check_failed")
          return null
        },
      }
    )
    assert.equal(run.status, 200)
    const mailed = ["a@example.test", "c@example.test"]
    assert.deepEqual(run.sent.map((mail) => mail.to).sort(), mailed)
    assert.deepEqual(run.logged.map((row) => row.email).sort(), mailed)
    assert.equal(run.body.failed, 1)
    assert.equal(run.body.remaining, 1)
  }
})

test("someone whose email got no answer is asked for again, a refused one is not", async () => {
  const run = await campaign(
    {},
    {
      send: (to) =>
        to.startsWith("b")
          ? { ok: false, rateLimited: false, unanswered: true }
          : to.startsWith("c")
            ? { ok: false, rateLimited: false }
            : { ok: true, id: "id" },
    }
  )
  assert.deepEqual(
    run.logged.map((row) => [row.email, row.status, row.skip_reason ?? null]),
    [
      ["a@example.test", "sent", null],
      ["c@example.test", "skipped", "send_failed"],
    ]
  )
  assert.equal(run.body.failed, 2)
})
