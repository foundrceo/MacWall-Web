import { NextResponse } from "next/server"

import { inviteCountsUrl, parseInviteCounts } from "@/lib/discord/member-counts"

export const runtime = "nodejs"

/** Seconds the counts may be old: Discord is asked at most this often. */
const FRESH = 600

/**
 * How many people are in the MacWall server and how many are online, for the
 * Mac app's Home card. The app asks here instead of Discord, so Discord never
 * hears about people who only opened MacWall.
 */
export async function GET() {
  const counts = await fetch(inviteCountsUrl(), {
    next: { revalidate: FRESH },
    signal: AbortSignal.timeout(6000),
  })
    .then(async (response) => (response.ok ? parseInviteCounts(await response.json()) : null))
    .catch(() => null)
  if (!counts) {
    return NextResponse.json({ error: "unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } })
  }
  return NextResponse.json(counts, {
    headers: { "Cache-Control": `public, max-age=${FRESH}, s-maxage=${FRESH}` },
  })
}
