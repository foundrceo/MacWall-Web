import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {loadFunctions} from './source-harness.mjs'

const FILE = 'supabase/functions/macwall-license-verify/index.ts'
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
      eq(col, value) { q.filters.push(row => row[col] === value); return builder },
      in(col, values) { q.filters.push(row => values.includes(row[col])); return builder },
      gte(col, value) { q.filters.push(row => row[col] >= value); return builder },
      ilike(col, value) { q.filters.push(row => String(row[col] ?? '').toLowerCase() === String(value).toLowerCase()); return builder },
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
          const data = q.single ? (hit[0] ?? null) : hit.slice(0, q.limit ?? hit.length)
          resolve({data: q.head ? null : data, error: null, count: hit.length})
        } catch (error) { reject(error) }
      },
    }
    return builder
  }
  return {from, calls, tables}
}

const fns = loadFunctions(FILE, ['json', 'sha256Hex', 'defaultMaxDevices', 'resolveMaxDevices', 'licenseDeviceCount', 'unlinkDevice', 'deviceStatus'], {
  Deno: {env: {get: () => undefined}},
  console: {error() {}, log() {}},
})

const devices = (...hwids) => hwids.map(h => ({license_key_hash: sha(KEY), hwid_hash: sha(h)}))

test('unlink_device frees only this Mac\'s slot and reports what is left', async () => {
  const supabase = fakeSupabase({macwall_license_devices: [...devices('mac-a', 'mac-b', 'mac-c'), {license_key_hash: sha('MW-OTHR-KEYS-HERE'), hwid_hash: sha('mac-a')}]})
  const res = await fns.unlinkDevice({supabase, licenseKey: KEY, hwid: 'mac-b', license: license()})
  assert.equal(res.status, 200)
  assert.deepEqual(await res.json(), {ok: true, removed: true, devices_in_use: 2, max_devices: 3})
  assert.equal(supabase.tables.macwall_license_devices.length, 3, 'another key on the same Mac stays')
  assert.ok(!supabase.tables.macwall_license_devices.some(r => r.hwid_hash === sha('mac-b') && r.license_key_hash === sha(KEY)))
})

test('unlink_device on a Mac that holds no slot is still ok (nothing removed)', async () => {
  const supabase = fakeSupabase({macwall_license_devices: devices('mac-a')})
  const res = await fns.unlinkDevice({supabase, licenseKey: KEY, hwid: 'mac-z', license: license({plan_slug: 'pro_plus', max_devices: 5})})
  assert.deepEqual(await res.json(), {ok: true, removed: false, devices_in_use: 1, max_devices: 5})
})

test('unlink_device that cannot reach the table is a 503, never ok', async () => {
  const supabase = fakeSupabase({macwall_license_devices: devices('mac-a')}, {fail: new Set(['macwall_license_devices.delete'])})
  const res = await fns.unlinkDevice({supabase, licenseKey: KEY, hwid: 'mac-a', license: license()})
  assert.equal(res.status, 503)
  assert.equal((await res.json()).ok, false)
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
