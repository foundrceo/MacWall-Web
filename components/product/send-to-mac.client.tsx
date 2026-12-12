"use client"

import type { VariantProps } from "class-variance-authority"
import dynamic from "next/dynamic"
import Image from "next/image"
import {
  useEffect,
  useId,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react"

import { trackSiteEventAfterPaint } from "@/lib/analytics/client"
import { macwall, macwallAppIconPath, macwallTrial } from "@/lib/macwall-site"
import { cn } from "@/lib/utils"

import { actionVariants } from "./action"
import { CloseIcon } from "./icons"

const loadSendToMacForm = () =>
  import("./send-to-mac-form.client").then((m) => m.SendToMacForm)

const SendToMacForm = dynamic(loadSendToMacForm, { ssr: false })

/** Warm the form's chunk so the first tap doesn't wait on the network. */
export function preloadSendToMac() {
  loadSendToMacForm().catch(() => {
    // Offline or a stale deploy: opening retries the import.
  })
}

/**
 * "Send to my Mac": a pill for visitors on phones and Windows that opens a
 * dialog where they email themselves the download link. The form's code loads when the browser is idle while the pill is visible
 * (or on hover, focus, pointerdown), the open is tracked as `cta_click`
 * { location, action: "send_to_mac_open" } after paint, and the form posts
 * to /api/send-to-mac. Restyled as an Action pill + a native <dialog>.
 *
 * Usually rendered by GetMacWall (get-macwall.tsx), which shows it only to
 * non-Mac visitors.
 *
 * Props: location (analytics), variant/size (Action look, default primary
 * md), className, children (label, default "Send to my Mac"), shareUrl?,
 * wallpaperName?, wallpaperPath? (passed to the form).
 */
export function SendToMacAction({
  location,
  variant = "primary",
  size = "md",
  className,
  children = "Send to my Mac",
  shareUrl,
  wallpaperName,
  wallpaperPath,
}: VariantProps<typeof actionVariants> & {
  location: string
  className?: string
  children?: ReactNode
  shareUrl?: string
  wallpaperName?: string
  wallpaperPath?: string
}) {
  const trigger = useRef<HTMLButtonElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const [hasOpened, setHasOpened] = useState(false)
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    const button = trigger.current
    // The hidden half of a platform switch has no boxes: don't preload.
    if (!button || button.getClientRects().length === 0) return
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(preloadSendToMac, { timeout: 5000 })
      return () => window.cancelIdleCallback(id)
    }
    const id = window.setTimeout(preloadSendToMac, 2500)
    return () => window.clearTimeout(id)
  }, [])

  useEffect(() => {
    const el = dialog.current
    if (!el) return
    const onClose = () => {
      document.documentElement.style.removeProperty("overflow")
      trigger.current?.focus()
    }
    el.addEventListener("close", onClose)
    return () => {
      el.removeEventListener("close", onClose)
      document.documentElement.style.removeProperty("overflow")
    }
  }, [])

  const open = () => {
    setHasOpened(true)
    document.documentElement.style.overflow = "hidden"
    dialog.current?.showModal()
    trackSiteEventAfterPaint("cta_click", {
      location,
      action: "send_to_mac_open",
    })
  }
  const close = () => dialog.current?.close()
  // A click on the dim area around the panel closes it; clicks inside the
  // panel land on its children instead.
  const onBackdropClick = (event: MouseEvent<HTMLElement>) => {
    if (event.target === event.currentTarget) close()
  }

  const isTextLink = variant === "link" || variant === "link-night"

  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-haspopup="dialog"
        onPointerDown={preloadSendToMac}
        onPointerEnter={preloadSendToMac}
        onFocus={preloadSendToMac}
        onClick={open}
        className={cn(
          actionVariants({ variant, size: size ?? (isTextLink ? "text" : "md") }),
          className
        )}
      >
        {children}
      </button>

      <dialog
        ref={dialog}
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        onClick={onBackdropClick}
        className="m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-transparent p-0 backdrop:bg-black/45 backdrop:backdrop-blur-xl motion-safe:backdrop:transition-opacity motion-safe:backdrop:duration-300 starting:open:backdrop:opacity-0"
      >
        <div className="flex min-h-full items-center justify-center p-4" onClick={onBackdropClick}>
          <div className="relative w-full max-w-[25rem] rounded-tile bg-paper px-6 pt-10 pb-7 text-center font-system text-ink-strong squircle transition-[opacity,translate] duration-500 ease-apple motion-reduce:transition-none sm:px-8 starting:translate-y-6 starting:opacity-0">
            <button
              type="button"
              onClick={close}
              aria-label="Close"
              className="absolute top-4 right-4 flex size-8 items-center justify-center rounded-full bg-paper-sunk text-ink-soft transition-colors duration-200 ease-apple hover:bg-line hover:text-ink-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action motion-reduce:transition-none"
            >
              <CloseIcon className="size-3.5" />
            </button>
            <Image
              src={macwallAppIconPath}
              alt=""
              width={64}
              height={64}
              className="mx-auto size-16 rounded-[22.37%]"
            />
            <h2
              id={titleId}
              className="mt-4 text-[24px] leading-[1.17] font-semibold tracking-[0.009em] text-balance"
            >
              Send {macwall.name} to your Mac
            </h2>
            <p
              id={descriptionId}
              className="mx-auto mt-2 max-w-[30ch] text-[15px] leading-[1.4] tracking-[-0.016em] text-pretty text-ink-soft"
            >
              We&rsquo;ll email you the download link. Open it on your Mac to
              install. Free for {macwallTrial.hours} hours.
            </p>
            {hasOpened ? (
              <SendToMacForm
                location={location}
                shareUrl={shareUrl}
                wallpaperName={wallpaperName}
                wallpaperPath={wallpaperPath}
                className="mt-6"
              />
            ) : null}
          </div>
        </div>
      </dialog>
    </>
  )
}
