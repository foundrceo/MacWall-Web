"use client"

import { Flag01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useId, useState, type FormEvent } from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  parseWallpaperReport,
  WALLPAPER_REPORT_DETAILS_MAX,
  WALLPAPER_REPORT_REASONS,
} from "@/lib/support/shared"
import { cn } from "@/lib/utils"

const ERRORS: Record<string, string> = {
  reason_required: "Choose what's wrong first.",
  details_required: "Add a few words about what's wrong.",
  invalid_email: "Check the email address.",
  rate_limited: "Too many reports from here. Try again later.",
}
const FALLBACK_ERROR = "Couldn't send the report. Try again."

/**
 * "Report wallpaper" on a detail page: a short form with a required reason,
 * sent to the support inbox. Replaces a mailto whose reason line was blank.
 */
export function WallpaperReportButton({
  wallpaperId,
  wallpaperName,
  className,
  iconClassName,
  iconSize,
  iconStroke,
}: Readonly<{
  wallpaperId: string
  wallpaperName: string
  className?: string
  iconClassName?: string
  iconSize: number
  iconStroke: number
}>) {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState("")
  const [details, setDetails] = useState("")
  const [email, setEmail] = useState("")
  const [website, setWebsite] = useState("")
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const detailsId = useId()
  const emailId = useId()

  function reset(nextOpen: boolean) {
    if (sending) return
    setOpen(nextOpen)
    if (!nextOpen) {
      setReason("")
      setDetails("")
      setEmail("")
      setError(null)
      setSent(false)
    }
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
        type="button"
        onClick={() => reset(true)}
        className={cn("text-left", className)}
      >
        <HugeiconsIcon
          icon={Flag01Icon}
          size={iconSize}
          strokeWidth={iconStroke}
          className={iconClassName}
          aria-hidden
        />
        Report wallpaper
      </button>

      <Dialog open={open} onOpenChange={reset}>
        <DialogContent className="sm:max-w-[440px]">
          {sent ? (
            <>
              <DialogHeader>
                <DialogTitle>Thanks for the report</DialogTitle>
                <DialogDescription>
                  We&apos;ll check “{wallpaperName}” and fix or remove it.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button type="button" onClick={() => reset(false)}>
                  Done
                </Button>
              </DialogFooter>
            </>
          ) : (
            <form onSubmit={submit} className="grid gap-5">
              <DialogHeader>
                <DialogTitle>Report this wallpaper</DialogTitle>
                <DialogDescription>
                  Tell us what&apos;s wrong with “{wallpaperName}”.
                </DialogDescription>
              </DialogHeader>

              <fieldset className="grid gap-2">
                <legend className="mb-2 text-sm font-medium">
                  What&apos;s wrong
                </legend>
                {WALLPAPER_REPORT_REASONS.map((option) => (
                  <label
                    key={option.id}
                    className="flex cursor-pointer items-center gap-2.5 text-sm"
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
                      className="size-4 accent-current"
                    />
                    {option.label}
                  </label>
                ))}
              </fieldset>

              <div className="grid gap-2">
                <label htmlFor={detailsId} className="text-sm font-medium">
                  Details{detailsNeeded ? "" : " (optional)"}
                </label>
                <Textarea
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
                  className="min-h-20"
                />
              </div>

              <div className="grid gap-2">
                <label htmlFor={emailId} className="text-sm font-medium">
                  Email (optional)
                </label>
                <Input
                  id={emailId}
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="So we can reply"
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
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              ) : null}

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  disabled={sending}
                  onClick={() => reset(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={sending}>
                  {sending ? "Sending…" : "Send report"}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
