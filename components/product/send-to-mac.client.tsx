"use client"

import type { VariantProps } from "class-variance-authority"
import dynamic from "next/dynamic"
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react"

import { MacWallAppIcon } from "@/components/brand/app-icon"
import { trackSiteEventAfterPaint } from "@/lib/analytics/client"
import { macwall, macwallTrial } from "@/lib/macwall-site"
import { cn } from "@/lib/utils"

import { actionVariants } from "./action"
import { CloseIcon } from "./icons"

const loadSendToMacForm = () =>
  import("./send-to-mac-form.client").then((m) => m.SendToMacForm)

const SendToMacForm = dynamic(loadSendToMacForm, { ssr: false })

/** Reopens a sheet that is already in the page. */
const SHOW_EVENT = "macwall:send-to-mac"

/** Warm the form's chunk so the first tap doesn't wait on the network. */
export function preloadSendToMac() {
  loadSendToMacForm().catch(() => {
    // Offline or a stale deploy: opening retries the import.
  })
}

/**
 * The sheet both ways in share: the pill below and an arrival with `?send=1`
 * (send-on-arrival.client.tsx). Returns the opener and the dialog to render.
 * The page can't scroll while it is open, and what locked it before (the
 * phone menu sheet) keeps its lock after it closes.
 */
export function useSendToMacSheet({
  location,
  onClosed,
  ...form
}: {
  /** Analytics location for the open and for the form inside. */
  location: string
  /** After it closes: the pill takes the focus back. */
  onClosed?: () => void
  shareUrl?: string
  wallpaperName?: string
  wallpaperPath?: string
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const closed = useRef(onClosed)
  /** The sheet isn't in the page until it is first asked for. */
  const [mounted, setMounted] = useState(false)
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    closed.current = onClosed
  }, [onClosed])

  // First open: the dialog has just mounted, so show it and watch it close.
  useEffect(() => {
    const el = dialog.current
    if (!mounted || !el) return
    let overflowBefore = ""
    const lock = () => {
      overflowBefore = document.documentElement.style.overflow
      document.documentElement.style.overflow = "hidden"
    }
    const unlock = () => {
      document.documentElement.style.overflow = overflowBefore
    }
    const onClose = () => {
      if (el.open) return
      unlock()
      closed.current?.()
    }
    // Esc and Tab belong to this sheet, not to the menu it may sit in.
    const keepKeys = (event: KeyboardEvent) => event.stopPropagation()
    const show = () => {
      if (el.open) return
      lock()
      el.showModal()
    }
    el.addEventListener("close", onClose)
    el.addEventListener("keydown", keepKeys)
    el.addEventListener(SHOW_EVENT, show)
    show()
    return () => {
      el.removeEventListener("close", onClose)
      el.removeEventListener("keydown", keepKeys)
      el.removeEventListener(SHOW_EVENT, show)
      if (el.open) {
        unlock()
        el.close()
      }
    }
  }, [mounted])

  const open = useCallback(() => {
    setMounted(true)
    dialog.current?.dispatchEvent(new Event(SHOW_EVENT))
    trackSiteEventAfterPaint("cta_click", {
      location,
      action: "send_to_mac_open",
    })
  }, [location])

  const close = () => dialog.current?.close()
  // A click on the dim area around the panel closes it; clicks inside the
  // panel land on its children instead.
  const onBackdropClick = (event: MouseEvent<HTMLElement>) => {
    if (event.target === event.currentTarget) close()
  }

  const sheet = mounted ? (
    <dialog
      ref={dialog}
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onClick={onBackdropClick}
      className="m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-transparent p-0 backdrop:bg-black/45 backdrop:backdrop-blur-xl motion-safe:backdrop:transition-opacity motion-safe:backdrop:duration-300 starting:open:backdrop:opacity-0"
    >
      <div
        className="flex min-h-full items-center justify-center p-4"
        onClick={onBackdropClick}
      >
        <div className="relative w-full max-w-[25rem] rounded-tile bg-paper px-6 pt-10 pb-7 text-center font-system text-ink-strong transition-[opacity,translate] duration-500 ease-apple squircle motion-reduce:transition-none sm:px-8 starting:translate-y-6 starting:opacity-0">
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="absolute top-4 right-4 flex size-8 items-center justify-center rounded-full bg-paper-sunk text-ink-soft transition-colors duration-200 ease-apple hover:bg-line hover:text-ink-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action motion-reduce:transition-none"
          >
            <CloseIcon className="size-3.5" />
          </button>
          <MacWallAppIcon size={64} className="mx-auto" />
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
          <SendToMacForm {...form} location={location} className="mt-6" />
        </div>
      </div>
    </dialog>
  ) : null

  return { open, sheet }
}

/**
 * "Send to my Mac": a pill for visitors on phones and Windows that opens a
 * dialog where they email themselves the download link. The form's code
 * loads when the browser is idle while the pill is visible (or on hover,
 * focus, pointerdown), the open is tracked as `cta_click`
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
  const { open, sheet } = useSendToMacSheet({
    location,
    shareUrl,
    wallpaperName,
    wallpaperPath,
    onClosed: () => trigger.current?.focus(),
  })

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
          actionVariants({
            variant,
            size: size ?? (isTextLink ? "text" : "md"),
          }),
          className
        )}
      >
        {children}
      </button>

      {sheet}
    </>
  )
}
