import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import { createClient, type SupabaseClient } from "npm:@supabase/supabase-js@2.105.4"

// No generated schema types for this project; keep the client untyped.
// deno-lint-ignore no-explicit-any
type Db = SupabaseClient<any, "public", any>

type VerifyBody = {
  action?: string
  license_key?: string
  hwid?: string
  nonce?: string
  client_started_at?: number
  visitor_id?: string
  /** send_key: an email address, a Stripe receipt number or a payment id. */
  query?: string
}

type LicenseRow = {
  license_key: string
  source: string
  status: string
  customer_email: string | null
  whop_membership_id: string | null
  stripe_checkout_session_id: string | null
  id: string
  plan_slug?: string | null
  max_devices?: number | null
  trial_ends_at?: string | null
}

function json(body: unknown, status = 200): Response {
  return Response.json(body, {
    status,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers":
        "authorization, x-client-info, apikey, content-type",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
    },
  })
}

function normalizeLicenseKey(raw: string): string {
  const stripped = raw.replace(/\s+/g, "").trim()
  if (stripped.toUpperCase().startsWith("MW-")) {
    return stripped.toUpperCase()
  }
  return stripped
}

function defaultMaxDevices(): number {
  const parsed = Number.parseInt(
    Deno.env.get("MACWALL_LICENSE_MAX_DEVICES") ?? "3",
    10
  )
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 3
}

function resolveMaxDevices(license?: LicenseRow | null): number {
  const fromRow = license?.max_devices
  if (typeof fromRow === "number" && fromRow > 0) return fromRow
  if (license?.plan_slug === "pro_plus" || license?.plan_slug === "pro_max") {
    return 5
  }
  return defaultMaxDevices()
}

function deviceLimitMessage(maxDevices: number): string {
  if (maxDevices >= 5) {
    return `This license is already active on ${maxDevices} Macs. On a Mac you no longer use, open MacWall Settings → License → Unlink This Mac, then try again.`
  }
  return `This license is already active on ${maxDevices} Macs. On a Mac you no longer use, open MacWall Settings → License → Unlink This Mac, or buy Pro Plus at macwall.app/pricing for up to 5 Macs.`
}

function trialEndsAtIso(license: LicenseRow): string | null {
  return typeof license.trial_ends_at === "string" && license.trial_ends_at
    ? license.trial_ends_at
    : null
}

function trialStillOpen(license: LicenseRow): boolean {
  const endsAt = trialEndsAtIso(license)
  return (
    license.status === "trial" && !!endsAt && Date.parse(endsAt) > Date.now()
  )
}

async function sha256Hex(value: string): Promise<string> {
  const data = new TextEncoder().encode(value)
  const digest = await crypto.subtle.digest("SHA-256", data)
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
}

// --- Signed receipts -------------------------------------------------------
// The app only trusts `ok: true` when it carries a receipt signed with this
// Ed25519 key (public half: MacWallEntitlement.signingPublicKeyBase64). A proxy
// that rewrites the JSON cannot sign it. Field names/types must match
// MacWallShared/Sources/MacWallShared/MacWallEntitlement.swift.

type ReceiptPayload = {
  v: 1
  kind: "pro" | "trial"
  hwid: string
  key: string | null
  nonce: string | null
  iat: number
  exp: number | null
}

type SignedReceipt = { receipt: string; sig: string }

// PKCS#8 wrapper for a raw 32-byte Ed25519 seed (RFC 8410).
const ED25519_PKCS8_PREFIX = new Uint8Array([
  0x30, 0x2e, 0x02, 0x01, 0x00, 0x30, 0x05, 0x06, 0x03, 0x2b, 0x65, 0x70, 0x04,
  0x22, 0x04, 0x20,
])

let signingKeyPromise: Promise<CryptoKey | null> | null = null

function base64ToBytes(value: string): Uint8Array {
  const binary = atob(value)
  const out = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i)
  return out
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = ""
  for (const b of bytes) binary += String.fromCharCode(b)
  return btoa(binary)
}

function loadSigningKey(): Promise<CryptoKey | null> {
  if (!signingKeyPromise) {
    signingKeyPromise = (async () => {
      const seedB64 = Deno.env.get("MACWALL_LICENSE_SIGNING_KEY")?.trim()
      if (!seedB64) {
        console.error("[macwall-license-verify] signing_key_missing")
        return null
      }
      try {
        const seed = base64ToBytes(seedB64)
        if (seed.length !== 32) throw new Error(`seed length ${seed.length}`)
        const pkcs8 = new Uint8Array(ED25519_PKCS8_PREFIX.length + 32)
        pkcs8.set(ED25519_PKCS8_PREFIX)
        pkcs8.set(seed, ED25519_PKCS8_PREFIX.length)
        return await crypto.subtle.importKey(
          "pkcs8",
          pkcs8,
          { name: "Ed25519" },
          false,
          ["sign"]
        )
      } catch (error) {
        console.error("[macwall-license-verify] signing_key_invalid", String(error))
        return null
      }
    })()
  }
  return signingKeyPromise
}

async function signReceipt(payload: ReceiptPayload): Promise<SignedReceipt | null> {
  const key = await loadSigningKey()
  if (!key) return null
  const bytes = new TextEncoder().encode(JSON.stringify(payload))
  const sig = new Uint8Array(await crypto.subtle.sign({ name: "Ed25519" }, key, bytes))
  return { receipt: bytesToBase64(bytes), sig: bytesToBase64(sig) }
}

function sanitizeNonce(raw: unknown): string | null {
  return typeof raw === "string" && /^[0-9a-f]{16,64}$/.test(raw) ? raw : null
}

function unixSeconds(date: Date | number): number {
  const ms = typeof date === "number" ? date : date.getTime()
  return Math.floor(ms / 1000)
}

async function activateDevice(args: {
  supabase: Db
  licenseKey: string
  hwid: string
  membershipId: string
  maxDevices: number
  nonce: string | null
  trialEndsAt: string | null
  extra?: Record<string, unknown>
}): Promise<Response> {
  const licenseKeyHash = await sha256Hex(args.licenseKey.toUpperCase())
  const hwidHash = await sha256Hex(args.hwid)

  const { data, error } = await args.supabase.rpc(
    "macwall_activate_license_device",
    {
      p_license_key_hash: licenseKeyHash,
      p_membership_id: args.membershipId,
      p_hwid_hash: hwidHash,
      p_max_devices: args.maxDevices,
    }
  )

  if (error) {
    console.error("[macwall-license-verify] device_rpc_failed", error.message)
    return json({ ok: false, error: "device_link_failed" }, 500)
  }

  const result = data as {
    ok?: boolean
    code?: string
    device_count?: number
    max_devices?: number
  }

  const maxDevices = result.max_devices ?? args.maxDevices

  if (!result.ok && result.code === "device_limit_reached") {
    return json(
      {
        ok: false,
        error: "device_limit_reached",
        message: deviceLimitMessage(maxDevices),
        device_count: result.device_count,
        max_devices: maxDevices,
      },
      403
    )
  }

  const signed = await signReceipt({
    v: 1,
    kind: args.trialEndsAt ? "trial" : "pro",
    hwid: hwidHash,
    key: licenseKeyHash,
    nonce: args.nonce,
    iat: unixSeconds(Date.now()),
    exp: args.trialEndsAt ? unixSeconds(Date.parse(args.trialEndsAt)) : null,
  })

  return json({
    ok: true,
    device_count: result.device_count,
    max_devices: maxDevices,
    ...(args.extra ?? {}),
    ...(signed ?? {}),
  })
}

async function verifyLicense(args: {
  supabase: Db
  licenseKey: string
  hwid: string
  nonce: string | null
  license: LicenseRow
}): Promise<Response> {
  const endsAt = trialEndsAtIso(args.license)

  if (
    args.license.status === "past_due" ||
    (args.license.status === "trial" && !trialStillOpen(args.license))
  ) {
    return json(
      {
        ok: false,
        error: "payment_required",
        status: args.license.status,
        trial_ends_at: endsAt,
        message: "Complete payment to keep MacWall Pro unlocked.",
      },
      402
    )
  }

  if (args.license.status === "pending") {
    return json(
      {
        ok: false,
        error: "invalid_key",
        message:
          "Payment is still processing. Wait a minute and try again.",
      },
      400
    )
  }

  if (args.license.status === "expired") {
    return json(
      {
        ok: false,
        error: "subscription_expired",
        message:
          "Your annual plan has expired. Renew at macwall.app/pricing to keep using Pro.",
      },
      402
    )
  }

  if (args.license.status !== "active" && !trialStillOpen(args.license)) {
    return json(
      {
        ok: false,
        error: "invalid_key",
        message: "This license is not active.",
      },
      404
    )
  }

  const membershipId =
    args.license.whop_membership_id ??
    args.license.stripe_checkout_session_id ??
    `macwall:${args.license.id}`

  return activateDevice({
    supabase: args.supabase,
    licenseKey: args.licenseKey,
    hwid: args.hwid,
    membershipId,
    maxDevices: resolveMaxDevices(args.license),
    nonce: args.nonce,
    trialEndsAt: trialStillOpen(args.license) ? endsAt : null,
    extra: trialStillOpen(args.license)
      ? { status: "trial", trial_ends_at: endsAt }
      : { status: "active" },
  })
}

// --- This Mac's slot ----------------------------------------------------------
// Unlink frees this Mac's slot on the server (before, Unlink only cleared the
// app, so the Mac kept counting toward the limit). Both actions need the key
// and this Mac's hwid, like activation; they work for any license status so a
// refunded or expired key can still be removed.

async function licenseDeviceCount(supabase: Db, keyHash: string): Promise<number | null> {
  const { count, error } = await supabase
    .from("macwall_license_devices")
    .select("hwid_hash", { count: "exact", head: true })
    .eq("license_key_hash", keyHash)
  if (error) {
    console.error("[macwall-license-verify] device_count_failed", error.message)
    return null
  }
  return count ?? 0
}

/**
 * Unlink deletes the slot row, the only other sign a Mac ever used the key,
 * so the admin's "Paid, no Mac yet" would count the key again. Keep when it
 * was first on a Mac. Best effort: the unlink itself has already succeeded.
 */
async function recordFirstDeviceActivation(
  supabase: Db,
  licenseId: string,
  activatedAt: string | null
): Promise<void> {
  const { error } = await supabase
    .from("macwall_licenses")
    .update({ first_device_activated_at: activatedAt ?? new Date().toISOString() })
    .eq("id", licenseId)
    .is("first_device_activated_at", null)
  if (error) console.error("[macwall-license-verify] first_device_stamp_failed", error.message)
}

// A receipt stays valid on its Mac after the slot is freed, so unlimited
// unlinks would let one key rotate through any number of Macs. A person
// moving Macs needs one or two a day.
const UNLINKS_PER_KEY_PER_DAY = 3

async function unlinkDevice(args: {
  supabase: Db
  serviceKey: string
  licenseKey: string
  hwid: string
  license: LicenseRow
}): Promise<Response> {
  const keyHash = await sha256Hex(args.licenseKey.toUpperCase())
  const hwidHash = await sha256Hex(args.hwid)
  let allowed: boolean
  try {
    allowed = await consumeQuota({
      supabase: args.supabase,
      serviceKey: args.serviceKey,
      operation: "unlink_device_key",
      subject: `key:${keyHash}`,
      limit: UNLINKS_PER_KEY_PER_DAY,
      windowSeconds: 86400,
    })
  } catch {
    return json({ ok: false, error: "device_unlink_failed" }, 503)
  }
  if (!allowed) {
    // Counts only, never the key: lets repeated unlinks of one key be spotted.
    console.log("[macwall-license-verify] unlink_rate_limited", args.license.id)
    return json(
      {
        ok: false,
        error: "rate_limited",
        message: "This key was unlinked too many times today. Contact support to free a Mac.",
      },
      429
    )
  }
  const { data, error } = await args.supabase
    .from("macwall_license_devices")
    .delete()
    .eq("license_key_hash", keyHash)
    .eq("hwid_hash", hwidHash)
    .select("hwid_hash, activated_at")
  if (error) {
    console.error("[macwall-license-verify] unlink_failed", error.message)
    return json({ ok: false, error: "device_unlink_failed" }, 503)
  }
  const removed = (data ?? []) as Array<{ activated_at?: string | null }>
  if (removed.length > 0) {
    await recordFirstDeviceActivation(args.supabase, args.license.id, removed[0]?.activated_at ?? null)
  }
  const devicesInUse = await licenseDeviceCount(args.supabase, keyHash)
  console.log("[macwall-license-verify] unlink", args.license.id, (data ?? []).length, devicesInUse)
  return json({
    ok: true,
    removed: (data ?? []).length > 0,
    devices_in_use: devicesInUse,
    max_devices: resolveMaxDevices(args.license),
  })
}

async function deviceStatus(args: {
  supabase: Db
  licenseKey: string
  hwid: string
  license: LicenseRow
}): Promise<Response> {
  const keyHash = await sha256Hex(args.licenseKey.toUpperCase())
  const hwidHash = await sha256Hex(args.hwid)
  const { data, error } = await args.supabase
    .from("macwall_license_devices")
    .select("hwid_hash")
    .eq("license_key_hash", keyHash)
  if (error) {
    console.error("[macwall-license-verify] device_status_failed", error.message)
    return json({ ok: false, error: "license_lookup_failed" }, 503)
  }
  const rows = (data ?? []) as Array<{ hwid_hash: string }>
  return json({
    ok: true,
    status: args.license.status,
    devices_in_use: rows.length,
    max_devices: resolveMaxDevices(args.license),
    this_mac_linked: rows.some((row) => row.hwid_hash === hwidHash),
  })
}

// --- Send my key ----------------------------------------------------------------
// Self-serve key recovery (lost email, Pro unlocked by itself so the key was
// never seen). Takes an email, a Stripe receipt number, a payment id or (from
// the app) the key itself, and emails the key to the address the license was
// bought with, never to the one typed. The answer is always the same, and the
// lookup and email run after it, so it can't tell anyone which addresses bought.

const SEND_KEY_MESSAGE =
  "If that matches a purchase, the key is on its way to the email used at checkout."
const SEND_KEY_PER_SUBJECT_PER_DAY = 3
const SEND_KEY_PER_IP_PER_HOUR = 20
const SEND_KEY_MAX_LICENSES = 3
const RECEIPT_SCAN_DAYS = 180
const RECEIPT_SCAN_PAGES = 10
const SEND_KEY_EMAIL = /^[a-z0-9._+'-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,24}$/i

type SendKeyQuery =
  | { kind: "email"; value: string }
  | { kind: "receipt"; value: string }
  | { kind: "payment_intent"; value: string }
  | { kind: "charge"; value: string }
  | { kind: "checkout_session"; value: string }
  | { kind: "license_key"; value: string }

function parseSendKeyQuery(rawQuery: unknown, rawKey: unknown): SendKeyQuery | null {
  if (typeof rawKey === "string" && rawKey.trim()) {
    const key = normalizeLicenseKey(rawKey)
    return key.length <= 64 ? { kind: "license_key", value: key } : null
  }
  if (typeof rawQuery !== "string") return null
  const text = rawQuery.trim()
  if (!text || text.length > 254) return null
  // Plain address characters only. PostgREST reads `*` in a like pattern as
  // `%`, so a looser check let `*@*.com` match every buyer.
  if (SEND_KEY_EMAIL.test(text)) {
    return { kind: "email", value: text.toLowerCase() }
  }
  const receipt = /^(?:receipt\s*)?#?\s*(\d{4})\s*-\s*(\d{4})$/i.exec(text)
  if (receipt) return { kind: "receipt", value: `${receipt[1]}-${receipt[2]}` }
  if (/^pi_[A-Za-z0-9]{8,64}$/.test(text)) return { kind: "payment_intent", value: text }
  if (/^ch_[A-Za-z0-9]{8,64}$/.test(text)) return { kind: "charge", value: text }
  if (/^cs_(live|test)_[A-Za-z0-9]{8,128}$/.test(text)) {
    return { kind: "checkout_session", value: text }
  }
  return null
}

/** The caller's IP, for the per-IP limit (Supabase and Cloudflare forward it). */
function clientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
  return (
    req.headers.get("cf-connecting-ip")?.trim() ||
    forwarded ||
    req.headers.get("x-real-ip")?.trim() ||
    "unknown"
  )
}

/** HMAC of the subject, so the quota table never holds an address or IP. */
async function quotaSubjectHash(secret: string, subject: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  )
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(subject))
  return Array.from(new Uint8Array(mac))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
}

async function consumeQuota(args: {
  supabase: Db
  serviceKey: string
  operation: string
  subject: string
  limit: number
  windowSeconds: 3600 | 86400
}): Promise<boolean> {
  const { data, error } = await args.supabase.rpc("consume_macwall_public_quota", {
    p_operation: args.operation,
    p_subject_hash: await quotaSubjectHash(args.serviceKey, args.subject),
    p_limit: args.limit,
    p_window_seconds: args.windowSeconds,
  })
  if (error) throw new Error("quota_unavailable")
  return data === true
}

function safeEqual(a: string, b: string): boolean {
  if (!a || !b) return false
  const x = new TextEncoder().encode(a)
  const y = new TextEncoder().encode(b)
  if (x.length !== y.length) return false
  let diff = 0
  for (let i = 0; i < x.length; i++) diff |= x[i]! ^ y[i]!
  return diff === 0
}

/** Keys the platform injects: the service key and every sb_secret_ key. */
function runtimeServerKeys(serviceKey: string): string[] {
  const keys = serviceKey ? [serviceKey] : []
  try {
    const named = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}") as Record<string, unknown>
    for (const value of Object.values(named)) {
      if (typeof value === "string" && value.trim().startsWith("sb_secret_")) keys.push(value.trim())
    }
  } catch {
    // Not set on this project.
  }
  return keys
}

/** Shape check only: these claims are unsigned here, so this never trusts by itself. */
function looksLikeLegacyServiceRole(jwt: string): boolean {
  const parts = jwt.split(".")
  if (parts.length !== 3) return false
  try {
    const decode = (s: string) =>
      JSON.parse(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (s.length % 4)) % 4)))
    const header = decode(parts[0]!) as { alg?: string }
    const claims = decode(parts[1]!) as { role?: string; iss?: string; exp?: number }
    return header.alg === "HS256" && claims.role === "service_role" && claims.iss === "supabase" &&
      (typeof claims.exp !== "number" || claims.exp > Date.now() / 1000)
  } catch {
    return false
  }
}

const legacyVerdicts = new Map<string, { ok: boolean; until: number }>()

/**
 * The website holds the dashboard's legacy service_role JWT, which is not
 * byte-identical to the key injected here (macwall-apns hit the same thing in
 * 69cb52a). Supabase Auth's admin endpoint answers 200 only to a validly
 * signed service_role JWT for this project. Verdicts are cached per token hash.
 */
async function authVerifiesServiceRole(supabaseUrl: string, jwt: string): Promise<boolean> {
  const digest = await sha256Hex(jwt)
  const cached = legacyVerdicts.get(digest)
  if (cached && cached.until > Date.now()) return cached.ok
  let ok: boolean
  try {
    const res = await fetch(`${supabaseUrl}/auth/v1/admin/users?page=1&per_page=1`, {
      headers: { apikey: jwt, authorization: `Bearer ${jwt}` },
      signal: AbortSignal.timeout(5000),
    })
    await res.body?.cancel()
    ok = res.status === 200
  } catch {
    return false // fail closed; don't cache a network error
  }
  if (legacyVerdicts.size > 100) legacyVerdicts.clear()
  legacyVerdicts.set(digest, { ok, until: Date.now() + (ok ? 10 : 1) * 60_000 })
  return ok
}

/**
 * The website's route, which already limits per visitor IP: a server key the
 * platform vouches for (the injected key, an sb_secret_ key, or a legacy
 * service_role JWT that Supabase Auth verifies), never an unverified claim.
 */
async function isTrustedCaller(req: Request, serviceKey: string, supabaseUrl: string): Promise<boolean> {
  const auth = req.headers.get("authorization")?.trim() ?? ""
  if (!auth.startsWith("Bearer ")) return false
  const token = auth.slice(7).trim()
  if (runtimeServerKeys(serviceKey).some((key) => safeEqual(token, key))) return true
  return looksLikeLegacyServiceRole(token) ? await authVerifiesServiceRole(supabaseUrl, token) : false
}

/**
 * Whose IP the per-IP limit counts. A trusted call comes from the website's
 * Worker, whose own address would put every visitor in one bucket, so it names
 * the visitor in x-macwall-client-ip. That header is ignored from anyone else.
 * Nil: a trusted call that names no visitor (the site limited it already).
 */
function sendKeyIpSubject(req: Request, trusted: boolean): string | null {
  if (!trusted) return `ip:${clientIp(req)}`
  const visitor = req.headers.get("x-macwall-client-ip")?.trim() ?? ""
  return visitor && visitor !== "unknown" && visitor.length <= 64 ? `ip:${visitor}` : null
}

const LICENSE_COLUMNS = "id, license_key, status, customer_email"

async function stripeGet(path: string): Promise<Record<string, unknown> | null> {
  const secret = Deno.env.get("STRIPE_SECRET_KEY")?.trim()
  if (!secret) return null
  const res = await fetch(`https://api.stripe.com/v1/${path}`, {
    headers: { Authorization: `Bearer ${secret}` },
    signal: AbortSignal.timeout(10_000),
  }).catch(() => null)
  if (!res?.ok) return null
  return (await res.json().catch(() => null)) as Record<string, unknown> | null
}

/** Stripe can't search charges by receipt number: page through recent ones. */
async function paymentIntentForReceipt(receiptNumber: string): Promise<string | null> {
  const since = Math.floor(Date.now() / 1000) - RECEIPT_SCAN_DAYS * 24 * 60 * 60
  let after: string | null = null
  for (let page = 0; page < RECEIPT_SCAN_PAGES; page++) {
    const query = `charges?limit=100&created[gte]=${since}` + (after ? `&starting_after=${after}` : "")
    const list = await stripeGet(query)
    const charges = (list?.data ?? []) as Array<Record<string, unknown>>
    const hit = charges.find((c) => c.receipt_number === receiptNumber)
    if (hit) return typeof hit.payment_intent === "string" ? hit.payment_intent : null
    if (list?.has_more !== true || charges.length === 0) return null
    after = String(charges[charges.length - 1].id)
  }
  // More charges than the scan reads: an older receipt can't be found this way.
  console.error("[macwall-license-verify] receipt_scan_exhausted", RECEIPT_SCAN_PAGES * 100)
  return null
}

async function findLicensesForSendKey(supabase: Db, query: SendKeyQuery): Promise<LicenseRow[]> {
  const base = () =>
    supabase.from("macwall_licenses").select(LICENSE_COLUMNS).in("status", ["active", "trial"])
  let paymentIntent: string | null = null
  switch (query.kind) {
    case "email": {
      // ilike, not eq: checkout kept the buyer's capitals. The address has no
      // `%` or `*` (parseSendKeyQuery), `_` is escaped, and only an exact
      // (case-insensitive) match is kept, so no pattern can reach other buyers.
      if (!SEND_KEY_EMAIL.test(query.value)) return []
      const pattern = query.value.replace(/[\\%_*]/g, (c) => `\\${c}`)
      const { data } = await base()
        .ilike("customer_email", pattern)
        .order("created_at", { ascending: false })
        .limit(SEND_KEY_MAX_LICENSES)
      return ((data ?? []) as LicenseRow[]).filter(
        (row) => row.customer_email?.trim().toLowerCase() === query.value
      )
    }
    case "license_key": {
      const { data } = await base().eq("license_key", query.value).limit(1)
      return (data ?? []) as LicenseRow[]
    }
    case "checkout_session": {
      const { data } = await base().eq("stripe_checkout_session_id", query.value).limit(1)
      return (data ?? []) as LicenseRow[]
    }
    case "payment_intent":
      paymentIntent = query.value
      break
    case "charge": {
      const charge = await stripeGet(`charges/${encodeURIComponent(query.value)}`)
      paymentIntent = typeof charge?.payment_intent === "string" ? charge.payment_intent : null
      break
    }
    case "receipt":
      paymentIntent = await paymentIntentForReceipt(query.value)
      break
  }
  if (!paymentIntent) return []
  const { data } = await base().eq("stripe_payment_intent_id", paymentIntent).limit(1)
  return (data ?? []) as LicenseRow[]
}

/** The license email goes out through stripe-license-email, the same path as at purchase. */
async function resendLicenseEmail(args: {
  supabaseUrl: string
  serviceKey: string
  licenseId: string
}): Promise<boolean> {
  const res = await fetch(`${args.supabaseUrl}/functions/v1/stripe-license-email`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${args.serviceKey}`,
      "Content-Type": "application/json",
      "x-macwall-action": "resend-license-key",
    },
    body: JSON.stringify({ license_id: args.licenseId }),
    signal: AbortSignal.timeout(30_000),
  }).catch(() => null)
  return res?.ok === true
}

async function deliverKeysForQuery(args: {
  supabase: Db
  supabaseUrl: string
  serviceKey: string
  query: SendKeyQuery
}): Promise<number> {
  const licenses = await findLicensesForSendKey(args.supabase, args.query)
  let sent = 0
  for (const license of licenses.slice(0, SEND_KEY_MAX_LICENSES)) {
    if (!license.customer_email?.trim()) continue
    const ok = await resendLicenseEmail({
      supabaseUrl: args.supabaseUrl,
      serviceKey: args.serviceKey,
      licenseId: license.id,
    })
    if (ok) sent++
  }
  // Counts and kinds only: never the address, receipt or key.
  console.log("[macwall-license-verify] send_key", args.query.kind, licenses.length, sent)
  return sent
}

/** Work that must finish after the answer is sent (Supabase Edge Runtime). */
function runAfterResponse(work: Promise<unknown>): void {
  const guarded = work.catch((error) => {
    console.error("[macwall-license-verify] send_key_failed", String(error))
  })
  const runtime = (globalThis as {
    EdgeRuntime?: { waitUntil?: (promise: Promise<unknown>) => void }
  }).EdgeRuntime
  runtime?.waitUntil?.(guarded)
}

async function sendKey(args: {
  supabase: Db
  req: Request
  supabaseUrl: string
  serviceKey: string
  query: SendKeyQuery | null
}): Promise<Response> {
  if (!args.query) {
    return json({ ok: false, error: "invalid_query", message: "Enter the email you paid with, or your receipt number." }, 400)
  }
  try {
    const ipSubject = sendKeyIpSubject(
      args.req,
      await isTrustedCaller(args.req, args.serviceKey, args.supabaseUrl)
    )
    if (
      ipSubject &&
      !(await consumeQuota({
        supabase: args.supabase,
        serviceKey: args.serviceKey,
        operation: "send_key_ip",
        subject: ipSubject,
        limit: SEND_KEY_PER_IP_PER_HOUR,
        windowSeconds: 3600,
      }))
    ) {
      return json({ ok: false, error: "rate_limited", message: "Too many requests. Try again in an hour." }, 429)
    }
    if (
      !(await consumeQuota({
        supabase: args.supabase,
        serviceKey: args.serviceKey,
        operation: "send_key_subject",
        subject: `${args.query.kind}:${args.query.value.toLowerCase()}`,
        limit: SEND_KEY_PER_SUBJECT_PER_DAY,
        windowSeconds: 86400,
      }))
    ) {
      // Same as a send: a 4th request for one address mustn't reveal anything either.
      return json({ ok: true, message: SEND_KEY_MESSAGE })
    }
  } catch {
    return json({ ok: false, error: "temporarily_unavailable" }, 503)
  }

  runAfterResponse(
    deliverKeysForQuery({
      supabase: args.supabase,
      supabaseUrl: args.supabaseUrl,
      serviceKey: args.serviceKey,
      query: args.query,
    })
  )
  return json({ ok: true, message: SEND_KEY_MESSAGE })
}

// --- Per-Mac free trial -----------------------------------------------------
// One 24 h trial per Mac (hash of IOPlatformUUID). Deleting the app's settings or
// reinstalling no longer starts a new trial: the first start is kept here.

const TRIAL_SECONDS = 24 * 60 * 60
const MAX_CLIENT_BACKDATE_SECONDS = 30 * 24 * 60 * 60

async function startDeviceTrial(args: {
  supabase: Db
  hwid: string
  nonce: string | null
  clientStartedAt: unknown
}): Promise<Response> {
  const hwidHash = await sha256Hex(args.hwid)
  const now = unixSeconds(Date.now())

  // Upgrading 4.0.5 installs report their existing local start so an old trial
  // stays ended. Never later than now, never more than 30 days back.
  let startedAt = now
  if (typeof args.clientStartedAt === "number" && Number.isFinite(args.clientStartedAt)) {
    startedAt = Math.min(
      now,
      Math.max(now - MAX_CLIENT_BACKDATE_SECONDS, Math.floor(args.clientStartedAt))
    )
  }

  const { error: insertError } = await args.supabase
    .from("macwall_device_trials")
    .upsert(
      {
        hwid_hash: hwidHash,
        started_at: new Date(startedAt * 1000).toISOString(),
        ends_at: new Date((startedAt + TRIAL_SECONDS) * 1000).toISOString(),
      },
      { onConflict: "hwid_hash", ignoreDuplicates: true }
    )
  if (insertError) {
    console.error("[macwall-license-verify] trial_insert_failed", insertError.message)
    return json({ ok: false, error: "trial_lookup_failed" }, 503)
  }

  const { data: row, error: lookupError } = await args.supabase
    .from("macwall_device_trials")
    .select("started_at, ends_at")
    .eq("hwid_hash", hwidHash)
    .maybeSingle()
  if (lookupError || !row) {
    console.error("[macwall-license-verify] trial_lookup_failed", lookupError?.message ?? "no row")
    return json({ ok: false, error: "trial_lookup_failed" }, 503)
  }

  const endsAtIso = new Date(Date.parse(row.ends_at as string)).toISOString()
  const signed = await signReceipt({
    v: 1,
    kind: "trial",
    hwid: hwidHash,
    key: null,
    nonce: args.nonce,
    iat: now,
    exp: unixSeconds(Date.parse(endsAtIso)),
  })

  return json({
    ok: true,
    status: Date.parse(endsAtIso) > Date.now() ? "trial" : "trial_ended",
    trial_ends_at: endsAtIso,
    ...(signed ?? {}),
  })
}

// --- Claim a fresh purchase by the Mac that opened checkout ------------------
// The app opens checkout with its install id (`visitor_id`); the site stores it
// on the pending license (`checkout_visitor_id`). The browser's macwall://activate
// hand-off often never reaches the app (a prompt, a blocked redirect, another
// browser), so the app asks here after checkout. Only a license bought in the
// last 48 hours that no Mac (other than this one) has activated is handed over,
// so a guessed install id can't move a license someone already uses.

const CLAIM_WINDOW_MS = 48 * 60 * 60 * 1000

async function claimCheckout(args: {
  supabase: Db
  visitorId: string
  hwid: string
  nonce: string | null
}): Promise<Response> {
  const since = new Date(Date.now() - CLAIM_WINDOW_MS).toISOString()
  const { data: rows, error } = await args.supabase
    .from("macwall_licenses")
    .select(
      "id, license_key, source, status, customer_email, whop_membership_id, stripe_checkout_session_id, plan_slug, max_devices, trial_ends_at"
    )
    .eq("checkout_visitor_id", args.visitorId)
    .in("status", ["active", "trial"])
    .gte("created_at", since)
    .order("created_at", { ascending: false })
    .limit(3)
  if (error) {
    console.error("[macwall-license-verify] claim_lookup_failed", error.message)
    return json({ ok: false, error: "license_lookup_failed" }, 503)
  }

  const hwidHash = await sha256Hex(args.hwid)
  for (const row of (rows ?? []) as LicenseRow[]) {
    const keyHash = await sha256Hex(row.license_key.toUpperCase())
    const { data: devices, error: devicesError } = await args.supabase
      .from("macwall_license_devices")
      .select("hwid_hash")
      .eq("license_key_hash", keyHash)
    if (devicesError) {
      console.error("[macwall-license-verify] claim_devices_failed", devicesError.message)
      return json({ ok: false, error: "license_lookup_failed" }, 503)
    }
    const others = (devices ?? []).filter((d) => d.hwid_hash !== hwidHash)
    if (others.length > 0) continue

    const verified = await verifyLicense({
      supabase: args.supabase,
      licenseKey: row.license_key,
      hwid: args.hwid,
      nonce: args.nonce,
      license: row,
    })
    if (!verified.ok) return verified
    const body = await verified.json()
    return json({ ...body, license_key: row.license_key }, verified.status)
  }

  // Nothing paid yet (or already on another Mac): the app keeps waiting. A
  // normal answer, not a 404: the app polls every 5 s after Buy, and those
  // 404s (4 for every 200) hid real errors in the function's logs. 4.1.0
  // reads anything without ok: true as "not yet", so this changes nothing there.
  return json({ ok: false, pending: true, error: "no_claimable_purchase" })
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return json({ ok: true }, 204)
  if (req.method !== "POST") {
    return json({ ok: false, error: "method_not_allowed" }, 405)
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")
  const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")
  if (!supabaseUrl || !supabaseServiceKey) {
    return json({ ok: false, error: "server_not_configured" }, 500)
  }

  let body: VerifyBody
  try {
    body = await req.json()
  } catch {
    return json({ ok: false, error: "invalid_json" }, 400)
  }

  const hwid = typeof body.hwid === "string" ? body.hwid.trim() : ""
  const nonce = sanitizeNonce(body.nonce)

  const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

  if (body.action === "start_trial") {
    if (!hwid || hwid.length > 128) {
      return json({ ok: false, error: "missing_hwid" }, 400)
    }
    return startDeviceTrial({
      supabase,
      hwid,
      nonce,
      clientStartedAt: body.client_started_at,
    })
  }

  if (body.action === "send_key") {
    return sendKey({
      supabase,
      req,
      supabaseUrl,
      serviceKey: supabaseServiceKey,
      query: parseSendKeyQuery(body.query, body.license_key),
    })
  }

  if (body.action === "claim_checkout") {
    const visitorId = typeof body.visitor_id === "string" ? body.visitor_id.trim() : ""
    if (!hwid || hwid.length > 128) {
      return json({ ok: false, error: "missing_hwid" }, 400)
    }
    if (visitorId.length < 32 || visitorId.length > 128) {
      return json({ ok: false, error: "missing_visitor_id" }, 400)
    }
    return claimCheckout({ supabase, visitorId, hwid, nonce })
  }

  const licenseKey = normalizeLicenseKey(body.license_key ?? "")
  if (!licenseKey || !hwid) {
    return json({ ok: false, error: "missing_license_key_or_hwid" }, 400)
  }

  const { data: license, error: lookupError } = await supabase
    .from("macwall_licenses")
    .select(
      "id, license_key, source, status, customer_email, whop_membership_id, stripe_checkout_session_id, plan_slug, max_devices, trial_ends_at"
    )
    .eq("license_key", licenseKey)
    .maybeSingle()

  // A failed lookup is not "key not found": that answer revokes Pro in the app.
  if (lookupError) {
    console.error("[macwall-license-verify] license_lookup_failed", lookupError.message)
    return json({ ok: false, error: "license_lookup_failed" }, 503)
  }

  if (!license) {
    return json(
      {
        ok: false,
        error: "invalid_license",
        message: "This license key was not found.",
      },
      404
    )
  }

  if (body.action === "unlink_device") {
    return unlinkDevice({
      supabase,
      serviceKey: supabaseServiceKey,
      licenseKey,
      hwid,
      license: license as LicenseRow,
    })
  }
  if (body.action === "device_status") {
    return deviceStatus({ supabase, licenseKey, hwid, license: license as LicenseRow })
  }

  return verifyLicense({
    supabase,
    licenseKey,
    hwid,
    nonce,
    license: license as LicenseRow,
  })
})
