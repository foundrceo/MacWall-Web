"use client"

import { useState } from "react"

import { cn } from "@/lib/utils"

type Status = "idle" | "sending" | "sent" | "error"

/**
 * "Lost your key?": an email address or a Stripe receipt number in, the key
 * out by email to the address used at checkout. The reply never says whether
 * a purchase was found.
 */
export function ResendKeyForm({ className }: Readonly<{ className?: string }>) {
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState<Status>("idle")
  const [errorCode, setErrorCode] = useState("")

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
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
      const body = (await res.json().catch(() => null)) as { error?: string } | null
      setErrorCode(body?.error ?? "")
      setStatus("error")
    } catch {
      setErrorCode("")
      setStatus("error")
    }
  }

  if (status === "sent") {
    return (
      <p role="status" className={cn("text-foreground", className)}>
        If that matches a purchase, the key is on its way to the email used at
        checkout. Not there in a few minutes? Look in spam, or email us.
      </p>
    )
  }

  return (
    <div className={className}>
      <form
        onSubmit={(event) => void onSubmit(event)}
        className="flex flex-col gap-2 sm:flex-row"
      >
        <label htmlFor="resend-key-query" className="sr-only">
          Email you paid with, or receipt number
        </label>
        <input
          id="resend-key-query"
          type="text"
          required
          autoComplete="email"
          maxLength={254}
          placeholder="Email you paid with, or receipt #1234-5678"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            if (status === "error") setStatus("idle")
          }}
          className="h-11 w-full rounded-full bg-white/10 px-5 text-[15px] text-foreground placeholder:text-white/45 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
        />
        <button
          type="submit"
          disabled={status === "sending"}
          className="inline-flex h-11 shrink-0 items-center justify-center rounded-full bg-white px-5 text-[15px] font-medium text-black transition-colors hover:bg-white/90 disabled:opacity-70"
        >
          {status === "sending" ? "Sending…" : "Send my key"}
        </button>
      </form>
      {status === "error" ? (
        <p role="alert" className="mt-2 text-[13px] text-red-300">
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
