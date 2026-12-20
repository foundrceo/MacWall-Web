"use client"

import { useEffect, useMemo } from "react"
import { useSearchParams } from "next/navigation"

import { macwallLicenseActivationDeepLink } from "@/lib/macwall-site"
import { canOpenMacApp } from "@/lib/visitor-platform"

/**
 * After Stripe success redirect, auto-open MacWall with the license key so buyers
 * skip manual paste. Macs only: a phone can't open the link. Falls back to the visible CTA if the app is not installed.
 */
export function ThankYouDeepLinkRedirect() {
  const searchParams = useSearchParams()

  const licenseKey = useMemo(() => {
    const raw = searchParams.get("key") ?? searchParams.get("license")
    const trimmed = raw?.trim()
    return trimmed && trimmed.length > 0 ? trimmed : null
  }, [searchParams])

  useEffect(() => {
    if (!licenseKey || !canOpenMacApp()) return

    const deepLink = macwallLicenseActivationDeepLink(licenseKey)
    window.location.href = deepLink
  }, [licenseKey])

  return null
}
