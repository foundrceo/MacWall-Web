import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {loadFunctions} from './source-harness.mjs'

const FILE = 'lib/analytics/purchase-dedupe.ts'
function storage(initial = null) {
  let value = initial
  return {getItem: () => value, setItem: (_k, v) => { value = v }, get value() { return value }}
}
function load(localStorage) {
  return loadFunctions(FILE, ['isRecentPurchase', 'parseTrackedCheckouts', 'addTrackedCheckout', 'claimPurchaseTracking'], {
    PURCHASE_TRACK_MAX_AGE_SEC: 48 * 60 * 60,
    STORAGE_KEY: 'macwall_tracked_checkouts',
    MAX_REMEMBERED: 50,
    window: {localStorage},
  })
}

test('a sale counts only within 48 hours of payment', () => {
  const {isRecentPurchase} = load(storage())
  const now = Date.parse('2026-12-03T06:00:00Z')
  assert.equal(isRecentPurchase(now / 1000 - 60, now), true)
  assert.equal(isRecentPurchase(now / 1000 - 47 * 3600, now), true)
  assert.equal(isRecentPurchase(now / 1000 - 49 * 3600, now), false, 'a buyer reopening last week\'s activation link')
  assert.equal(isRecentPurchase(Date.parse('2026-11-11T00:00:00Z') / 1000, now), false)
  assert.equal(isRecentPurchase(null, now), true, 'unknown age still counts')
  assert.equal(isRecentPurchase(undefined, now), true)
})

test('each checkout is tracked once per browser', () => {
  const store = storage()
  const {claimPurchaseTracking} = load(store)
  assert.equal(claimPurchaseTracking('cs_live_a'), true)
  assert.equal(claimPurchaseTracking('cs_live_a'), false, 'reopened tab or history')
  assert.equal(claimPurchaseTracking('cs_live_b'), true, 'a second purchase still counts')
  assert.deepEqual(JSON.parse(store.value), ['cs_live_a', 'cs_live_b'])
})

test('bad or blocked storage never stops a real purchase', () => {
  assert.equal(load(storage('not json')).claimPurchaseTracking('cs_live_a'), true)
  assert.equal(load(storage('{"a":1}')).claimPurchaseTracking('cs_live_a'), true)
  const blocked = {getItem() { throw new Error('SecurityError') }, setItem() { throw new Error('SecurityError') }}
  assert.equal(load(blocked).claimPurchaseTracking('cs_live_a'), true)
})

test('the remembered list keeps the newest 50', () => {
  const {addTrackedCheckout} = load(storage())
  let list = []
  for (let i = 0; i < 60; i++) list = addTrackedCheckout(list, `cs_${i}`)
  assert.equal(list.length, 50)
  assert.equal(list[0], 'cs_10')
  assert.equal(list.at(-1), 'cs_59')
})

test('the tracker records the checkout before any purchase event, except while consent is unanswered', () => {
  const src = fs.readFileSync('components/analytics/purchase-conversion-tracker.tsx', 'utf8')
  const guard = src.indexOf('adPixelState() !== "ask" && !claimPurchaseTracking(sessionId)')
  assert.ok(guard > 0)
  for (const call of ['trackSiteEventClient(', 'trackTikTokPurchase(', 'trackMetaPurchase(', 'fireGa4Purchase(value', 'fireGoogleAdsConversion(value']) {
    assert.ok(src.lastIndexOf(call) > guard, `${call} runs after the guard`)
  }
  assert.equal(src.match(/transaction_id: transactionId/g)?.length, 2, 'GA4 and Google Ads drop repeats by checkout id')
})

test('verify-session decides recency from the payment time on the server clock', () => {
  const route = fs.readFileSync('app/api/checkout/verify-session/route.ts', 'utf8')
  assert.match(route, /expand: \["payment_intent\.latest_charge\.balance_transaction"\]/)
  assert.match(route, /recentPurchase: isRecentPurchase\(paidAtSec\(session\), Date\.now\(\)\)/)
  const {paidAtSec} = loadFunctions('app/api/checkout/verify-session/route.ts', ['paidAtSec'])
  assert.equal(paidAtSec({created: 100, payment_intent: null}), 100, '$0 order')
  assert.equal(paidAtSec({created: 100, payment_intent: 'pi_1'}), 100, 'not expanded')
  assert.equal(paidAtSec({created: 100, payment_intent: {latest_charge: {created: 150, balance_transaction: null}}}), 150, 'bank debit still pending')
  assert.equal(paidAtSec({created: 100, payment_intent: {latest_charge: {created: 150, balance_transaction: {created: 400000}}}}), 400000, 'settled days later')
  const page = fs.readFileSync('components/macwall-marketing/marketing-activate-redirect.tsx', 'utf8')
  assert.match(page, /verify\.recentPurchase/)
  assert.match(page, /recentPurchase: data\.recentPurchase !== false/)
})
