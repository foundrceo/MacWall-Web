import type { Metadata } from "next"

import { parseTrialUnsubscribeToken } from "@/lib/email/trial-unsubscribe"

import { TrialUnsubscribe } from "./_components/trial-unsubscribe.client"
import { UnsubscribeStatus } from "./_components/unsubscribe-status"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Unsubscribe",
  robots: { index: false, follow: false },
}

/**
 * One-click unsubscribe from trial offers and reminders (the `?t=` token in
 * the email footer). Rendering only checks the token: mail scanners fetch
 * links too, so the browser redeems it with a POST. `?result=` is where the
 * form for browsers without JavaScript lands.
 */
export default async function TrialUnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ t?: string; result?: string }>
}) {
  const { t, result } = await searchParams
  if (result === "done" || result === "failed") {
    return <UnsubscribeStatus state={result} />
  }
  if (!t || !(await parseTrialUnsubscribeToken(t))) {
    return <UnsubscribeStatus state="invalid" />
  }
  return <TrialUnsubscribe token={t} />
}
