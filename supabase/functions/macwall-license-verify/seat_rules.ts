// Seat and claim rules for macwall-license-verify, kept apart from index.ts so
// `deno test` can load them without starting the server.
// deno test supabase/functions/macwall-license-verify/seat_rules_test.ts

/** The few supabase-js calls these helpers make, so tests can pass a fake. */
// deno-lint-ignore no-explicit-any
type Db = { from: (table: string) => any }

/** What the activation RPC says when it refuses a new Mac. */
export type DeviceLimitReason = "too_many_new_macs" | null

export function deviceLimitMessage(maxDevices: number, reason: DeviceLimitReason = null): string {
  // The key has free slots but has already moved to too many different Macs
  // this month: unlinking another Mac would not help, so don't suggest it.
  if (reason === "too_many_new_macs") {
    return "This license has moved to too many new Macs in the last 30 days. Email support@macwall.app to move it to this Mac."
  }
  if (maxDevices >= 5) {
    return `This license is already active on ${maxDevices} Macs. On a Mac you no longer use, open MacWall Settings → License → Unlink This Mac, then try again.`
  }
  return `This license is already active on ${maxDevices} Macs. On a Mac you no longer use, open MacWall Settings → License → Unlink This Mac, or buy Pro Plus at macwall.app/pricing for up to 5 Macs.`
}

export type ClaimableLicense = {
  checkout_claimed_hwid_hash?: string | null
  first_device_activated_at?: string | null
}

/**
 * Whether this Mac may claim a purchase through claim_checkout. The install id
 * the claim is keyed on travels in URLs and headers, so it is not a secret: the
 * first Mac to claim is written on the license and only it can claim again.
 * A purchase that was never claimed but has already been on a Mac (typed in by
 * hand, then unlinked) is not claimable either: its owner has the key.
 */
export function claimAllowed(license: ClaimableLicense, hwidHash: string): boolean {
  const claimedBy = license.checkout_claimed_hwid_hash ?? null
  if (claimedBy) return claimedBy === hwidHash
  return !license.first_device_activated_at
}

/**
 * Writes this Mac as the purchase's claimer, only if no other Mac got there
 * first (two Macs claiming at once: one update wins). Returns false when
 * another Mac holds the claim, null when the database failed.
 */
export async function bindCheckoutClaim(
  supabase: Db,
  licenseId: string,
  hwidHash: string
): Promise<boolean | null> {
  // hwidHash is a hex SHA-256 made by this function, never client text, so it
  // is safe inside the PostgREST filter.
  if (!/^[0-9a-f]{64}$/.test(hwidHash)) return false
  const { data, error } = await supabase
    .from("macwall_licenses")
    .update({ checkout_claimed_hwid_hash: hwidHash })
    .eq("id", licenseId)
    .or(`checkout_claimed_hwid_hash.is.null,checkout_claimed_hwid_hash.eq.${hwidHash}`)
    .select("id")
  if (error) {
    console.error("[macwall-license-verify] claim_bind_failed", error.message)
    return null
  }
  return Array.isArray(data) && data.length > 0
}

/**
 * Whether this Mac holds a slot on the key. Unlink checks it before spending
 * the key's daily unlink allowance, so someone sending random Macs can't use up
 * the owner's unlinks. Null when the database failed.
 */
export async function hasDeviceSlot(
  supabase: Db,
  keyHash: string,
  hwidHash: string
): Promise<boolean | null> {
  const { data, error } = await supabase
    .from("macwall_license_devices")
    .select("hwid_hash")
    .eq("license_key_hash", keyHash)
    .eq("hwid_hash", hwidHash)
    .limit(1)
  if (error) {
    console.error("[macwall-license-verify] unlink_lookup_failed", error.message)
    return null
  }
  return Array.isArray(data) && data.length > 0
}
