import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {loadFunctions} from './source-harness.mjs'

const DIR = 'supabase/functions/macwall-license-verify'
const FILE = `${DIR}/index.ts`
const QUERY_FILE = `${DIR}/send_key_query.ts`
const sha = value => createHash('sha256').update(value).digest('hex')
const KEY = 'MW-ABCD-EFGH-JKLM'
const license = (extra = {}) => ({id: 'lic-1', license_key: KEY, status: 'active', plan_slug: 'pro', max_devices: 3, customer_email: 'buyer@example.test', ...extra})

/** In-memory stand-in for the supabase-js query builder: filters, delete, count. */
function fakeSupabase(tables, {fail = new Set()} = {}) {
  const calls = []
  const from = table => {
    const q = {table, filters: [], op: 'select', head: false}
    const builder = {
      select(_cols, options) { if (q.op !== 'delete') q.op = 'select'; q.head = Boolean(options?.head); return builder },
      delete() { q.op = 'delete'; return builder },
      update(values) { q.op = 'update'; q.values = values; return builder },
      eq(col, value) { q.filters.push(row => row[col] === value); return builder },
      is(col, value) { q.filters.push(row => (row[col] ?? null) === value); return builder },
      in(col, values) { q.filters.push(row => values.includes(row[col])); return builder },
      gte(col, value) { q.filters.push(row => row[col] >= value); return builder },
      ilike(col, pattern) {
        // Postgres ILIKE: % and _ are wildcards, backslash escapes them. PostgREST
        // (what supabase-js .ilike() calls) also reads an unescaped * as %.
        let re = ''
        for (let i = 0; i < pattern.length; i++) {
          const c = pattern[i]
          if (c === '\\' && i + 1 < pattern.length) re += pattern[++i].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
          else if (c === '%' || c === '*') re += '.*'
          else if (c === '_') re += '.'
          else re += c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        }
        const matcher = new RegExp(`^${re}$`, 'i')
        q.filters.push(row => matcher.test(String(row[col] ?? '')))
        return builder
      },
      order() { return builder },
      limit(n) { q.limit = n; return builder },
      maybeSingle() { q.single = true; return builder },
      then(resolve, reject) {
        try {
          calls.push({table, op: q.op})
          if (fail.has(`${table}.${q.op}`)) return resolve({data: null, error: {message: 'offline'}})
          const rows = tables[table] ?? []
          const hit = rows.filter(row => q.filters.every(f => f(row)))
          if (q.op === 'delete') tables[table] = rows.filter(row => !hit.includes(row))
          if (q.op === 'update') for (const row of hit) Object.assign(row, q.values)
          const data = q.single ? (hit[0] ?? null) : hit.slice(0, q.limit ?? hit.length)
          resolve({data: q.head ? null : data, error: null, count: hit.length})
        } catch (error) { reject(error) }
      },
    }
    return builder
  }
  return {from, calls, tables}
}

const CORS_HEADERS = {}
const seatRules = loadFunctions(`${DIR}/seat_rules.ts`, ['deviceLimitMessage', 'claimAllowed', 'bindCheckoutClaim', 'hasDeviceSlot'], {console: {error() {}, log() {}}})
const fns = loadFunctions(FILE, ['json', 'sha256Hex', 'defaultMaxDevices', 'resolveMaxDevices', 'licenseDeviceCount', 'quotaSubjectHash', 'consumeQuota', 'recordFirstDeviceActivation', 'unlinkDevice', 'deviceStatus'], {
  ...seatRules,
  CORS_HEADERS,
  UNLINKS_PER_KEY_PER_DAY: 3,
  Deno: {env: {get: () => undefined}},
  console: {error() {}, log() {}},
})

/** consume_macwall_public_quota: counts per (operation, subject) like the SQL function. */
function withQuota(supabase, {down = false} = {}) {
  const used = new Map()
  supabase.quotaCalls = []
  supabase.rpc = async (name, params) => {
    supabase.quotaCalls.push({name, ...params})
    if (down) return {data: null, error: {message: 'down'}}
    const id = `${params.p_operation}/${params.p_subject_hash}`
    used.set(id, (used.get(id) ?? 0) + 1)
    return {data: used.get(id) <= params.p_limit, error: null}
  }
  return supabase
}
const unlink = (supabase, hwid, lic = license(), key = KEY) =>
  fns.unlinkDevice({supabase, serviceKey: 'service-offline', licenseKey: key, hwid, license: lic})

const devices = (...hwids) => hwids.map(h => ({license_key_hash: sha(KEY), hwid_hash: sha(h)}))

test('unlink_device frees only this Mac\'s slot and reports what is left', async () => {
  const supabase = withQuota(fakeSupabase({macwall_license_devices: [...devices('mac-a', 'mac-b', 'mac-c'), {license_key_hash: sha('MW-OTHR-KEYS-HERE'), hwid_hash: sha('mac-a')}]}))
  const res = await unlink(supabase, 'mac-b')
  assert.equal(res.status, 200)
  assert.deepEqual(await res.json(), {ok: true, removed: true, devices_in_use: 2, max_devices: 3})
  assert.equal(supabase.tables.macwall_license_devices.length, 3, 'another key on the same Mac stays')
  assert.ok(!supabase.tables.macwall_license_devices.some(r => r.hwid_hash === sha('mac-b') && r.license_key_hash === sha(KEY)))
})

test('unlink_device keeps when the key was first on a Mac, so the admin never calls it unused', async () => {
  const lic = license({id: 'lic-1', first_device_activated_at: null})
  const supabase = withQuota(fakeSupabase({
    macwall_licenses: [lic],
    macwall_license_devices: [{license_key_hash: sha(KEY), hwid_hash: sha('mac-a'), activated_at: '2026-11-02T10:00:00Z'}],
  }))
  assert.equal((await unlink(supabase, 'mac-a', lic)).status, 200)
  assert.equal(supabase.tables.macwall_license_devices.length, 0)
  assert.equal(lic.first_device_activated_at, '2026-11-02T10:00:00Z', 'the slot\'s own activation time')
  // A later unlink never moves it.
  supabase.tables.macwall_license_devices.push({license_key_hash: sha(KEY), hwid_hash: sha('mac-b'), activated_at: '2026-11-20T10:00:00Z'})
  await unlink(supabase, 'mac-b', lic)
  assert.equal(lic.first_device_activated_at, '2026-11-02T10:00:00Z')
  // Before the column exists the unlink still succeeds.
  const old = withQuota(fakeSupabase({macwall_license_devices: devices('mac-a')}, {fail: new Set(['macwall_licenses.update'])}))
  assert.equal((await unlink(old, 'mac-a')).status, 200)
})

test('unlink_device on a Mac that holds no slot is still ok (nothing removed)', async () => {
  const supabase = withQuota(fakeSupabase({macwall_license_devices: devices('mac-a')}))
  const res = await unlink(supabase, 'mac-z', license({plan_slug: 'pro_plus', max_devices: 5}))
  assert.deepEqual(await res.json(), {ok: true, removed: false, devices_in_use: 1, max_devices: 5})
  assert.equal(supabase.quotaCalls.length, 0, 'a Mac that is not on the key can\'t use up its daily unlinks')
})

test('unlink_device that cannot reach the table is a 503, never ok', async () => {
  const supabase = withQuota(fakeSupabase({macwall_license_devices: devices('mac-a')}, {fail: new Set(['macwall_license_devices.delete'])}))
  const res = await unlink(supabase, 'mac-a')
  assert.equal(res.status, 503)
  assert.equal((await res.json()).ok, false)
})

test('unlink_device is limited per key, so one key can\'t rotate through any number of Macs', async () => {
  const supabase = withQuota(fakeSupabase({macwall_license_devices: devices('mac-1', 'mac-2', 'mac-3', 'mac-4')}))
  for (const mac of ['mac-1', 'mac-2', 'mac-3']) assert.equal((await unlink(supabase, mac)).status, 200, mac)
  const fourth = await unlink(supabase, 'mac-4')
  assert.equal(fourth.status, 429)
  assert.deepEqual({ok: (await fourth.json()).ok}, {ok: false})
  assert.equal(supabase.tables.macwall_license_devices.length, 1, 'the 4th unlink frees nothing')
  assert.ok(supabase.quotaCalls.every(c => c.p_operation === 'unlink_device_key' && c.p_window_seconds === 86400))
  assert.ok(supabase.quotaCalls.every(c => /^[0-9a-f]{64}$/.test(c.p_subject_hash) && !JSON.stringify(c).includes(KEY)), 'the quota never holds the key')
  // Another key is not affected.
  const other = 'MW-OTHR-KEYS-HERE'
  supabase.tables.macwall_license_devices.push({license_key_hash: sha(other), hwid_hash: sha('mac-x')})
  assert.equal((await unlink(supabase, 'mac-x', license({license_key: other}), other)).status, 200)

  const down = withQuota(fakeSupabase({macwall_license_devices: devices('mac-a')}), {down: true})
  assert.equal((await unlink(down, 'mac-a')).status, 503, 'no quota, no unlink (the app retries later)')
  assert.equal(down.tables.macwall_license_devices.length, 1)
})

test('device_status counts Macs for Settings without linking this one', async () => {
  const supabase = fakeSupabase({macwall_license_devices: devices('mac-a', 'mac-b')})
  const linked = await (await fns.deviceStatus({supabase, licenseKey: KEY, hwid: 'mac-b', license: license()})).json()
  assert.deepEqual(linked, {ok: true, status: 'active', devices_in_use: 2, max_devices: 3, this_mac_linked: true})
  const other = await (await fns.deviceStatus({supabase, licenseKey: KEY, hwid: 'mac-q', license: license()})).json()
  assert.equal(other.this_mac_linked, false)
  assert.equal(supabase.tables.macwall_license_devices.length, 2)
  assert.ok(supabase.calls.every(c => c.op === 'select'), 'status never writes')
})

test('the handler routes unlink_device and device_status after the key lookup', async () => {
  const fs = await import('node:fs')
  const source = fs.readFileSync(FILE, 'utf8')
  const serve = source.slice(source.indexOf('Deno.serve('))
  const lookup = serve.indexOf('.eq("license_key", licenseKey)')
  for (const action of ['unlink_device', 'device_status']) {
    const at = serve.indexOf(`body.action === "${action}"`)
    assert.ok(at > lookup, `${action} needs the license row (an unknown key is a 404 first)`)
    assert.ok(at < serve.indexOf('return verifyLicense('), `${action} must not activate`)
  }
})

test('only the first Mac to claim a purchase can claim it', () => {
  assert.equal(seatRules.claimAllowed({}, sha('mac-a')), true)
  assert.equal(seatRules.claimAllowed({checkout_claimed_hwid_hash: sha('mac-a')}, sha('mac-a')), true)
  assert.equal(seatRules.claimAllowed({checkout_claimed_hwid_hash: sha('mac-a')}, sha('mac-b')), false)
  assert.equal(seatRules.claimAllowed({first_device_activated_at: '2026-11-02T10:00:00Z'}, sha('mac-b')), false, 'typed in by hand and unlinked')
})

test('claim_checkout polling with nothing paid yet is a 200 pending, not a 404', async () => {
  const {claimCheckout} = loadFunctions(FILE, ['json', 'sha256Hex', 'claimCheckout'], {
    ...seatRules,
    CORS_HEADERS,
    CLAIM_WINDOW_MS: 48 * 60 * 60 * 1000,
    console: {error() {}, log() {}},
    verifyLicense: async () => { throw new Error('nothing to verify') },
  })
  const supabase = fakeSupabase({macwall_licenses: [], macwall_license_devices: []})
  const res = await claimCheckout({supabase, visitorId: 'v'.repeat(36), hwid: 'mac-a', nonce: null})
  assert.equal(res.status, 200)
  assert.deepEqual(await res.json(), {ok: false, pending: true, error: 'no_claimable_purchase'})

  const down = fakeSupabase({}, {fail: new Set(['macwall_licenses.select'])})
  assert.equal((await claimCheckout({supabase: down, visitorId: 'v'.repeat(36), hwid: 'mac-a', nonce: null})).status, 503, 'a real failure is still an error')
})

// --- send_key -----------------------------------------------------------------

const source = readFileSync(QUERY_FILE, 'utf8') + readFileSync(FILE, 'utf8')
const constant = name => {
  const match = new RegExp(`const ${name} =\\s*([^\\n]+(?:\\n\\s+"[^\\n]+)?)`).exec(source)
  return Function(`return (${match[1].trim()})`)()
}
const consts = Object.fromEntries(['SEND_KEY_MESSAGE', 'SEND_KEY_PER_SUBJECT_PER_DAY', 'SEND_KEY_PER_IP_PER_HOUR', 'SEND_KEY_MAX_LICENSES', 'RECEIPT_SCAN_DAYS', 'RECEIPT_SCAN_PAGES', 'LICENSE_COLUMNS', 'SEND_KEY_EMAIL'].map(n => [n, constant(n)]))

function sendKeyHarness({licenses = [], quota = () => true, quotaDown = false, stripe = {}, authStatus = 401, secretKeys} = {}) {
  const sent = []
  const quotaCalls = []
  const stripeCalls = []
  const authProbes = []
  const supabase = fakeSupabase({macwall_licenses: licenses})
  supabase.rpc = async (name, params) => {
    quotaCalls.push({name, ...params})
    if (quotaDown) return {data: null, error: {message: 'down'}}
    return {data: quota(params), error: null}
  }
  const fetch = async (url, options = {}) => {
    if (String(url).startsWith('https://api.stripe.com/')) {
      stripeCalls.push(String(url))
      const path = String(url).slice('https://api.stripe.com/v1/'.length)
      const body = typeof stripe === 'function' ? stripe(path) : stripe[path]
      return body ? Response.json(body) : new Response('{}', {status: 404})
    }
    if (String(url).startsWith('https://project.test/auth/v1/admin/users')) {
      authProbes.push(options.headers.apikey)
      return new Response(null, {status: authStatus})
    }
    sent.push({url: String(url), headers: options.headers, body: JSON.parse(options.body)})
    return Response.json({ok: true, sent: true})
  }
  const pending = []
  const env = {STRIPE_SECRET_KEY: 'sk_test_offline', SUPABASE_SECRET_KEYS: secretKeys}
  const queryFns = loadFunctions(QUERY_FILE, ['normalizeLicenseKey', 'parseSendKeyQuery', 'escapeLikePattern', 'exactEmailMatches'], {SEND_KEY_EMAIL: consts.SEND_KEY_EMAIL})
  const fns = loadFunctions(FILE, ['json', 'sha256Hex', 'clientIp', 'quotaSubjectHash', 'consumeQuota', 'safeEqual', 'runtimeServerKeys', 'looksLikeLegacyServiceRole', 'authVerifiesServiceRole', 'isTrustedCaller', 'sendKeyIpSubject', 'stripeGet', 'paymentIntentForReceipt', 'findLicensesForSendKey', 'resendLicenseEmail', 'deliverKeysForQuery', 'runAfterResponse', 'sendKey'], {
    ...consts,
    ...queryFns,
    CORS_HEADERS,
    legacyVerdicts: new Map(),
    Deno: {env: {get: name => env[name]}},
    console: {error() {}, log() {}},
    fetch,
    AbortSignal,
    globalThis: {EdgeRuntime: {waitUntil: promise => { pending.push(promise) }}},
  })
  const call = async (query, {key, headers = {}} = {}) => {
    const req = new Request('https://example.test/functions/v1/macwall-license-verify', {method: 'POST', headers: {'x-forwarded-for': '198.51.100.7, 10.0.0.1', ...headers}})
    const res = await fns.sendKey({supabase, req, supabaseUrl: 'https://project.test', serviceKey: 'service-offline', query: queryFns.parseSendKeyQuery(query, key)})
    await Promise.all(pending.splice(0))
    return {status: res.status, body: await res.json()}
  }
  return {fns: {...fns, ...queryFns}, call, sent, quotaCalls, stripeCalls, authProbes}
}

test('send_key reads emails, receipt numbers, payment ids and keys; nothing else', () => {
  const {fns} = sendKeyHarness()
  assert.deepEqual(fns.parseSendKeyQuery(' Buyer@Example.TEST ', undefined), {kind: 'email', value: 'buyer@example.test'})
  assert.deepEqual(fns.parseSendKeyQuery('#2034-5521', undefined), {kind: 'receipt', value: '2034-5521'})
  assert.deepEqual(fns.parseSendKeyQuery('Receipt 2034 - 5521', undefined), {kind: 'receipt', value: '2034-5521'})
  assert.deepEqual(fns.parseSendKeyQuery('pi_3PqRstUvWxYz1234', undefined), {kind: 'payment_intent', value: 'pi_3PqRstUvWxYz1234'})
  assert.deepEqual(fns.parseSendKeyQuery('ch_3PqRstUvWxYz1234', undefined), {kind: 'charge', value: 'ch_3PqRstUvWxYz1234'})
  assert.deepEqual(fns.parseSendKeyQuery('cs_live_a1B2c3D4e5F6', undefined), {kind: 'checkout_session', value: 'cs_live_a1B2c3D4e5F6'})
  assert.deepEqual(fns.parseSendKeyQuery(undefined, ' mw-abcd-efgh-jklm '), {kind: 'license_key', value: KEY})
  for (const junk of ['', 'hello', 'buyer@', '12345678', 'x'.repeat(300), 42, null]) {
    assert.equal(fns.parseSendKeyQuery(junk, undefined), null, `rejects ${String(junk).slice(0, 20)}`)
  }
})

test('send_key answers the same whether or not the address bought, and mails only the license\'s own address', async () => {
  const licenses = [license({id: '11111111-1111-1111-1111-111111111111', customer_email: 'Buyer@Example.test'}), license({id: '22222222-2222-2222-2222-222222222222', license_key: 'MW-REFU-NDED-KEYS', status: 'revoked', customer_email: 'buyer@example.test'})]
  const hit = sendKeyHarness({licenses})
  const found = await hit.call('buyer@example.test')
  const miss = sendKeyHarness({licenses})
  const notFound = await miss.call('nobody@example.test')
  assert.deepEqual(found, notFound, 'identical answer for a buyer and a stranger')
  assert.equal(found.status, 200)
  assert.equal(found.body.ok, true)
  assert.equal(JSON.stringify(found).includes('MW-'), false, 'the answer never carries a key')
  assert.equal(miss.sent.length, 0)
  assert.equal(hit.sent.length, 1, 'a refunded license is never resent')
  assert.equal(hit.sent[0].url, 'https://project.test/functions/v1/stripe-license-email')
  assert.equal(hit.sent[0].headers['x-macwall-action'], 'resend-license-key')
  assert.deepEqual(hit.sent[0].body, {license_id: '11111111-1111-1111-1111-111111111111'}, 'only the license id is passed: the email goes to the address on file')
})

test('send_key escapes LIKE wildcards so a_b@x.test can\'t match axb@x.test', async () => {
  const {call, sent} = sendKeyHarness({licenses: [license({id: '11111111-1111-1111-1111-111111111111', customer_email: 'axb@x.test'})]})
  await call('a_b@x.test')
  assert.equal(sent.length, 0)
})

test('send_key never matches a pattern: PostgREST\'s * wildcard and friends reach no one', async () => {
  const buyers = ['alice@gmail.com', 'axe@x.com', 'bob@example.com'].map((email, i) =>
    license({id: `${i + 1}`.repeat(8) + '-1111-1111-1111-111111111111', license_key: `MW-AAAA-BBBB-CCC${i}`, customer_email: email}))
  for (const pattern of ['*@*.com', 'a*@x.com', '*@gmail.com', 'a%@x.com', '%@%.com', 'a?e@x.com', 'al[i]ce@gmail.com', '"*"@x.com']) {
    const {call, sent, quotaCalls} = sendKeyHarness({licenses: buyers})
    const res = await call(pattern)
    assert.equal(res.status, 400, `${pattern} is not an email address`)
    assert.equal(sent.length, 0, pattern)
    assert.equal(quotaCalls.length, 0, pattern)
  }
  // Even a query that got past parsing finds only an exact address.
  const {fns, sent} = sendKeyHarness({licenses: buyers})
  for (const value of ['*@*.com', 'a*@x.com', '%@gmail.com']) {
    assert.deepEqual(await fns.findLicensesForSendKey(fakeSupabase({macwall_licenses: buyers}), {kind: 'email', value}), [], value)
  }
  const exact = await fns.findLicensesForSendKey(fakeSupabase({macwall_licenses: buyers}), {kind: 'email', value: 'alice@gmail.com'})
  assert.deepEqual(exact.map(r => r.customer_email), ['alice@gmail.com'])
  assert.equal(sent.length, 0)
  // Real addresses still work: plus tags, dots, apostrophes, subdomains, capitals.
  for (const email of ["o'neil.k+mac@mail.example.co.uk", 'First_Last@Example.COM']) {
    assert.deepEqual(fns.parseSendKeyQuery(email, undefined), {kind: 'email', value: email.toLowerCase()})
  }
})

test('send_key finds a purchase by Stripe receipt number, charge or payment intent', async () => {
  const lic = license({id: '33333333-3333-3333-3333-333333333333', stripe_payment_intent_id: 'pi_found12345'})
  const pages = path => {
    if (path.startsWith('charges?') && !path.includes('starting_after')) return {data: [{id: 'ch_a', receipt_number: '1111-2222', payment_intent: 'pi_other'}], has_more: true}
    if (path.includes('starting_after=ch_a')) return {data: [{id: 'ch_b', receipt_number: '2034-5521', payment_intent: 'pi_found12345'}], has_more: false}
    if (path === 'charges/ch_found12345') return {id: 'ch_found12345', payment_intent: 'pi_found12345'}
    return null
  }
  for (const query of ['#2034-5521', 'ch_found12345', 'pi_found12345']) {
    const {call, sent} = sendKeyHarness({licenses: [lic], stripe: pages})
    assert.equal((await call(query)).body.ok, true)
    assert.deepEqual(sent.map(s => s.body.license_id), ['33333333-3333-3333-3333-333333333333'], query)
  }
  const {call, sent, stripeCalls} = sendKeyHarness({licenses: [lic], stripe: path => (path.startsWith('charges?') ? {data: [{id: 'ch_z', receipt_number: '9999-9999'}], has_more: true} : null)})
  await call('#2034-5521')
  assert.equal(sent.length, 0)
  assert.equal(stripeCalls.length, consts.RECEIPT_SCAN_PAGES, 'the receipt scan is bounded')
})

test('send_key is rate limited per IP and per address, hashing both', async () => {
  const ipLimited = sendKeyHarness({licenses: [license({id: '11111111-1111-1111-1111-111111111111'})], quota: p => p.p_operation !== 'send_key_ip'})
  const limited = await ipLimited.call('buyer@example.test')
  assert.equal(limited.status, 429)
  assert.equal(ipLimited.sent.length, 0)

  const subjectLimited = sendKeyHarness({licenses: [license({id: '11111111-1111-1111-1111-111111111111'})], quota: p => p.p_operation !== 'send_key_subject'})
  const quiet = await subjectLimited.call('buyer@example.test')
  assert.equal(quiet.status, 200, 'a 4th request looks like any other')
  assert.equal(subjectLimited.sent.length, 0, '...but sends nothing')

  const counted = sendKeyHarness()
  await counted.call('buyer@example.test')
  assert.deepEqual(counted.quotaCalls.map(c => [c.p_operation, c.p_limit, c.p_window_seconds]), [['send_key_ip', consts.SEND_KEY_PER_IP_PER_HOUR, 3600], ['send_key_subject', consts.SEND_KEY_PER_SUBJECT_PER_DAY, 86400]])
  for (const c of counted.quotaCalls) {
    assert.match(c.p_subject_hash, /^[0-9a-f]{64}$/)
    assert.equal(JSON.stringify(c).includes('buyer@example.test') || JSON.stringify(c).includes('198.51.100.7'), false)
  }

  const site = sendKeyHarness()
  await site.call('buyer@example.test', {headers: {authorization: 'Bearer service-offline'}})
  assert.deepEqual(site.quotaCalls.map(c => c.p_operation), ['send_key_subject'], 'the website limits per visitor itself')

  const down = sendKeyHarness({quotaDown: true, licenses: [license({id: '11111111-1111-1111-1111-111111111111'})]})
  assert.equal((await down.call('buyer@example.test')).status, 503, 'no quota, no email')
  assert.equal(down.sent.length, 0)
})

// The site holds the legacy service_role JWT, which is never byte-identical to
// the function's injected key: an exact compare made every /contact request
// share the Worker's one 20-an-hour IP bucket.
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url')
const legacyJwt = `${b64({alg: 'HS256', typ: 'JWT'})}.${b64({iss: 'supabase', role: 'service_role'})}.site-signature`

test('send_key trusts the website\'s legacy service_role JWT once Supabase Auth verifies it', async () => {
  const site = sendKeyHarness({authStatus: 200})
  const hash = subject => site.fns.quotaSubjectHash('service-offline', subject)
  await site.call('buyer@example.test', {headers: {authorization: `Bearer ${legacyJwt}`, 'x-macwall-client-ip': '203.0.113.9'}})
  await site.call('buyer@example.test', {headers: {authorization: `Bearer ${legacyJwt}`, 'x-macwall-client-ip': '203.0.113.10'}})
  assert.equal(site.authProbes.length, 1, 'the verdict is cached')
  const ipCalls = site.quotaCalls.filter(c => c.p_operation === 'send_key_ip')
  assert.deepEqual(ipCalls.map(c => c.p_subject_hash), [await hash('ip:203.0.113.9'), await hash('ip:203.0.113.10')],
    'each visitor gets their own per-IP bucket, not the Worker\'s address')

  const sbSecret = ['sb', 'secret', 'test'].join('_') + '_' + 'x'.repeat(24)
  const secret = sendKeyHarness({secretKeys: JSON.stringify({default: sbSecret})})
  await secret.call('buyer@example.test', {headers: {authorization: `Bearer ${sbSecret}`}})
  assert.deepEqual(secret.quotaCalls.map(c => c.p_operation), ['send_key_subject'], 'an injected sb_secret_ key is trusted without a probe')
  assert.equal(secret.authProbes.length, 0)
})

test('send_key ignores a forged JWT and the visitor header from an untrusted caller', async () => {
  const forged = sendKeyHarness({authStatus: 401})
  await forged.call('buyer@example.test', {headers: {authorization: `Bearer ${legacyJwt}`, 'x-macwall-client-ip': '203.0.113.9'}})
  const ipCalls = forged.quotaCalls.filter(c => c.p_operation === 'send_key_ip')
  assert.deepEqual(ipCalls.map(c => c.p_subject_hash), [await forged.fns.quotaSubjectHash('service-offline', 'ip:198.51.100.7')],
    'an untrusted caller is limited on its own address, whatever it claims')
  const wrong = sendKeyHarness({authStatus: 200})
  await wrong.call('buyer@example.test', {headers: {authorization: 'Bearer not-a-key'}})
  assert.equal(wrong.authProbes.length, 0, 'only a service_role-shaped JWT is sent to Auth')
  assert.equal(wrong.quotaCalls[0].p_operation, 'send_key_ip')
})

test('send_key with nothing usable is a 400 that reveals nothing', async () => {
  const {call, quotaCalls} = sendKeyHarness()
  const res = await call('not an email')
  assert.equal(res.status, 400)
  assert.equal(quotaCalls.length, 0)
})

test('stripe-license-email resends to the address on the license, once a day per license', async () => {
  const file = 'supabase/functions/stripe-license-email/index.ts'
  const deliveries = []
  const rows = {macwall_licenses: [
    {id: '11111111-1111-1111-1111-111111111111', license_key: KEY, status: 'active', customer_email: 'Buyer@Example.test', max_devices: 5},
    {id: '22222222-2222-2222-2222-222222222222', license_key: 'MW-REFU-NDED-KEYS', status: 'revoked', customer_email: 'x@example.test', max_devices: 3},
  ]}
  const {handleResendLicenseKey} = loadFunctions(file, ['handleResendLicenseKey', 'parseDeviceCount'], {
    MAX_LICENSE_DEVICES: 100,
    Deno: {env: {get: () => undefined}},
    console: {error() {}, log() {}},
    deliverLicenseEmail: async args => { deliveries.push(args); return {ok: true, id: 'email-1'} },
  })
  const supabase = fakeSupabase(rows)
  const ok = await handleResendLicenseKey({supabase, resendKey: 're_offline', from: 'MacWall <licenses@example.test>', licenseId: '11111111-1111-1111-1111-111111111111'})
  assert.deepEqual(await ok.json(), {ok: true, sent: true})
  assert.equal(deliveries[0].to, 'Buyer@Example.test')
  assert.equal(deliveries[0].licenseKey, KEY)
  assert.equal(deliveries[0].maxDevices, 5)
  assert.match(deliveries[0].idempotencyKey, /^license-resend\/11111111-1111-1111-1111-111111111111\/\d{4}-\d{2}-\d{2}$/)
  const refunded = await handleResendLicenseKey({supabase, resendKey: 're_offline', from: 'x', licenseId: '22222222-2222-2222-2222-222222222222'})
  assert.deepEqual(await refunded.json(), {ok: true, sent: false})
  assert.equal(deliveries.length, 1)
  assert.equal((await handleResendLicenseKey({supabase, resendKey: 'r', from: 'x', licenseId: "1' or 1=1"})).status, 400)

  const serve = (await import('node:fs')).readFileSync(file, 'utf8').split('Deno.serve(')[1]
  const branch = serve.slice(serve.indexOf('"resend-license-key"'))
  assert.ok(branch.indexOf('adminAuthorized(req)') < branch.indexOf('handleResendLicenseKey('), 'only the service key may trigger a resend')
})
