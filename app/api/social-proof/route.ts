import { getDownloadsLabel } from "@/lib/social-proof/downloads"
import type { SocialProofFeed } from "@/lib/social-proof/feed"

export const dynamic = "force-static"
export const revalidate = 3600

/**
 * Public social proof: the downloads line and nothing else. Purchases,
 * license counts and buyer countries are never exposed here.
 */
export async function GET(): Promise<Response> {
  const feed: SocialProofFeed = {
    downloadsLine: `${await getDownloadsLabel()} downloads`,
  }
  return Response.json(feed)
}
