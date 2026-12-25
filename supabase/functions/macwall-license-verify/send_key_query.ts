// The pure parts of send_key and the key normaliser, kept apart from index.ts
// so `deno test` can load them without starting the server.
// deno test supabase/functions/macwall-license-verify/send_key_query_test.ts

export function normalizeLicenseKey(raw: string): string {
  const stripped = raw.replace(/\s+/g, "").trim()
  if (stripped.toUpperCase().startsWith("MW-")) {
    return stripped.toUpperCase()
  }
  return stripped
}

export const SEND_KEY_EMAIL = /^[a-z0-9._+'-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,24}$/i

export type SendKeyQuery =
  | { kind: "email"; value: string }
  | { kind: "receipt"; value: string }
  | { kind: "payment_intent"; value: string }
  | { kind: "charge"; value: string }
  | { kind: "checkout_session"; value: string }
  | { kind: "license_key"; value: string }

export function parseSendKeyQuery(rawQuery: unknown, rawKey: unknown): SendKeyQuery | null {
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

/** A like pattern that matches only the address itself: `\\`, `%`, `_` and `*` are escaped. */
export function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_*]/g, (c) => `\\${c}`)
}

/** Only rows whose purchase email is exactly the address (case-insensitive). */
export function exactEmailMatches<Row extends { customer_email: string | null }>(
  rows: Row[],
  email: string
): Row[] {
  const wanted = email.trim().toLowerCase()
  return rows.filter((row) => row.customer_email?.trim().toLowerCase() === wanted)
}
