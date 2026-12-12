"use client"

/**
 * Website uploads: submissions from the public upload form. A status list on
 * the left, the open submission with its editable metadata on the right.
 */

import { ArrowUpRight, ChevronsUpDown, Globe } from "lucide-react"
import { useCallback, useEffect, useState } from "react"

import {
  Badge,
  DataList,
  EmptyState,
  Field,
  Notice,
  Panel,
  PanelHeader,
  Segmented,
  Skeleton,
  Spinner,
} from "@/components/admin/ui"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  formatBytes,
  formatDuration,
  formatRelativeTime,
} from "@/lib/admin/format"
import { WALLPAPER_CATEGORIES } from "@/lib/wallpaper-categories"
import { cn } from "@/lib/utils"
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
    <div className="grid items-start gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
      <div className="flex min-w-0 flex-col gap-3">
        <Segmented
          label="Website submission status"
          value={filter}
          onChange={setFilter}
          className="grid w-full"
          options={[
            { value: "pending", label: "Pending" },
            { value: "approved", label: "Approved" },
            { value: "rejected", label: "Rejected" },
          ]}
        />
        {error ? <Notice tone="error">{error}</Notice> : null}
        <Panel className="overflow-hidden">
          {rows === null ? (
            <div
              role="status"
              aria-busy="true"
              className="divide-y divide-line-soft"
            >
              <span className="sr-only">Loading submissions…</span>
              {Array.from({ length: 4 }, (_, index) => (
                <div key={index} aria-hidden className="space-y-1.5 px-4 py-3">
                  <Skeleton className="h-3.5 w-3/5" />
                  <Skeleton className="h-3 w-2/5" />
                </div>
              ))}
            </div>
          ) : rows.length === 0 ? (
            <EmptyState
              icon={<Globe />}
              title="Nothing in this queue"
              description="Website uploads show up here as pending. Approving publishes them into the catalog."
            />
          ) : (
            <ul className="divide-y divide-line-soft">
              {rows.map((row) => {
                const active = selected?.id === row.id
                return (
                  <li key={row.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(row.id)}
                      aria-current={active ? "true" : undefined}
                      className={cn(
                        "block w-full px-4 py-3 text-left transition-colors duration-150 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-action motion-reduce:transition-none",
                        active
                          ? "bg-ink-strong/[0.06]"
                          : "hover:bg-paper-alt/70"
                      )}
                    >
                      <span className="block truncate text-[13px] font-medium text-ink-strong">
                        {row.title}
                      </span>
                      <span className="mt-0.5 block truncate text-[12px] text-ink-soft">
                        {row.category}
                        <span aria-hidden className="mx-1.5 text-ink-faint">
                          ·
                        </span>
                        {formatRelativeTime(row.createdAt)}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </Panel>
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

  const statusTone = pending
    ? "amber"
    : submission.status === "approved"
      ? "green"
      : "red"
  const failed =
    message !== null &&
    (message.startsWith("Could") ||
      message.startsWith("Add") ||
      message.startsWith("Catalog"))

  return (
    <Panel className="flex min-w-0 flex-col">
      <PanelHeader
        title={submission.title}
        description={`Submitted ${formatRelativeTime(submission.createdAt)}`}
        actions={
          <Badge tone={statusTone} dot className="capitalize">
            {submission.status}
          </Badge>
        }
      />

      <div className="space-y-6 p-4 sm:p-5">
        <div
          className={cn(
            "overflow-hidden rounded-[12px] squircle",
            media ? "bg-night" : "bg-paper-alt"
          )}
        >
          {media ? (
            <video
              key={media.videoUrl}
              src={media.videoUrl}
              poster={media.posterUrl}
              controls
              playsInline
              aria-label={`Preview of ${submission.title}`}
              className="block aspect-video w-full object-contain"
            />
          ) : (
            <div
              role="status"
              className="flex aspect-video items-center justify-center gap-2 text-[13px] text-ink-soft"
            >
              <Spinner />
              Loading preview…
            </div>
          )}
        </div>

        {submission.ipFlags.length > 0 ? (
          <Notice tone="warning" title="IP-risk keyword hints">
            <ul className="mt-1.5 flex flex-wrap gap-1.5">
              {submission.ipFlags.map((flag) => (
                <li key={flag} className="flex">
                  <Badge tone="amber">{flag}</Badge>
                </li>
              ))}
            </ul>
          </Notice>
        ) : null}

        <DataList
          layout="grid"
          columns={2}
          items={[
            { label: "Email", value: submission.uploaderEmail },
            { label: "Size", value: formatBytes(submission.fileSizeBytes) },
            { label: "Resolution", value: submission.resolution },
            {
              label: "Duration",
              value: formatDuration(submission.durationSeconds),
            },
            { label: "Creator", value: submission.creatorName || "—" },
            {
              label: "Credit",
              value: submission.creditUrl ? (
                <a
                  href={submission.creditUrl}
                  className="rounded-[4px] font-normal text-link outline-none hover:underline hover:underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
                  target="_blank"
                  rel="noreferrer"
                >
                  {submission.creditUrl}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : (
                "—"
              ),
            },
          ]}
        />

        <div className="grid gap-4 border-t border-line-soft pt-5 sm:grid-cols-2">
          <Field label="Name" htmlFor="website-upload-title">
            <Input
              id="website-upload-title"
              value={title}
              disabled={!pending || busy !== null}
              onChange={(event) => setTitle(event.target.value)}
            />
          </Field>
          <Field label="Category" htmlFor="website-upload-category">
            <div className="relative">
              <select
                id="website-upload-category"
                value={category}
                disabled={!pending || busy !== null}
                onChange={(event) => setCategory(event.target.value)}
                className="h-8 w-full min-w-0 appearance-none rounded-control border border-line bg-paper pr-8 pl-3 font-system text-[16px] text-ink-strong transition-[border-color,box-shadow] duration-150 outline-none focus-visible:border-action focus-visible:ring-[3px] focus-visible:ring-action/20 disabled:cursor-not-allowed disabled:bg-paper-alt disabled:text-ink-soft md:text-[13px]"
              >
                {WALLPAPER_CATEGORIES.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
              <ChevronsUpDown
                aria-hidden
                className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-ink-faint"
              />
            </div>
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
          {pending ? (
            <Field
              label="Rejection note"
              htmlFor="website-upload-notes"
              hint="Shown only in the admin record."
              className="sm:col-span-2"
            >
              <Textarea
                id="website-upload-notes"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                rows={3}
                className="min-h-20"
              />
            </Field>
          ) : null}
        </div>

        {!pending && submission.reviewNotes ? (
          <Notice tone="info" title="Review note">
            <p className="break-words whitespace-pre-wrap">
              {submission.reviewNotes}
            </p>
          </Notice>
        ) : null}

        {message ? (
          <Notice tone={failed ? "error" : "success"}>{message}</Notice>
        ) : null}
        {catalogPath && submission.status !== "pending" ? (
          <a
            href={catalogPath}
            className="inline-flex items-center gap-0.5 rounded-[4px] text-[13px] font-medium text-link outline-none hover:underline hover:underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
          >
            View in the catalog
            <ArrowUpRight aria-hidden className="size-3.5" />
          </a>
        ) : null}
      </div>

      {pending ? (
        <footer className="flex flex-wrap items-center gap-2 border-t border-line-soft p-4">
          <Button
            type="button"
            variant="destructive"
            disabled={busy !== null}
            onClick={() => void reject()}
          >
            {busy === "reject" ? "Rejecting…" : "Reject"}
          </Button>
          <span aria-hidden className="hidden flex-1 sm:block" />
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
        </footer>
      ) : null}
    </Panel>
  )
}
