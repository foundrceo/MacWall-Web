"use client"

import { useEffect, useId, useRef, useState, type FormEvent, type MouseEvent } from "react"

import { actionVariants } from "@/components/product/action"
import { CloseIcon } from "@/components/product/icons"
import {
  parseWallpaperReport,
  WALLPAPER_REPORT_DETAILS_MAX,
  WALLPAPER_REPORT_REASONS,
} from "@/lib/support/shared"
import { cn } from "@/lib/utils"

import { FlagIcon } from "./icons"

const ERRORS: Record<string, string> = {
  reason_required: "Choose what's wrong first.",
  details_required: "Add a few words about what's wrong.",
  invalid_email: "Check the email address.",
  rate_limited: "Too many reports from here. Try again later.",
}
const FALLBACK_ERROR = "Couldn't send the report. Try again."

const fieldClass =
  "w-full rounded-full border border-line bg-paper px-5 py-3 text-[17px] leading-[1.24] tracking-[-0.022em] text-ink-strong placeholder:text-ink-faint focus:border-action focus:outline-none focus-visible:ring-4 focus-visible:ring-action/20"

/**
 * "Report wallpaper": a form (POST /api/wallpapers/report, with validation,
 * a honeypot and error copy) in a native <dialog> styled like the product
 * pages' dialogs.
 */
export function ReportButton({
  wallpaperId,
  wallpaperName,
  className,
}: {
  wallpaperId: string
  wallpaperName: string
  className?: string
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const [reason, setReason] = useState("")
  const [details, setDetails] = useState("")
  const [email, setEmail] = useState("")
  const [website, setWebsite] = useState("")
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const titleId = useId()
  const detailsId = useId()
  const emailId = useId()
  const sendingRef = useRef(false)

  useEffect(() => {
    sendingRef.current = sending
  }, [sending])

  useEffect(() => {
    const el = dialog.current
    if (!el) return
    const onClose = () => {
      document.documentElement.style.removeProperty("overflow")
      setReason("")
      setDetails("")
      setEmail("")
      setError(null)
      setSent(false)
      trigger.current?.focus()
    }
    // Esc while a report is sending would lose its result: keep it open.
    const onCancel = (event: Event) => {
      if (sendingRef.current) event.preventDefault()
    }
    el.addEventListener("close", onClose)
    el.addEventListener("cancel", onCancel)
    return () => {
      el.removeEventListener("close", onClose)
      el.removeEventListener("cancel", onCancel)
      document.documentElement.style.removeProperty("overflow")
    }
  }, [])

  const open = () => {
    document.documentElement.style.overflow = "hidden"
    dialog.current?.showModal()
  }
  const close = () => {
    if (sending) return
    dialog.current?.close()
  }
  const onBackdropClick = (event: MouseEvent<HTMLElement>) => {
    if (event.target === event.currentTarget) close()
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (sending) return
    const checked = parseWallpaperReport({ reason, details, email })
    if (!checked.ok) {
      setError(ERRORS[checked.error] ?? FALLBACK_ERROR)
      return
    }
    setSending(true)
    setError(null)
    try {
      const res = await fetch("/api/wallpapers/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          wallpaperId,
          reason,
          details,
          email,
          website,
        }),
      })
      const data = (await res.json().catch(() => ({}))) as { error?: string }
      if (!res.ok) {
        setError(ERRORS[data.error ?? ""] ?? FALLBACK_ERROR)
        return
      }
      setSent(true)
    } catch {
      setError(FALLBACK_ERROR)
    } finally {
      setSending(false)
    }
  }

  const detailsNeeded = reason === "other" || reason === "copyright"

  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-haspopup="dialog"
        onClick={open}
        className={cn(
          actionVariants({ variant: "link", size: "text" }),
          "gap-1.5 text-[14px] tracking-[-0.016em]",
          className
        )}
      >
        <FlagIcon className="size-[15px]" />
        Report wallpaper
      </button>

      <dialog
        ref={dialog}
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={onBackdropClick}
        className="m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-transparent p-0 backdrop:bg-black/45 backdrop:backdrop-blur-xl motion-safe:backdrop:transition-opacity motion-safe:backdrop:duration-300 starting:open:backdrop:opacity-0"
      >
        <div
          className="flex min-h-full items-center justify-center p-4"
          onClick={onBackdropClick}
        >
          <div className="relative w-full max-w-[28rem] rounded-tile bg-paper px-6 pt-10 pb-7 font-system text-ink-strong squircle transition-[opacity,translate] duration-500 ease-apple motion-reduce:transition-none sm:px-8 starting:translate-y-6 starting:opacity-0">
            <button
              type="button"
              onClick={close}
              disabled={sending}
              aria-label="Close"
              className="absolute top-4 right-4 flex size-8 items-center justify-center rounded-full bg-paper-sunk text-ink-soft transition-colors duration-200 ease-apple hover:bg-line hover:text-ink-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action disabled:opacity-40 motion-reduce:transition-none"
            >
              <CloseIcon className="size-3.5" />
            </button>

            {sent ? (
              <div className="text-center">
                <h2
                  id={titleId}
                  className="text-[24px] leading-[1.17] font-semibold tracking-[0.009em] text-balance"
                >
                  Thanks for the report
                </h2>
                <p className="mx-auto mt-2 max-w-[32ch] text-[15px] leading-[1.4] tracking-[-0.016em] text-pretty text-ink-soft">
                  We&apos;ll check “{wallpaperName}” and fix or remove it.
                </p>
                <button
                  type="button"
                  onClick={close}
                  className={cn(
                    actionVariants({ variant: "primary", size: "lg" }),
                    "mt-6"
                  )}
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="grid gap-6">
                <div>
                  <h2
                    id={titleId}
                    className="text-[24px] leading-[1.17] font-semibold tracking-[0.009em] text-balance"
                  >
                    Report this wallpaper
                  </h2>
                  <p className="mt-2 text-[15px] leading-[1.4] tracking-[-0.016em] text-pretty text-ink-soft">
                    Tell us what&apos;s wrong with “{wallpaperName}”.
                  </p>
                </div>

                <fieldset>
                  <legend className="mb-3 text-[14px] font-semibold tracking-[-0.016em]">
                    What&apos;s wrong
                  </legend>
                  <div className="overflow-hidden rounded-[12px] border border-line">
                    {WALLPAPER_REPORT_REASONS.map((option) => (
                      <label
                        key={option.id}
                        className="flex cursor-pointer items-center gap-3 border-t border-line px-4 py-3 text-[17px] tracking-[-0.022em] first:border-t-0 has-checked:bg-paper-alt"
                      >
                        <input
                          type="radio"
                          name="report-reason"
                          value={option.id}
                          checked={reason === option.id}
                          onChange={() => {
                            setReason(option.id)
                            setError(null)
                          }}
                          required
                          className="size-[18px] accent-action"
                        />
                        {option.label}
                      </label>
                    ))}
                  </div>
                </fieldset>

                <div className="grid gap-2">
                  <label
                    htmlFor={detailsId}
                    className="text-[14px] font-semibold tracking-[-0.016em]"
                  >
                    Details{detailsNeeded ? "" : " (optional)"}
                  </label>
                  <textarea
                    id={detailsId}
                    value={details}
                    onChange={(event) => setDetails(event.target.value)}
                    maxLength={WALLPAPER_REPORT_DETAILS_MAX}
                    required={detailsNeeded}
                    placeholder={
                      reason === "copyright"
                        ? "Who owns it, and a link if you have one"
                        : "What did you see?"
                    }
                    className={cn(fieldClass, "min-h-24 resize-y rounded-[22px]")}
                  />
                </div>

                <div className="grid gap-2">
                  <label
                    htmlFor={emailId}
                    className="text-[14px] font-semibold tracking-[-0.016em]"
                  >
                    Email (optional)
                  </label>
                  <input
                    id={emailId}
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="So we can reply"
                    className={fieldClass}
                  />
                </div>

                {/* Hidden from people; bots fill it in. */}
                <input
                  type="text"
                  name="website"
                  value={website}
                  onChange={(event) => setWebsite(event.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden
                  className="hidden"
                />

                {error ? (
                  <p role="alert" className="text-[14px] leading-[1.43] tracking-[-0.016em] text-[#e30000]">
                    {error}
                  </p>
                ) : null}

                <div className="flex flex-wrap items-center justify-end gap-x-6 gap-y-3">
                  <button
                    type="button"
                    disabled={sending}
                    onClick={close}
                    className={actionVariants({ variant: "link", size: "text" })}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={sending}
                    className={actionVariants({ variant: "primary", size: "lg" })}
                  >
                    {sending ? "Sending…" : "Send report"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </dialog>
    </>
  )
}
