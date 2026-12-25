/**
 * In-memory fixed-window rate limiter. State is per instance and lost on cold
 * start, so limits aren't global. Good enough as a cheap abuse brake; use
 * public-quota.ts where limits must hold across instances.
 */
type HitCounter = {
  count: number
  resetAt: number
}

export type RateLimitResult = {
  limited: boolean
  retryAfterSeconds: number
}

export function clientIpFromRequest(request: Request): string {
  return (
    // Cloudflare Workers: the visitor's IP as seen by Cloudflare's edge.
    request.headers.get("cf-connecting-ip")?.trim() ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    "unknown"
  )
}

/** Limiter key: an IPv6 client owns its whole /64, so count that, not the address. */
export function rateLimitIp(ip: string): string {
  if (!ip.includes(":") || ip.includes(".")) return ip
  const [head, tail] = ip.toLowerCase().split("::")
  const start = head ? head.split(":") : []
  const end = tail ? tail.split(":") : []
  const zeros = Array<string>(Math.max(0, 8 - start.length - end.length)).fill("0")
  const groups = tail === undefined ? start : [...start, ...zeros, ...end]
  const network = groups.slice(0, 4).map((group) => group.replace(/^0+(?=.)/, ""))
  return `${network.join(":")}::/64`
}

/** The returned check takes the visitor's IP. */
export function createInMemoryRateLimiter(options: {
  max: number
  windowMs: number
  maxKeys?: number
}) {
  const hits = new Map<string, HitCounter>()
  const maxKeys = options.maxKeys ?? 5000

  function pruneExpired(now: number) {
    for (const [key, entry] of hits) {
      if (entry.resetAt <= now) hits.delete(key)
    }
  }

  return function checkRateLimit(ip: string): RateLimitResult {
    const key = rateLimitIp(ip)
    const now = Date.now()
    if (hits.size > maxKeys) pruneExpired(now)
    if (hits.size > maxKeys) hits.clear()

    const entry = hits.get(key)
    if (!entry || entry.resetAt <= now) {
      hits.set(key, { count: 1, resetAt: now + options.windowMs })
      return { limited: false, retryAfterSeconds: 0 }
    }

    entry.count += 1
    return {
      limited: entry.count > options.max,
      retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    }
  }
}
