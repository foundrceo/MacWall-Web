"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useMemo } from "react"

import { TrackedDownloadButton } from "@/components/analytics/tracked-marketing-buttons"
import { actionVariants } from "@/components/product/action"
import { platformHideClass } from "@/components/product/on-platform"
import { SendToMacAction } from "@/components/product/send-to-mac.client"
import { macwallThankYouCopy as copy } from "@/lib/macwall-thank-you-copy"
import { cn } from "@/lib/utils"

/**
 * Open MacWall (with the key from `?key=` / `?license=` when present) and
 * Download for Mac (`download_click`, location "thank_you"), as on the
 * legacy thank-you page. Phones and PCs get Send to my Mac instead. `ThankYouActionsView` is the markup; the server
 * HTML renders it without a key until the URL has been read.
 */
export function ThankYouActionsView({ licenseKey }: { licenseKey: string | null }) {
  const openAppHref = licenseKey
    ? copy.openAppWithKeyHref(licenseKey)
    : copy.openAppHref

  return (
    <>
      <div className="flex flex-col items-center justify-center gap-x-4 gap-y-3 sm:flex-row">
        <Link
          href={openAppHref}
          className={cn(
            actionVariants({ variant: "primary", size: "lg" }),
            platformHideClass("mac")
          )}
        >
          {copy.openAppCta}
        </Link>
        <TrackedDownloadButton
          href={copy.downloadHref}
          location="thank_you"
          className={cn(
            actionVariants({ variant: "secondary", size: "lg" }),
            platformHideClass("mac")
          )}
        >
          {copy.downloadCta}
        </TrackedDownloadButton>
        {/* Neither works on a phone or a PC: email the download instead. */}
        <SendToMacAction
          location="thank_you"
          size="lg"
          className={platformHideClass("not-mac")}
        />
      </div>

      {licenseKey ? (
        <p
          className={cn(
            "mx-auto mt-5 max-w-[28rem] text-[14px] leading-[1.43] tracking-[-0.016em] text-ink-soft",
            platformHideClass("mac")
          )}
        >
          Your license is ready. Tap{" "}
          <strong className="font-semibold text-ink-strong">Open MacWall</strong>{" "}
          to activate Pro instantly.
        </p>
      ) : null}
    </>
  )
}

export function ThankYouActions() {
  const searchParams = useSearchParams()
  const licenseKey = useMemo(() => {
    const raw = searchParams.get("key") ?? searchParams.get("license")
    const trimmed = raw?.trim()
    return trimmed && trimmed.length > 0 ? trimmed : null
  }, [searchParams])

  return <ThankYouActionsView licenseKey={licenseKey} />
}
