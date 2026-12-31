"use client"

import { useId, useState } from "react"

import { Field, Spinner } from "@/components/admin/ui"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"

/** Same limit as `REMOVAL_REASON_MAX` in lib/admin/wallpapers.ts. */
const REASON_MAX = 500

/**
 * "Hide from catalog", with the reason that goes in the log. The words say
 * hide, not remove: the files, saved pages and old links are not taken down.
 */
export function RemoveWallpaperDialog({
  name,
  disabled,
  removing,
  onRemove,
}: Readonly<{
  name: string
  /** Unsaved edits: save or discard them first. */
  disabled: boolean
  removing: boolean
  onRemove: (reason: string) => Promise<void>
}>) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState("")

  async function confirm() {
    try {
      await onRemove(reason.trim())
      setOpen(false)
      setReason("")
    } catch {
      // The toast says why; the reason stays for another try.
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={disabled}
        onClick={() => setOpen(true)}
      >
        Hide from catalog…
      </Button>
      <p className="mt-2 text-[12px] text-ink-soft">
        {disabled
          ? "Save or discard your changes first."
          : "For a request from the rights holder or a person shown."}
      </p>
      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (!removing) setOpen(next)
        }}
      >
        <DialogContent showCloseButton={false} className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="pr-0">
              Hide “{name}” from the catalog?
            </DialogTitle>
            <DialogDescription>
              It comes off the list the site and the app load from, and the
              reason is logged. This is not a full takedown: saved pages and
              lists, old links, search results and Macs that have it can still
              show it, and its video and picture stay online at their direct
              addresses. The uploader isn’t told.
            </DialogDescription>
          </DialogHeader>
          <Field label="Reason" htmlFor={`${id}-reason`}>
            <Textarea
              id={`${id}-reason`}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              maxLength={REASON_MAX}
              placeholder="Rights holder asked by email"
              disabled={removing}
            />
          </Field>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setOpen(false)}
              disabled={removing}
            >
              Keep
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => void confirm()}
              disabled={removing || !reason.trim()}
            >
              {removing ? <Spinner className="size-3.5 text-current" /> : null}
              {removing ? "Hiding…" : "Hide"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
