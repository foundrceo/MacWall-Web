/**
 * Discord signs every interaction with the application's Ed25519 key:
 * `X-Signature-Ed25519` over `X-Signature-Timestamp` + raw body. A request
 * that fails this is not from Discord and must get a 401 (Discord also sends
 * deliberately bad signatures to check the endpoint refuses them).
 */

/** Requests older than this are refused, so a captured one can't be replayed later. */
const MAX_AGE_SECONDS = 5 * 60

function hexToBytes(hex: string): Uint8Array<ArrayBuffer> | null {
  if (!/^(?:[0-9a-f]{2})+$/i.test(hex)) return null
  const bytes = new Uint8Array(new ArrayBuffer(hex.length / 2))
  for (let i = 0; i < bytes.length; i += 1) {
    bytes[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16)
  }
  return bytes
}

export async function verifyDiscordSignature(options: {
  publicKeyHex: string
  signatureHex: string | null
  timestamp: string | null
  body: string
  nowSeconds?: number
}): Promise<boolean> {
  const { publicKeyHex, signatureHex, timestamp, body } = options
  if (!publicKeyHex || !signatureHex || !timestamp) return false
  const sentAt = Number(timestamp)
  const now = options.nowSeconds ?? Math.floor(Date.now() / 1000)
  if (!Number.isFinite(sentAt) || Math.abs(now - sentAt) > MAX_AGE_SECONDS) {
    return false
  }
  const key = hexToBytes(publicKeyHex)
  const signature = hexToBytes(signatureHex)
  if (!key || key.length !== 32 || !signature || signature.length !== 64) {
    return false
  }
  try {
    const cryptoKey = await crypto.subtle.importKey(
      "raw",
      key,
      { name: "Ed25519" },
      false,
      ["verify"]
    )
    return await crypto.subtle.verify(
      { name: "Ed25519" },
      cryptoKey,
      signature,
      new TextEncoder().encode(timestamp + body)
    )
  } catch {
    return false
  }
}
