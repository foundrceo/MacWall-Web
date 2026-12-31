import "server-only"

import { createHmac, hkdfSync } from "node:crypto"

/**
 * This use gets a key of its own, so its output can't be matched with the
 * rate-limit hashes (lib/http/public-quota.ts) made from the same secret.
 */
const HKDF_SALT = "macwall"
const HKDF_INFO = "download-visitor-id/v1"

/** Tells these apart from the older ids, which were 32 bare hex characters. */
const PREFIX = "k1_"

/**
 * An id for a download that came without a session id, so repeat downloads
 * count as one visitor. It is stored beside the user agent, and there are few
 * enough IPv4 addresses to try them all, so a plain hash would give the
 * address away. With a secret key that needs the key as well.
 *
 * Null without a secret or an address: no id is better than a guessable one.
 * A new secret gives everyone a new id, so someone who downloads before and
 * after it counts twice. Nothing else depends on it.
 */
export function downloadVisitorId(
  request: Request,
  secret: string | undefined
): string | null {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
  const master = secret?.trim()
  if (!ip || !master) return null

  const key = Buffer.from(hkdfSync("sha256", master, HKDF_SALT, HKDF_INFO, 32))
  const userAgent = request.headers.get("user-agent") ?? ""
  const digest = createHmac("sha256", key)
    .update(JSON.stringify([ip, userAgent]))
    .digest("hex")
  return PREFIX + digest.slice(0, 32)
}
