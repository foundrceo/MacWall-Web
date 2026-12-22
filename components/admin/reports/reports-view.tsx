"use client"

/**
 * Reports: what people say is wrong with a wallpaper or a still, from the Mac
 * app's flag and the website's form. One card per wallpaper, most people
 * first; "Fixed" and "Nothing wrong" move it to Done.
 */

import { CircleCheck, Flag, RefreshCw } from "lucide-react"
import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"

import { AdminPage } from "@/components/admin/page"
import {
  EmptyState,
  IconButton,
  Notice,
  Panel,
  Segmented,
  Skeleton,
} from "@/components/admin/ui"
import { Button } from "@/components/ui/button"
import type {
  AdminReport,
  ReportResolution,
  ReportStatus,
} from "@/lib/admin/reports"
import { cn } from "@/lib/utils"

import { ReportCard } from "./report-card"

async function readError(response: Response, fallback: string) {
  const json = (await response.json().catch(() => ({}))) as { error?: string }
  return json.error || fallback
}

export function ReportsView() {
  const [status, setStatus] = useState<ReportStatus>("open")
  const [reloads, setReloads] = useState(0)
  /* What is on screen, and for which tab: the old list stays while the same
     tab reloads, never under the other tab's name. */
  const [loaded, setLoaded] = useState<{
    status: ReportStatus
    reports: AdminReport[]
  } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [settledKey, setSettledKey] = useState<string | null>(null)
  const [savingId, setSavingId] = useState<string | null>(null)

  const requestKey = `${reloads}|${status}`

  useEffect(() => {
    const controller = new AbortController()
    fetch(`/api/admin/reports?status=${status}`, {
      credentials: "same-origin",
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(await readError(response, "The reports didn't load."))
        }
        const json = (await response.json()) as { reports: AdminReport[] }
        setLoaded({ status, reports: json.reports })
        setError(null)
        setSettledKey(requestKey)
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return
        setError(
          cause instanceof Error ? cause.message : "The reports didn't load."
        )
        setSettledKey(requestKey)
      })
    return () => controller.abort()
  }, [requestKey, status])

  const loading = settledKey !== requestKey
  const reports = loaded?.status === status ? loaded.reports : null
  const reload = useCallback(() => setReloads((count) => count + 1), [])

  async function resolve(
    report: AdminReport,
    resolution: ReportResolution | null
  ) {
    const id = `${report.kind}/${report.itemId}`
    setSavingId(id)
    try {
      const response = await fetch("/api/admin/reports", {
        method: "PATCH",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: report.kind,
          itemId: report.itemId,
          resolution,
          seenUntil: report.latestAt,
        }),
      })
      if (!response.ok) {
        throw new Error(await readError(response, "That didn't save."))
      }
      setLoaded((current) =>
        current
          ? {
              ...current,
              reports: current.reports.filter(
                (item) => `${item.kind}/${item.itemId}` !== id
              ),
            }
          : current
      )
      toast.success(resolution ? "Moved to Done" : "Open again")
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "That didn't save.")
    } finally {
      setSavingId(null)
    }
  }

  return (
    <AdminPage
      title="Reports"
      description="What people say is wrong with a wallpaper, from the app and the website."
      actions={
        <>
          <IconButton
            label="Refresh"
            side="bottom"
            variant="outline"
            size="icon"
            disabled={loading}
            onClick={reload}
          >
            <RefreshCw
              aria-hidden
              className={cn(
                loading && "animate-spin motion-reduce:animate-none"
              )}
            />
          </IconButton>
          <Segmented
            label="Which reports"
            value={status}
            onChange={setStatus}
            options={[
              { value: "open", label: "Open" },
              { value: "done", label: "Done" },
            ]}
          />
        </>
      }
    >
      {error ? (
        <Notice
          className="mb-4"
          title="Reports didn't load"
          action={
            <Button variant="outline" size="sm" onClick={reload}>
              Try again
            </Button>
          }
        >
          {error}
        </Notice>
      ) : null}

      {reports === null ? (
        error ? null : (
          <div aria-busy="true" className="grid gap-3">
            {[0, 1, 2].map((index) => (
              <Skeleton key={index} className="h-36 rounded-card" />
            ))}
          </div>
        )
      ) : reports.length === 0 ? (
        <Panel>
          <EmptyState
            icon={status === "open" ? <CircleCheck /> : <Flag />}
            title={status === "open" ? "Nothing to look at" : "Nothing here yet"}
            description={
              status === "open"
                ? "Reports from the app and the website show up here."
                : "Reports you've dealt with are kept here."
            }
          />
        </Panel>
      ) : (
        <ul className="grid gap-3">
          {reports.map((report) => {
            const id = `${report.kind}/${report.itemId}`
            return (
              <li key={id}>
                <ReportCard
                  report={report}
                  saving={savingId === id}
                  onResolve={(resolution) => void resolve(report, resolution)}
                />
              </li>
            )
          })}
        </ul>
      )}
    </AdminPage>
  )
}
