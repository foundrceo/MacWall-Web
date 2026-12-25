"use client"

import { useEffect, useState } from "react"

import { afterPageLoadIdle } from "@/lib/deferred-media"
import { INSTALL_GUIDE_EVENT } from "@/lib/install-guide-event"

const load = () => import("./install-guide.client")

// Together about 20 seconds: a slow connection can wait that long for the DMG.
const RETRY_MS = 500
const RETRIES = 40

type Guide = Awaited<ReturnType<typeof load>>["InstallGuide"]

/**
 * Loads the install guide when a Mac visitor starts the download, so the other
 * pages carry neither its markup nor its script. Macs fetch it once the page
 * has loaded, so the click rarely waits for the network.
 */
export function InstallGuideMount() {
  const [Guide, setGuide] = useState<Guide | null>(null)

  useEffect(() => {
    // Once mounted, the guide listens for itself.
    if (Guide) return
    let gone = false
    let retry: number | undefined
    const show = async () => {
      const { InstallGuide } = await load()
      if (!gone) setGuide(() => InstallGuide)
    }
    const open = (left = RETRIES) => {
      // The click also starts the download, and Safari refuses every import
      // until its server answers: keep trying until then.
      show().catch(() => {
        if (gone || left === 0) return
        window.clearTimeout(retry)
        retry = window.setTimeout(() => open(left - 1), RETRY_MS)
      })
    }
    const onDownload = () => open()
    window.addEventListener(INSTALL_GUIDE_EVENT, onDownload)
    const cancelWarm =
      document.documentElement.dataset.platform === "mac"
        ? afterPageLoadIdle(() => load().catch(() => {}))
        : undefined
    return () => {
      gone = true
      window.removeEventListener(INSTALL_GUIDE_EVENT, onDownload)
      cancelWarm?.()
      window.clearTimeout(retry)
    }
  }, [Guide])

  return Guide ? <Guide openOnMount /> : null
}
