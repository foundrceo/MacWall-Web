import test from "node:test"
import assert from "node:assert/strict"
import { createHmac } from "node:crypto"
import fs from "node:fs"
import ts from "typescript"
import "./alias-hooks.mjs"
import { loadFunctions } from "./source-harness.mjs"

const { rateLimitIp, createInMemoryRateLimiter, clientIpFromRequest } =
  await import("../lib/http/rate-limit.ts")

// Node can't strip these files' parameter properties, so compile them first.
function compiled(path) {
  const js = ts.transpileModule(fs.readFileSync(path, "utf8"), {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ES2022,
    },
  }).outputText
  return import(
    `data:text/javascript;base64,${Buffer.from(js).toString("base64")}`
  )
}
const { readJsonRequestBody } = await compiled("lib/http/request.ts")
const { readBoundedJson } = await compiled("lib/http/bounded-json.ts")

test("an IPv6 visitor is limited per /64, IPv4 per address", () => {
  const key = rateLimitIp("2001:db8:1:2::1")
  for (const same of [
    "2001:db8:1:2:ffff::9",
    "2001:0DB8:0001:0002:0:0:0:1",
    "2001:db8:1:2:a:b:c:d",
  ]) {
    assert.equal(rateLimitIp(same), key, same)
  }
  assert.notEqual(rateLimitIp("2001:db8:1:3::1"), key)
  assert.equal(rateLimitIp("2001:db8::1"), rateLimitIp("2001:db8:0:0:5::1"))
  for (const same of ["192.0.2.1", "::ffff:192.0.2.1", "unknown"]) {
    assert.equal(rateLimitIp(same), same)
  }

  const check = createInMemoryRateLimiter({ max: 1, windowMs: 60_000 })
  assert.equal(check("2001:db8:1:2::1").limited, false)
  assert.equal(check("2001:db8:1:2::2").limited, true)
  assert.equal(check("2001:db8:1:3::1").limited, false)
})

test("the shared quota counts an IPv6 visitor per /64 too", async () => {
  const subjects = []
  const { consumePublicQuota } = loadFunctions(
    "lib/http/public-quota.ts",
    ["consumePublicQuota", "consumePublicSubjectQuota"],
    {
      process: { env: { SUPABASE_SERVICE_ROLE_KEY: "offline-only" } },
      createHmac,
      clientIpFromRequest,
      rateLimitIp,
      getSupabaseAdmin: () => ({
        rpc: async (_name, args) => {
          subjects.push(args.p_subject_hash)
          return { data: true, error: null }
        },
      }),
    }
  )
  for (const ip of ["2001:db8:1:2::1", "2001:db8:1:2::2", "2001:db8:1:3::1"]) {
    const headers = { "cf-connecting-ip": ip }
    await consumePublicQuota(new Request("https://example.test", { headers }), "op", 5)
  }
  assert.equal(subjects[0], subjects[1])
  assert.notEqual(subjects[0], subjects[2])
})

test("a chunked body stops being read at the limit", async () => {
  let pulled = 0
  const endless = new ReadableStream({
    pull(controller) {
      pulled += 1
      if (pulled > 50) return controller.close()
      controller.enqueue(new Uint8Array(100))
    },
  })
  const chunked = new Request("https://example.test", {
    method: "POST",
    body: endless,
    duplex: "half",
  })
  await assert.rejects(readJsonRequestBody(chunked, { maxBytes: 250 }), {
    status: 413,
  })
  assert.ok(pulled < 10, `read ${pulled} chunks`)

  const post = (body) => new Request("https://example.test", { method: "POST", body })
  assert.deepEqual(await readJsonRequestBody(post('{"a":"é"}'), { maxBytes: 100 }), { a: "é" })
  assert.deepEqual(await readJsonRequestBody(post(""), { maxBytes: 100 }), {})
  assert.deepEqual(await readJsonRequestBody(post(undefined), { maxBytes: 100 }), {})
  await assert.rejects(readJsonRequestBody(post("{"), { maxBytes: 100 }), { status: 400 })
})

function adminLogin(quota) {
  const { POST } = loadFunctions("app/api/admin/login/route.ts", ["POST"], {
    NextResponse: {
      json: (body, init) =>
        Object.assign(Response.json(body, init), { cookies: { set() {} } }),
    },
    checkRateLimit: () => ({ limited: false }),
    clientIpFromRequest,
    consumePublicQuota: quota,
    readBoundedJson,
    verifyAdminPassword: (password) => password === "synthetic",
    ADMIN_SESSION_COOKIE: "session",
    createAdminSessionToken: async () => "token",
    adminSessionCookieOptions: () => ({}),
  })
  return async (password) =>
    (
      await POST(
        new Request("https://example.test", {
          method: "POST",
          body: JSON.stringify({ password }),
        })
      )
    ).status
}

test("admin sign-in uses the shared quota, and an outage doesn't lock the owner out", async () => {
  const calls = []
  const open = adminLogin(async (_request, ...args) => {
    calls.push(args)
    return true
  })
  assert.equal(await open("synthetic"), 200)
  assert.equal(await open("wrong"), 401)
  assert.deepEqual(calls[0], ["admin_login_ip", 20, 3600])
  assert.equal(await open("x".repeat(5000)), 503)

  assert.equal(await adminLogin(async () => false)("synthetic"), 429)
  const outage = adminLogin(async () => {
    throw new Error("quota_unavailable")
  })
  assert.equal(await outage("synthetic"), 200)
})
