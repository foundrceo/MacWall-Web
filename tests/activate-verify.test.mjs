import assert from "node:assert/strict"
import test from "node:test"
import {
  elements,
  inert,
  loadClientModule,
  mount,
  settle,
} from "./client-harness.mjs"

const PROCESSING = () =>
  Response.json({ ok: true, paid: false, processing: true })
const PAID = () =>
  Response.json({
    ok: true,
    paid: true,
    licenseKey: "MW-TEST",
    amountMajor: 12.99,
  })
const DOWN = () => Response.json({ error: "verify_failed" }, { status: 502 })
const OFFLINE = () => {
  throw new TypeError("network")
}

/** /activate?session_id=… with one answer per check; the last one repeats. */
async function activate(t, answers) {
  t.mock.timers.enable({ apis: ["setTimeout"] })
  let calls = 0
  const StatusPage = () => null
  const params = new URLSearchParams("session_id=cs_test_1")
  const { ActivateRedirect } = loadClientModule(
    "app/(product)/activate/_components/activate.client.tsx",
    {
      modules: {
        "next/link": { __esModule: true, default: "next-link" },
        "next/navigation": { useSearchParams: () => params },
        "@/components/analytics/purchase-conversion-tracker": inert,
        "@/components/analytics/tracked-marketing-buttons": inert,
        "@/components/commerce/status-page": { StatusPage },
        "@/components/commerce/status-marks": inert,
        "@/components/product/action": inert,
        "@/components/product/on-platform": inert,
        "@/components/product/send-to-mac.client": inert,
        "@/lib/macwall-site": {
          ...inert,
          macwall: {},
          macwallLicenseActivationDeepLink: () => "macwall://",
        },
        "@/lib/utils": inert,
        "@/lib/visitor-platform": { canOpenMacApp: () => false },
      },
      globals: {
        window: { location: {} },
        fetch: async () => answers[Math.min(calls++, answers.length - 1)](),
      },
    }
  )
  const view = mount(ActivateRedirect)
  await settle()
  return {
    view,
    calls: () => calls,
    text: () =>
      JSON.stringify(
        elements(view.tree).map((el) => [el.props.title, el.props.children])
      ),
    async wait(ms) {
      t.mock.timers.tick(ms)
      await settle()
    },
  }
}

test("a failed check in the middle of a settling payment is asked again", async (t) => {
  for (const failure of [
    DOWN,
    OFFLINE,
    () => new Response("", { status: 429 }),
  ]) {
    const f = await activate(t, [PROCESSING, failure, PAID])
    assert.match(f.text(), /Payment processing/)
    await f.wait(10_000)
    assert.equal(f.calls(), 2)
    assert.match(f.text(), /Payment processing/, "still settling, not an error")
    await f.wait(2_000)
    assert.equal(f.calls(), 3)
    assert.match(f.text(), /MW-TEST/)
    f.view.unmount()
    t.mock.timers.reset()
  }
})

test("a check that keeps failing ends in the message, not in a loop", async (t) => {
  const f = await activate(t, [DOWN])
  for (const ms of [2_000, 4_000, 6_000, 8_000]) await f.wait(ms)
  assert.equal(f.calls(), 5)
  assert.match(f.text(), /We couldn't verify checkout automatically/)
  await f.wait(60_000)
  assert.equal(f.calls(), 5)
})

test("a refused session id is final, and leaving the page stops the checks", async (t) => {
  const refused = await activate(t, [() => Response.json({}, { status: 400 })])
  assert.match(refused.text(), /We couldn't verify checkout automatically/)
  await refused.wait(60_000)
  assert.equal(refused.calls(), 1)
  t.mock.timers.reset()

  const left = await activate(t, [DOWN])
  left.view.unmount()
  await left.wait(60_000)
  assert.equal(left.calls(), 1)
})
