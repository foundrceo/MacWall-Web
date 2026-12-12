"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useMemo } from "react"

import { TrackedDownloadButton } from "@/components/analytics/tracked-marketing-buttons"
import { actionVariants } from "@/components/product/action"
import { macwallThankYouCopy as copy } from "@/lib/macwall-thank-you-copy"

/**
 * Open MacWall (with the key from `?key=` / `?license=` when present) and
 * Download for Mac (`download_click`, location "thank_you"), as on the
 * legacy thank-you page. `ThankYouActionsView` is the markup; the server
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
          className={actionVariants({ variant: "primary", size: "lg" })}
        >
          {copy.openAppCta}
        </Link>
        <TrackedDownloadButton
          href={copy.downloadHref}
          location="thank_you"
          className={actionVariants({ variant: "secondary", size: "lg" })}
        >
          {copy.downloadCta}
        </TrackedDownloadButton>
      </div>

      {licenseKey ? (
        <p className="mx-auto mt-5 max-w-[28rem] text-[14px] leading-[1.43] tracking-[-0.016em] text-ink-soft">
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
