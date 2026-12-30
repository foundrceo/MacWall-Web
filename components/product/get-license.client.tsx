"use client"

import type { VariantProps } from "class-variance-authority"
import dynamic from "next/dynamic"
import { useRef, useState, type MouseEvent, type ReactNode } from "react"

import { trackSiteEventAfterPaint } from "@/lib/analytics/client"
import { cn } from "@/lib/utils"

import { actionVariants } from "./action"

const loadProModal = () =>
  import("./pro-modal.client").then((m) => m.ProModal)

const ProModal = dynamic(loadProModal, { ssr: false })

/** Warm the popup's chunk on intent, so the first open is instant. */
function preloadProModal() {
  loadProModal().catch(() => {
    // Offline or a stale deploy: opening retries the import.
  })
}

/**
 * "Get License": opens the license popup (pro-modal.client.tsx). Its code
 * downloads on intent, not with the page. No checkout session exists until
 * Get Pro is pressed inside. A link to the plans underneath, so it still
 * works before scripts load and in a new tab.
 *
 *   location           the open, tracked as `cta_click`
 *                      { location, action: "pro_modal_open" }
 *   checkoutLocation   Get Pro inside the popup (`pricing_click`)
 */
export function GetLicenseButton({
  location,
  checkoutLocation,
  variant = "primary",
  size = "md",
  className,
  children = "Get License",
}: VariantProps<typeof actionVariants> & {
  location: string
  checkoutLocation: string
  className?: string
  children?: ReactNode
}) {
  const trigger = useRef<HTMLAnchorElement>(null)
  const [open, setOpen] = useState(false)
  /** Stays mounted after the first open, so closing can animate. */
  const [mounted, setMounted] = useState(false)

  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    setMounted(true)
    setOpen(true)
    trackSiteEventAfterPaint("cta_click", { location, action: "pro_modal_open" })
  }

  return (
    <>
      <a
        ref={trigger}
        href="/pricing#plans"
        aria-haspopup="dialog"
        onPointerEnter={preloadProModal}
        onPointerDown={preloadProModal}
        onFocus={preloadProModal}
        onClick={onClick}
        className={cn(actionVariants({ variant, size }), className)}
      >
        {children}
      </a>
      {mounted ? (
        <ProModal
          open={open}
          onOpenChange={setOpen}
          onClosed={() => trigger.current?.focus({ preventScroll: true })}
          checkoutLocation={checkoutLocation}
        />
      ) : null}
    </>
  )
}
