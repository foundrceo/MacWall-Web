"use client"

import { useEffect, useState } from "react"

import { actionVariants } from "@/components/product/action"

import { UnsubscribeStatus, type UnsubscribeState } from "./unsubscribe-status"

/**
 * Redeems a valid unsubscribe link once the page runs in a browser. Without
 * JavaScript a button does the same.
 */
export function TrialUnsubscribe({ token }: { token: string }) {
  const [state, setState] = useState<UnsubscribeState>("pending")
  const endpoint = `/api/unsubscribe/trial?t=${encodeURIComponent(token)}`

  useEffect(() => {
    // keepalive: closing the tab right away still unsubscribes.
    fetch(endpoint, { method: "POST", keepalive: true })
      .then((response) => setState(response.ok ? "done" : "failed"))
      .catch(() => setState("failed"))
  }, [endpoint])

  return (
    <UnsubscribeStatus state={state} live>
      {state === "pending" ? (
        <noscript>
          <form method="post" action={`${endpoint}&page=1`}>
            <button type="submit" className={actionVariants({ size: "lg" })}>
              Unsubscribe
            </button>
          </form>
        </noscript>
      ) : null}
    </UnsubscribeStatus>
  )
}
