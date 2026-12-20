"use client"

import { useEffect } from "react"

import { useSendToMacSheet } from "@/components/product/send-to-mac.client"
import { isBotUserAgent } from "@/lib/analytics/bot-user-agent"
import { arrivedToSend, withoutSendParam } from "@/lib/send-to-mac-arrival"

/**
 * Opens the "Send to my Mac" sheet for a visitor `/download/latest` turned
 * away: phones and Windows can't open a .dmg, so it sends them home with
 * `?send=1` (app/download/latest/route.ts). Without this they asked for a
 * download and got the top of the home page. The parameter leaves the
 * address once the sheet closes, so a reload or Back doesn't reopen it.
 */
export function SendOnArrival() {
  const { open, sheet } = useSendToMacSheet({
    location: "send_arrival",
    onClosed: () =>
      window.history.replaceState(
        window.history.state,
        "",
        withoutSendParam(window.location.href)
      ),
  })

  useEffect(() => {
    // Crawlers follow the same redirect; they get the page, not the sheet.
    if (
      arrivedToSend(window.location.search) &&
      !isBotUserAgent(navigator.userAgent)
    ) {
      open()
    }
  }, [open])

  return sheet
}
