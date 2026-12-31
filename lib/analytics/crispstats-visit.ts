import {
  CRISPSTATS_VISIT_COOKIE,
  forgetCrispstatsVid,
  loadCrispstatsVisitorId,
} from "@/lib/analytics/crispstats"
import { adPixelState } from "@/lib/consent/consent-client"

const MAX_AGE_SEC = 60 * 60 * 24 * 30

function isRemembered(): boolean {
  return document.cookie
    .split(";")
    .some((part) => part.trim().startsWith(`${CRISPSTATS_VISIT_COOKIE}=`))
}

/**
 * Remember the visit a download came from, for a purchase made later. The
 * anonymous id changes every day, and most people buy from inside the App
 * days after they downloaded it: without this the sale cannot be tied to the
 * visit that led to it. The App opens checkout in the same browser, where the
 * create-session route reads the cookie.
 *
 * Only with consent, like the ad click ids. An earlier visit is kept: the
 * first download is the one that counts. Never throws.
 */
export async function rememberCrispstatsVisit(): Promise<void> {
  try {
    if (adPixelState() !== "allowed" || isRemembered()) return
    const id = await loadCrispstatsVisitorId()
    // Consent may have been taken back, or another click been faster, while waiting.
    if (!id || adPixelState() !== "allowed" || isRemembered()) return
    const secure = window.location.protocol === "https:" ? "; Secure" : ""
    document.cookie = `${CRISPSTATS_VISIT_COOKIE}=${id}; Path=/; Max-Age=${MAX_AGE_SEC}; SameSite=Lax${secure}`
  } catch {
    // Analytics must never break a download.
  }
}

/** Forget the visit once consent is taken back. */
export function syncCrispstatsVisitConsent(): void {
  if (adPixelState() === "allowed") return
  forgetCrispstatsVid()
  if (!isRemembered()) return
  document.cookie = `${CRISPSTATS_VISIT_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`
}
