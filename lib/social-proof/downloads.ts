import "server-only"

import { cache } from "react"

import {
  getCatalogSupabaseAnonKey,
  getCatalogSupabaseOrigin,
} from "@/lib/env/catalog-supabase"
import snapshot from "@/lib/social-proof/downloads.json"
import { downloadsLabel } from "@/lib/social-proof/downloads-label"

/**
 * "63,000+", from the live count, so the number moves on by itself with each
 * thousand and no deploy. Read at most hourly. `downloads.json` (the number at
 * the last build, `scripts/sync-downloads.mjs`) stands in when the count can't
 * be read, and a lower count never wins over it.
 */
export const getDownloadsLabel = cache(async (): Promise<string> => {
  let total = snapshot.total
  try {
    const key = getCatalogSupabaseAnonKey()
    const response = await fetch(
      `${getCatalogSupabaseOrigin()}/rest/v1/rpc/macwall_download_total`,
      {
        headers: { apikey: key, Authorization: `Bearer ${key}` },
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(5000),
      }
    )
    const live = response.ok ? Number(await response.json()) : 0
    if (Number.isInteger(live)) total = Math.max(total, live)
  } catch {
    // The last build's number stands.
  }
  return downloadsLabel(total)
})
