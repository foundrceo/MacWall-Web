import assert from "node:assert/strict"
import test from "node:test"
import { loadClientModule } from "./client-harness.mjs"

// Nothing here may reach the network: the IndexNow sender is replaced.
globalThis.fetch = async (url) => {
  throw new Error(`a test tried to reach ${url}`)
}

/** One run of the real cron route with its cache and IndexNow calls recorded. */
async function run({ boundaries = [], token = "synthetic", query = "" } = {}) {
  const submitted = []
  const revalidated = []
  const { GET } = loadClientModule("app/api/cron/sale-boundary/route.ts", {
    modules: {
      "next/cache": { revalidatePath: (...args) => revalidated.push(args) },
      "next/server": { NextResponse: Response },
      "@/lib/faq/answers": { faqPricePaths: () => ["/faq/is-macwall-free"] },
      "@/lib/http/secrets": { secretsEqual: (a, b) => a === b },
      "@/lib/pricing/sale-aware-price": {
        SALE_BOUNDARY_LOOKBACK_MS: 360_000,
        saleBoundariesBetween: () => boundaries,
      },
      "@/lib/seo/compare-pages": {
        comparisonPages: [{ pathname: "/alternatives/one" }],
      },
      "@/lib/seo/indexnow": {
        submitToIndexNow: async (paths) => {
          submitted.push([...paths])
          return { status: "skipped", reason: "not_configured", urls: 0 }
        },
      },
    },
    globals: {
      process: { env: { CRON_SECRET: "synthetic" } },
      console: { log() {}, error() {} },
    },
  })
  const response = await GET(
    new Request(`https://macwall.app/api/cron/sale-boundary${query}`, {
      headers: { authorization: `Bearer ${token}` },
    })
  )
  return { status: response.status, submitted, revalidated }
}

const ENDED = {
  saleId: "test-sale",
  kind: "end",
  at: "2027-01-01T08:00:00.000Z",
  regions: ["default"],
}

test("a price change sends /compare to IndexNow, once, with the other priced pages", async () => {
  const { status, submitted, revalidated } = await run({ boundaries: [ENDED] })
  assert.equal(status, 200)
  assert.deepEqual(submitted, [
    [
      "/",
      "/pricing",
      "/download",
      "/ai-info",
      "/about",
      "/compare",
      "/alternatives/one",
      "/llms.txt",
      "/llms-full.txt",
      "/faq/is-macwall-free",
    ],
  ])
  assert.deepEqual(revalidated[0], ["/", "layout"])
  assert.equal(revalidated.filter(([path]) => path === "/compare").length, 1)
})

test("nothing is sent without a price change or the right secret", async () => {
  const quiet = await run()
  assert.equal(quiet.status, 200)
  assert.deepEqual([quiet.submitted, quiet.revalidated], [[], []])
  const refused = await run({ boundaries: [ENDED], token: "wrong" })
  assert.equal(refused.status, 401)
  assert.deepEqual([refused.submitted, refused.revalidated], [[], []])
})
