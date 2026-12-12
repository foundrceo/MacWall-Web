import type { Metadata } from "next"

import { StatusPage } from "@/components/commerce/status-page"
import { StatusGlyph } from "@/components/commerce/status-marks"
import { Action } from "@/components/product/action"
import { unsubscribeTrialEmailByToken } from "@/lib/email/trial-unsubscribe"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Unsubscribe",
  robots: { index: false, follow: false },
}

/**
 * One-click unsubscribe from trial offers and reminders (the `?t=` token in
 * the email footer). The token is redeemed on the server as the page renders;
 * the page only reports the outcome, in the status layout.
 */
export default async function TrialUnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ t?: string }>
}) {
  const { t } = await searchParams
  const result = await unsubscribeTrialEmailByToken(t)

  const title = result.ok
    ? "Unsubscribed"
    : result.error === "update_failed"
      ? "Could not unsubscribe"
      : "Invalid unsubscribe link"

  const body = result.ok
    ? "You will not get more MacWall offers or reminders at this address. Receipts and license emails still arrive."
    : result.error === "update_failed"
      ? "Try the link again, or email support@macwall.app."
      : "That link is missing or expired. If mail keeps arriving, write to support@macwall.app."

  return (
    <StatusPage
      mark={<StatusGlyph kind={result.ok ? "mail" : "warning"} />}
      title={title}
      actions={
        <Action href="/" variant="link" chevron>
          Go to macwall.app
        </Action>
      }
    >
      <p>{body}</p>
    </StatusPage>
  )
}
