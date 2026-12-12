"use client"

import { useState } from "react"

import { actionVariants } from "@/components/product/action"
import { cn } from "@/lib/utils"

import { CheckIcon, ShareIcon } from "./icons"

/**
 * "Share" on a wallpaper page, the legacy WallpaperShareButton's logic in
 * the new look: copy the absolute URL to the clipboard ("Copied" for 1.8 s);
 * if the clipboard is refused, fall back to the system share sheet.
 */
export function ShareButton({
  url,
  title,
  className,
}: {
  url: string
  title: string
  className?: string
}) {
  const [copied, setCopied] = useState(false)
  const [busy, setBusy] = useState(false)

  const onShare = async () => {
    if (busy) return
    setBusy(true)

    const absoluteUrl = (() => {
      try {
        return new URL(url, window.location.origin).toString()
      } catch {
        return url
      }
    })()

    try {
      await navigator.clipboard.writeText(absoluteUrl)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      const shareData: ShareData = { url: absoluteUrl }
      try {
        if (
          typeof navigator !== "undefined" &&
          typeof navigator.share === "function" &&
          (!navigator.canShare || navigator.canShare(shareData))
        ) {
          await navigator.share(shareData)
        }
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return
        }
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => void onShare()}
      aria-label={copied ? "Link copied to clipboard" : `Share ${title}`}
      aria-live="polite"
      className={cn(
        actionVariants({ variant: "secondary", size: "lg" }),
        "min-w-[8.5rem] gap-2",
        className
      )}
    >
      {copied ? (
        <CheckIcon className="size-[18px]" />
      ) : (
        <ShareIcon className="size-[18px]" />
      )}
      {copied ? "Copied" : "Share"}
    </button>
  )
}
