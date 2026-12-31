"use client"

import { useEffect, useState } from "react"

import { trackSiteEventAfterPaint } from "@/lib/analytics/client"
import { macwall } from "@/lib/macwall-site"
import { cn } from "@/lib/utils"

/**
 * The download page for a Mac, tagged so a later visit from the link shows up
 * as one (`utm_*` only: nothing about the person who shared it).
 */
export const MAC_DOWNLOAD_LINK = `${macwall.website}/download?utm_source=phone&utm_medium=mac_link`

/**
 * Copy or share a link to open later on a Mac. Tracked as `cta_click`
 * { location, action: "copy_link" | "send_link" }, once it really was copied
 * or shared.
 */
export function useMacLink({
  location,
  url = MAC_DOWNLOAD_LINK,
}: {
  location: string
  url?: string
}) {
  const [copied, setCopied] = useState(false)
  const [failed, setFailed] = useState(false)
  /** Known only in the browser; the server renders without Share. */
  const [canShare, setCanShare] = useState(false)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCanShare(typeof navigator.share === "function")
  }, [])

  useEffect(() => {
    if (!copied) return
    const id = window.setTimeout(() => setCopied(false), 2500)
    return () => window.clearTimeout(id)
  }, [copied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      trackSiteEventAfterPaint("cta_click", { location, action: "copy_link" })
      setFailed(false)
      setCopied(true)
    } catch {
      setFailed(true)
    }
  }

  const share = async () => {
    try {
      await navigator.share({
        title: macwall.name,
        text: `Get ${macwall.name} for your Mac`,
        url,
      })
      trackSiteEventAfterPaint("cta_click", { location, action: "send_link" })
    } catch (error) {
      // Closing the share sheet isn't a failure.
      if (error instanceof DOMException && error.name === "AbortError") return
      await copy()
    }
  }

  return { copied, failed, canShare, copy, share, url }
}

/** One text button: "Copy the link for your Mac", for phones and Windows. */
export function CopyMacLink({
  location,
  className,
}: {
  location: string
  className?: string
}) {
  const { copied, failed, copy } = useMacLink({ location })
  return (
    <button
      type="button"
      onClick={() => void copy()}
      className={cn(
        "relative rounded-sm font-system text-[14px] leading-[1.43] tracking-[-0.016em] text-link after:absolute after:-inset-x-3 after:-inset-y-3 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action on-dark:text-link-night",
        className
      )}
    >
      <span aria-live="polite">
        {copied
          ? "Copied. Open it on your Mac"
          : failed
            ? "On your Mac, go to macwall.app/download"
            : "Or copy the link for later"}
      </span>
    </button>
  )
}
