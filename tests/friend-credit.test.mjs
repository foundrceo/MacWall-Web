import test from "node:test"
import assert from "node:assert/strict"

import { loadFunctions } from "./source-harness.mjs"

const { isFriendCreditCode } = loadFunctions(
  "lib/referral/friend-credit.ts",
  ["isFriendCreditCode"]
)

test("friend codes are the MWF prefix plus 8 unambiguous letters", () => {
  assert.equal(isFriendCreditCode("mwf4k8q2hp2"), true)
  assert.equal(isFriendCreditCode("MWF4K8Q2HP2"), true)
  assert.equal(isFriendCreditCode("MAC10"), false)
  assert.equal(isFriendCreditCode("MWF4K8Q2N"), false)
  assert.equal(isFriendCreditCode("MWF4K8Q2NPXX"), false)
  assert.equal(isFriendCreditCode("MWFOOOOOOO"), false)
})

test("the friend coupon is retired: no new codes, nothing on the site", async () => {
  const { readFileSync } = await import("node:fs")
  const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8")
  const webhook = read("supabase/functions/stripe-license-email/index.ts")
  assert.ok(!webhook.includes("issueFriendCredit"), "the webhook mints no coupon")
  for (const page of [
    "app/(product)/pricing/_components/plans.client.tsx",
    "app/(product)/pricing/_components/compare-table.tsx",
  ]) {
    assert.ok(!read(page).includes("friendCredit"), `${page} offers no coupon`)
  }
})
