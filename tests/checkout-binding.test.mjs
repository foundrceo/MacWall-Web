import test from "node:test"
import assert from "node:assert/strict"
import crypto from "node:crypto"
import fs from "node:fs"
import { loadFunctions } from "./source-harness.mjs"

const {
  normalizeCheckoutBinding,
  newCheckoutBinding,
  checkoutBindingHash,
  checkoutBindingMatches,
} = loadFunctions(
  "lib/checkout/checkout-binding.ts",
  [
    "normalizeCheckoutBinding",
    "newCheckoutBinding",
    "checkoutBindingHash",
    "checkoutBindingMatches",
  ],
  {
    createHash: crypto.createHash,
    randomBytes: crypto.randomBytes,
    timingSafeEqual: crypto.timingSafeEqual,
  }
)

test("the license key goes only to the browser that started checkout", () => {
  const binding = newCheckoutBinding()
  assert.equal(normalizeCheckoutBinding(binding), binding)
  const stored = checkoutBindingHash(binding)
  assert.match(stored, /^[0-9a-f]{40}$/)
  assert.notEqual(stored, binding)
  assert.equal(checkoutBindingMatches(stored, binding), true)
  // Someone else with the session id: other cookie, no cookie, junk.
  assert.equal(checkoutBindingMatches(stored, newCheckoutBinding()), false)
  assert.equal(checkoutBindingMatches(stored, undefined), false)
  assert.equal(checkoutBindingMatches(stored, "short"), false)
  // Sessions made before the binding existed never return the key.
  assert.equal(checkoutBindingMatches(undefined, binding), false)
  assert.equal(checkoutBindingMatches("", binding), false)
})

test("verify-session gates the key on the binding and reports settling payments", () => {
  const route = fs.readFileSync(
    "app/api/checkout/verify-session/route.ts",
    "utf8"
  )
  assert.match(
    route,
    /const licenseKey = sameBrowser\s*\?\s*session\.metadata\?\.license_key/
  )
  assert.match(route, /checkoutBindingMatches\(\s*session\.metadata\?\.checkout_binding/)
  assert.match(
    route,
    /session\.status === "complete" && session\.payment_status === "unpaid"/
  )
  assert.match(route, /processing: true/)
  const create = fs.readFileSync(
    "lib/stripe/create-macwall-checkout-session.ts",
    "utf8"
  )
  assert.match(create, /checkout_binding: input\.browserBindingHash/)
  const page = fs.readFileSync(
    "components/macwall-marketing/marketing-activate-redirect.tsx",
    "utf8"
  )
  assert.match(page, /data\.processing/)
  assert.match(page, /Payment processing/)
})

function getFixture(result) {
  const started = []
  const cookiesSet = []
  const { GET } = loadFunctions(
    "app/api/checkout/create-session/route.ts",
    ["readLeadFromSearchParams", "GET"],
    {
      CHECKOUT_CONTINUE_PATH: "/checkout/continue",
      isNonHumanCheckoutRequest: () => false,
      resolveCheckoutSiteOrigin: () => "https://macwall.app",
      browserBinding: async () => ({ value: "b".repeat(32), isNew: true }),
      startCheckout: async (...args) => {
        started.push(args)
        return result
      },
      attachLeadCookies: () => {},
      attachBindingCookie: (_response, binding) => cookiesSet.push(binding),
      NextResponse: {
        redirect: (url, status = 307) => ({
          status,
          location: String(url),
        }),
      },
    }
  )
  return { GET, started, cookiesSet }
}

const EMAIL_LINK =
  "https://macwall.app/api/checkout/create-session?offer=permanent&promo=MAC30&until=1764000000&email=buyer%40example.test&visitor_id=v123&utm_source=email"

test("a GET link that needs the Turnstile check keeps everything it carried", async () => {
  const f = getFixture({
    ok: false,
    status: 428,
    error: "Please confirm you're not a robot, then try again.",
    siteKey: "site",
  })
  const res = await f.GET(new Request(EMAIL_LINK))
  assert.equal(res.status, 303)
  const location = new URL(res.location)
  assert.equal(location.pathname, "/checkout/continue")
  for (const [key, value] of [
    ["offer", "permanent"],
    ["promo", "MAC30"],
    ["until", "1764000000"],
    ["email", "buyer@example.test"],
    ["visitor_id", "v123"],
    ["utm_source", "email"],
  ]) {
    assert.equal(location.searchParams.get(key), value)
  }
  assert.equal(location.searchParams.has("checkout_error"), false)
  // The binding goes to startCheckout so the session can carry its hash.
  assert.equal(f.started[0][8], "b".repeat(32))
})

test("other GET failures still go to pricing, success sets the binding cookie", async () => {
  const failed = getFixture({ ok: false, status: 429, error: "Too many" })
  const res = await failed.GET(new Request(EMAIL_LINK))
  assert.equal(new URL(res.location).pathname, "/pricing")
  const ok = getFixture({
    ok: true,
    url: "https://checkout.stripe.com/c/pay/cs_test",
    customerEmail: null,
  })
  const done = await ok.GET(new Request(EMAIL_LINK))
  assert.equal(done.location, "https://checkout.stripe.com/c/pay/cs_test")
  assert.equal(ok.cookiesSet.length, 1)
})

test("the continue page posts the link's own query and solves the check", () => {
  const page = fs.readFileSync(
    "components/macwall-marketing/marketing-checkout-continue.tsx",
    "utf8"
  )
  assert.match(page, /\/api\/checkout\/create-session\$\{query \? `\?\$\{query\}` : ""\}/)
  assert.match(page, /response\.status === 428/)
  assert.match(page, /solveTurnstile\(siteKey\)/)
  assert.match(page, /turnstile_token: token/)
})
