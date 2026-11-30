"use client"

import { useCallback, useEffect, useState, type ReactNode } from "react"

import {
  Badge,
  EmptyState,
  Field,
  Notice,
  Segmented,
} from "@/components/admin/ui"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  formatBytes,
  formatDuration,
  formatRelativeTime,
} from "@/lib/admin/format"
import { WALLPAPER_CATEGORIES } from "@/lib/wallpaper-categories"
import type { WebsiteSubmission } from "@/lib/wallpapers/submission-types"

type Filter = "pending" | "approved" | "rejected"

type Media = { videoUrl: string; posterUrl: string }

export function WebsiteReviewPanel() {
  const [filter, setFilter] = useState<Filter>("pending")
  const [tick, setTick] = useState(0)
  const [rows, setRows] = useState<WebsiteSubmission[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const selected =
    rows?.find((row) => row.id === selectedId) ?? rows?.[0] ?? null
  const reload = useCallback(() => setTick((value) => value + 1), [])

  useEffect(() => {
    let cancelled = false
    void (async () => {
      const response = await fetch(
        `/api/admin/website-uploads?status=${filter}`
      )
      if (cancelled) return
      if (!response.ok) {
        setError("Couldn’t load website submissions.")
        setRows([])
        return
      }
      const body = (await response.json()) as { rows: WebsiteSubmission[] }
      setRows(body.rows)
      setError(null)
      setSelectedId((current) =>
        body.rows.some((row) => row.id === current)
          ? current
          : (body.rows[0]?.id ?? null)
      )
    })()
    return () => {
      cancelled = true
    }
  }, [filter, tick])

  return (
    <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
      <div className="flex min-w-0 flex-col gap-3">
        <Segmented
          label="Website submission status"
          value={filter}
          onChange={setFilter}
          options={[
            { value: "pending", label: "Pending" },
            { value: "approved", label: "Approved" },
            { value: "rejected", label: "Rejected" },
          ]}
        />
        {error ? <Notice tone="error">{error}</Notice> : null}
        {rows === null ? (
          <p className="text-sm text-muted-foreground">Loading submissions…</p>
        ) : rows.length === 0 ? (
          <EmptyState
            title="Nothing in this queue"
            description="Website uploads show up here as pending. Approving publishes them into the catalog."
          />
        ) : (
          <ul className="flex flex-col gap-2">
            {rows.map((row) => (
              <li key={row.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(row.id)}
                  className={`w-full rounded-xl border px-3 py-2 text-left ${
                    selected?.id === row.id
                      ? "border-foreground/30 bg-muted"
                      : "border-border bg-background hover:bg-muted/60"
                  }`}
                >
                  <span className="block truncate text-sm font-medium">
                    {row.title}
                  </span>
                  <span className="mt-1 block text-xs text-muted-foreground">
                    {row.category} · {formatRelativeTime(row.createdAt)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {selected ? (
        <ReviewDetail
          key={selected.id}
          submission={selected}
          onChanged={(status) => {
            if (status === "approved" || status === "rejected")
              setFilter(status)
            else reload()
          }}
        />
      ) : null}
    </div>
  )
}

function ReviewDetail({
  submission,
  onChanged,
}: Readonly<{
  submission: WebsiteSubmission
  onChanged: (status?: "approved" | "rejected") => void
}>) {
  const [title, setTitle] = useState(submission.title)
  const [category, setCategory] = useState(submission.category)
  const [tags, setTags] = useState(submission.tags.join(", "))
  const [notes, setNotes] = useState("")
  const [media, setMedia] = useState<Media | null>(null)
  const [busy, setBusy] = useState<"approve" | "reject" | "save" | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [catalogPath, setCatalogPath] = useState<string | null>(
    submission.catalogPath
  )
  const pending = submission.status === "pending"

  useEffect(() => {
    let cancelled = false
    void fetch(`/api/admin/website-uploads/${submission.id}/media`)
      .then(async (response) => {
        if (!response.ok) return
        const body = (await response.json()) as Media
        if (!cancelled) setMedia(body)
      })
      .catch(() => undefined)
    return () => {
      cancelled = true
    }
  }, [submission.id])

  async function save() {
    setBusy("save")
    setMessage(null)
    const response = await fetch(
      `/api/admin/website-uploads/${submission.id}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, category, tags: tags.split(",") }),
      }
    )
    setBusy(null)
    if (!response.ok) {
      setMessage("Couldn’t save those edits.")
      return
    }
    setMessage("Saved.")
    onChanged()
  }

  async function approve() {
    setBusy("approve")
    setMessage(null)
    const response = await fetch(
      `/api/admin/website-uploads/${submission.id}/approve`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, category, tags: tags.split(",") }),
      }
    )
    const body = (await response.json()) as {
      error?: string
      catalogPath?: string
    }
    setBusy(null)
    if (!response.ok) {
      setMessage(
        body.error === "r2_not_configured"
          ? "Catalog storage isn’t configured."
          : "Couldn’t approve this upload."
      )
      return
    }
    setCatalogPath(body.catalogPath ?? null)
    setMessage("Approved and published to the catalog.")
    onChanged("approved")
  }

  async function reject() {
    setBusy("reject")
    setMessage(null)
    const response = await fetch(
      `/api/admin/website-uploads/${submission.id}/reject`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviewNotes: notes }),
      }
    )
    setBusy(null)
    if (!response.ok) {
      setMessage("Add a short reason, then reject.")
      return
    }
    setMessage("Rejected.")
    onChanged("rejected")
  }

  return (
    <section className="flex min-w-0 flex-col gap-5">
      <div className="overflow-hidden rounded-2xl bg-black">
        {media ? (
          <video
            key={media.videoUrl}
            src={media.videoUrl}
            poster={media.posterUrl}
            controls
            playsInline
            className="aspect-video w-full bg-black"
          />
        ) : (
          <div className="flex aspect-video items-center justify-center text-sm text-white/60">
            Loading preview…
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Badge
          tone={
            pending
              ? "amber"
              : submission.status === "approved"
                ? "green"
                : "red"
          }
        >
          {submission.status}
        </Badge>
        {submission.ipFlags.map((flag) => (
          <Badge key={flag} tone="amber">
            {flag}
          </Badge>
        ))}
      </div>

      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        <Fact label="Email" value={submission.uploaderEmail} />
        <Fact label="Size" value={formatBytes(submission.fileSizeBytes)} />
        <Fact label="Resolution" value={submission.resolution} />
        <Fact
          label="Duration"
          value={formatDuration(submission.durationSeconds)}
        />
        <Fact label="Creator" value={submission.creatorName || "—"} />
        <Fact
          label="Credit"
          value={
            submission.creditUrl ? (
              <a
                href={submission.creditUrl}
                className="underline"
                target="_blank"
                rel="noreferrer"
              >
                {submission.creditUrl}
              </a>
            ) : (
              "—"
            )
          }
        />
      </dl>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name" htmlFor="website-upload-title">
          <Input
            id="website-upload-title"
            value={title}
            disabled={!pending || busy !== null}
            onChange={(event) => setTitle(event.target.value)}
          />
        </Field>
        <Field label="Category" htmlFor="website-upload-category">
          <select
            id="website-upload-category"
            value={category}
            disabled={!pending || busy !== null}
            onChange={(event) => setCategory(event.target.value)}
            className="h-8 w-full rounded-2xl border border-transparent bg-input/50 px-2.5 text-sm"
          >
            {WALLPAPER_CATEGORIES.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </Field>
        <Field
          label="Tags"
          htmlFor="website-upload-tags"
          className="sm:col-span-2"
          hint="Comma separated"
        >
          <Input
            id="website-upload-tags"
            value={tags}
            disabled={!pending || busy !== null}
            onChange={(event) => setTags(event.target.value)}
          />
        </Field>
      </div>

      {pending ? (
        <Field
          label="Rejection note"
          htmlFor="website-upload-notes"
          hint="Shown only in the admin record."
        >
          <textarea
            id="website-upload-notes"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            rows={3}
            className="w-full rounded-2xl border border-transparent bg-input/50 px-3 py-2 text-sm"
          />
        </Field>
      ) : submission.reviewNotes ? (
        <Notice>{submission.reviewNotes}</Notice>
      ) : null}

      {message ? (
        <Notice
          tone={
            message.startsWith("Could") ||
            message.startsWith("Add") ||
            message.startsWith("Catalog")
              ? "error"
              : "success"
          }
        >
          {message}
        </Notice>
      ) : null}
      {catalogPath && submission.status !== "pending" ? (
        <a href={catalogPath} className="text-sm underline">
          View in the catalog
        </a>
      ) : null}

      {pending ? (
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={busy !== null}
            onClick={() => void save()}
          >
            {busy === "save" ? "Saving…" : "Save edits"}
          </Button>
          <Button
            type="button"
            disabled={busy !== null}
            onClick={() => void approve()}
          >
            {busy === "approve" ? "Publishing…" : "Approve"}
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={busy !== null}
            onClick={() => void reject()}
          >
            {busy === "reject" ? "Rejecting…" : "Reject"}
          </Button>
        </div>
      ) : null}
    </section>
  )
}

function Fact({ label, value }: Readonly<{ label: string; value: ReactNode }>) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="truncate">{value}</dd>
    </div>
  )
}
