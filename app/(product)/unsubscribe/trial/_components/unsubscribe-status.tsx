import type { ReactNode } from "react"

import { StatusPage } from "@/components/commerce/status-page"
import { StatusGlyph } from "@/components/commerce/status-marks"
import { Action } from "@/components/product/action"

export type UnsubscribeState = "pending" | "done" | "failed" | "invalid"

const COPY: Record<UnsubscribeState, { title: string; body?: string }> = {
  pending: { title: "Unsubscribe" },
  done: {
    title: "Unsubscribed",
    body: "You will not get more MacWall offers or reminders at this address. Receipts and license emails still arrive.",
  },
  failed: {
    title: "Could not unsubscribe",
    body: "Try the link again, or email support@macwall.app.",
  },
  invalid: {
    title: "Invalid unsubscribe link",
    body: "That link is missing or expired. If mail keeps arriving, write to support@macwall.app.",
  },
}

/** The unsubscribe page in one of its states; `children` lead the actions. */
export function UnsubscribeStatus({
  state,
  live,
  children,
}: {
  state: UnsubscribeState
  live?: boolean
  children?: ReactNode
}) {
  const { title, body } = COPY[state]
  const ok = state === "pending" || state === "done"
  return (
    <StatusPage
      mark={<StatusGlyph kind={ok ? "mail" : "warning"} />}
      title={title}
      live={live}
      actions={
        <>
          {children}
          <Action href="/" variant="link" chevron>
            Go to macwall.app
          </Action>
        </>
      }
    >
      {body ? <p>{body}</p> : null}
    </StatusPage>
  )
}
