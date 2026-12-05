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
