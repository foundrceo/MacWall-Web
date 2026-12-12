"use client"

import { useEffect } from "react"

import { Action, actionVariants } from "@/components/product/action"
import { StatusPage } from "@/components/site/status-page"

/**
 * Route error boundary. Next 16.3 passes `retry` (re-fetch and re-render);
 * vinext passes `reset`. Either works; a reload is the last resort.
 */
export default function RouteError({
  error,
  retry,
  reset,
}: Readonly<{
  error: Error & { digest?: string }
  retry?: () => void
  reset?: () => void
}>) {
  useEffect(() => {
    console.error(error)
  }, [error])

  const tryAgain = () => {
    const recover = retry ?? reset
    if (recover) recover()
    else window.location.reload()
  }

  return (
    <StatusPage
      title="Something went wrong."
      intro={
        <>
          An unexpected error stopped this page. Try again in a moment.
          {error.digest ? (
            <span className="mt-2 block text-fine text-ink-faint tabular-nums">
              Reference: {error.digest}
            </span>
          ) : null}
        </>
      }
      actions={
        <>
          <button
            type="button"
            onClick={tryAgain}
            className={actionVariants({ size: "lg" })}
          >
            Try again
          </button>
          <Action href="/" variant="link" chevron>
            Go to the home page
          </Action>
        </>
      }
    />
  )
}
