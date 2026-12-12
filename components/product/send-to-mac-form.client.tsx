"use client"

import { useId, useState, type FormEvent } from "react"

import {
  getAnalyticsSessionId,
  trackSiteEventAfterPaint,
  trackSiteEventClient,
} from "@/lib/analytics/client"
import { readMarketingAttribution } from "@/lib/analytics/marketing-attribution"
import { createMetaLeadEventId, trackMetaLead } from "@/lib/analytics/meta-client"
import { macwall } from "@/lib/macwall-site"
import { cn } from "@/lib/utils"

import { actionVariants } from "./action"

type Status = "idle" | "sending" | "sent" | "error"

/**
 * "Email me the link" for visitors who can't install MacWall on this device
 * (phones, Windows): POST /api/send-to-mac
 * with the session id, Meta lead id and UTM attribution; `cta_click`
 * events "email_link" and "send_link"; Meta Lead only after a real send;
 * a share-sheet / copy-link fallback.
 *
 * Props: location (analytics string), shareUrl? (what the share fallback
 * sends, /download by default), wallpaperName?, wallpaperPath?, className?
 */
export function SendToMacForm({
  location,
  shareUrl,
  wallpaperName,
  wallpaperPath,
  className,
}: Readonly<{
  location: string
  shareUrl?: string
  wallpaperName?: string
  wallpaperPath?: string
  className?: string
}>) {
  const inputId = useId()
  const [email, setEmail] = useState("")
  const [status, setStatus] = useState<Status>("idle")
  const [copied, setCopied] = useState(false)
  const [errorCode, setErrorCode] = useState("")

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (status === "sending") return
    setStatus("sending")
    trackSiteEventClient("cta_click", { location, action: "email_link" })
    const metaEventId = createMetaLeadEventId()
    const attribution = readMarketingAttribution()
    try {
      const res = await fetch("/api/send-to-mac", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          wallpaperName,
          wallpaperPath,
          sessionId: getAnalyticsSessionId(),
          metaEventId,
          utm_source: attribution.utm_source,
          utm_medium: attribution.utm_medium,
          utm_campaign: attribution.utm_campaign,
          utm_content: attribution.utm_content,
        }),
      })
      if (res.ok) {
        // Only after the email really sent, like the server copy.
        trackMetaLead(metaEventId)
        setStatus("sent")
      } else {
        const body = (await res.json().catch(() => null)) as {
          error?: string
        } | null
        setErrorCode(body?.error ?? "")
        setStatus("error")
      }
    } catch {
      setErrorCode("")
      setStatus("error")
    }
  }

  const onShare = async () => {
    trackSiteEventAfterPaint("cta_click", { location, action: "send_link" })
    const url = shareUrl ?? `${macwall.website}/download`
    const shareData: ShareData = {
      title: `${macwall.name} — ${macwall.tagline}`,
      text: `Get ${macwall.name} for your Mac`,
      url,
    }
    try {
      if (
        typeof navigator.share === "function" &&
        (!navigator.canShare || navigator.canShare(shareData))
      ) {
        await navigator.share(shareData)
        return
      }
      throw new Error("share-unavailable")
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return
      try {
        await navigator.clipboard.writeText(url)
        setCopied(true)
        window.setTimeout(() => setCopied(false), 2000)
      } catch {
        // Clipboard blocked: nothing else to do inline.
      }
    }
  }

  if (status === "sent") {
    return (
      <div
        role="status"
        className={cn(
          "w-full rounded-tile-sm bg-paper-alt px-5 py-4 text-center font-system squircle",
          className
        )}
      >
        <p className="text-[17px] leading-[1.29] font-semibold tracking-[-0.022em] text-ink-strong">
          Sent. Open it on your Mac.
        </p>
        <p className="mt-1 text-[14px] leading-[1.43] tracking-[-0.016em] text-ink-soft">
          Check {email}. Not there in a minute? Look in spam or promotions.
        </p>
      </div>
    )
  }

  return (
    <div className={cn("w-full font-system", className)}>
      <form
        onSubmit={(event) => void onSubmit(event)}
        className="flex w-full flex-col gap-2.5"
      >
        <label htmlFor={inputId} className="sr-only">
          Your email
        </label>
        <input
          id={inputId}
          type="email"
          required
          autoFocus
          autoComplete="email"
          inputMode="email"
          placeholder="Your email"
          value={email}
          aria-invalid={status === "error" || undefined}
          onChange={(event) => {
            setEmail(event.target.value)
            if (status === "error") setStatus("idle")
          }}
          className="h-12 w-full rounded-full border border-line bg-paper px-4 text-[17px] tracking-[-0.022em] text-ink-strong placeholder:text-ink-faint focus:border-action focus:outline-none focus-visible:ring-4 focus-visible:ring-action/20 aria-invalid:border-[#e30000]"
        />
        <button
          type="submit"
          disabled={status === "sending"}
          className={cn(actionVariants({ variant: "primary", size: "lg" }), "w-full")}
        >
          {status === "sending" ? "Sending…" : "Email me the link"}
        </button>
      </form>
      {status === "error" ? (
        <p
          role="alert"
          className="mt-2.5 text-center text-[14px] leading-[1.43] tracking-[-0.016em] text-[#e30000]"
        >
          {errorCode === "undeliverable"
            ? "That address can’t receive email. Check it for typos."
            : errorCode === "too_many"
              ? "We’ve already sent it a few times today. Check your inbox and spam."
              : "Couldn’t send it. Check the address or try again."}
        </p>
      ) : null}
      <button
        type="button"
        onClick={() => void onShare()}
        className="mx-auto mt-3 block rounded-sm text-center text-[14px] tracking-[-0.016em] text-link hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
        aria-live="polite"
      >
        {copied
          ? "Link copied. Open it on your Mac"
          : "Or share the link instead"}
      </button>
    </div>
  )
}
