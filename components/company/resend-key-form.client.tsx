"use client"

import { useState, type FormEvent } from "react"

import { actionVariants } from "@/components/product/action"
import { cn } from "@/lib/utils"

type Status = "idle" | "sending" | "sent" | "error"

/**
 * "Lost your key?": an email address or a Stripe receipt number in, the key
 * out by email to the address used at checkout. The reply never says whether
 * a purchase was found.
 *
 * POST /api/license/send-key with `{ query }`.
 */
export function ResendKeyForm({ className }: { className?: string }) {
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState<Status>("idle")
  const [errorCode, setErrorCode] = useState("")
  const inputId = "resend-key-query"
  const errorId = `${inputId}-error`

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (status === "sending") return
    setStatus("sending")
    try {
      const res = await fetch("/api/license/send-key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      })
      if (res.ok) {
        setStatus("sent")
        return
      }
      const body = (await res.json().catch(() => null)) as {
        error?: string
      } | null
      setErrorCode(body?.error ?? "")
      setStatus("error")
    } catch {
      setErrorCode("")
      setStatus("error")
    }
  }

  if (status === "sent") {
    return (
      <p
        role="status"
        className={cn(
          "rounded-tile-sm bg-paper-alt px-5 py-4 font-system text-[17px] leading-[1.47] tracking-[-0.022em] text-ink-strong squircle",
          className
        )}
      >
        If that matches a purchase, the key is on its way to the email used at
        checkout. Not there in a few minutes? Look in spam, or email us.
      </p>
    )
  }

  const invalid = status === "error"

  return (
    <div className={cn("font-system", className)}>
      <form
        onSubmit={(event) => void onSubmit(event)}
        className="flex flex-col gap-3 sm:flex-row"
      >
        <label htmlFor={inputId} className="sr-only">
          Email you paid with, or receipt number
        </label>
        <input
          id={inputId}
          type="text"
          required
          autoComplete="email"
          maxLength={254}
          placeholder="Email you paid with, or receipt #1234-5678"
          value={query}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? errorId : undefined}
          onChange={(event) => {
            setQuery(event.target.value)
            if (status === "error") setStatus("idle")
          }}
          className={cn(
            "h-12 w-full min-w-0 rounded-full border bg-paper px-4 text-[17px] tracking-[-0.022em] text-ink-strong transition-[border-color,box-shadow] duration-200 ease-apple placeholder:text-ink-faint focus:outline-none focus-visible:border-action focus-visible:ring-4 focus-visible:ring-action/20",
            invalid ? "border-red-600" : "border-line"
          )}
        />
        <button
          type="submit"
          disabled={status === "sending"}
          className={cn(
            actionVariants({ variant: "primary", size: "lg" }),
            "h-12 shrink-0"
          )}
        >
          {status === "sending" ? "Sending…" : "Send my key"}
        </button>
      </form>
      {invalid ? (
        <p
          id={errorId}
          role="alert"
          className="mt-3 text-[14px] leading-[1.43] tracking-[-0.016em] text-red-700"
        >
          {errorCode === "invalid_query"
            ? "Enter the email you paid with, or the receipt number from Stripe."
            : errorCode === "rate_limited"
              ? "Too many tries. Try again in an hour."
              : "Couldn’t send it right now. Try again, or email us."}
        </p>
      ) : null}
    </div>
  )
}
