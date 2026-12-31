"use client"

import Link from "next/link"
import { useEffect, useId, useRef, useState, type DragEvent, type FormEvent, type ReactNode } from "react"

import { CheckGlyph, CommerceGlyph } from "@/components/commerce/glyphs"
import { actionVariants } from "@/components/product/action"
import { formatBytes, formatDuration } from "@/lib/admin/format"
import { WALLPAPER_CATEGORIES } from "@/lib/wallpaper-categories"
import {
  WEBSITE_MAX_VIDEO_BYTES,
  normalizeTags,
  validateProbedVideo,
  validateSubmissionFields,
  validateVideoFile,
  videoExtensionFromName,
  type SubmissionFieldError,
} from "@/lib/wallpapers/submit-rules"
import { cn } from "@/lib/utils"

/**
 * The community upload form: the file is checked (type, size), a poster
 * frame is drawn in the browser and the video probed (length, size), then
 * /api/wallpapers/submit/sign → two signed PUTs with progress →
 * /api/wallpapers/submit/complete, with Turnstile when the server has keys.
 */

type Phase = "edit" | "uploading" | "success"

type PreparedVideo = {
  file: File
  poster: Blob
  previewUrl: string
  width: number
  height: number
  durationSeconds: number
}

const ERROR_COPY: Record<string, string> = {
  rate_limited: "Too many uploads from this network. Wait a bit and try again.",
  quota_unavailable: "Uploads are temporarily unavailable. Try again shortly.",
  turnstile_required: "Finish the check above the button before uploading.",
  turnstile_failed: "The check didn’t go through. Try it again.",
  turnstile_unavailable: "The check couldn’t be reached. Try again shortly.",
  presign_failed: "Couldn’t start the upload. Try again shortly.",
  supabase_not_configured: "Uploads aren’t configured on this server yet.",
  upload_missing: "The video didn’t finish uploading. Try again.",
  poster_missing: "Couldn’t make a preview frame from that video.",
  invalid_video: "That file isn’t a usable MP4, MOV, or M4V.",
  file_too_large: "Videos must be 100 MB or smaller.",
  already_submitted: "This file was already submitted.",
  file_size_mismatch: "The uploaded file didn’t match. Try again.",
  submit_failed: "Couldn’t save the submission. Try again.",
  invalid_submission: "Check the form and try again.",
}

function messageFor(code: string, fieldErrors?: SubmissionFieldError[]): string {
  if (fieldErrors?.length) return fieldErrors[0].message
  return ERROR_COPY[code] ?? "Something went wrong. Try again."
}

function putWithProgress(
  url: string,
  body: Blob,
  contentType: string,
  onProgress: (fraction: number) => void
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open("PUT", url)
    xhr.setRequestHeader("Content-Type", contentType)
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        onProgress(event.loaded / event.total)
      }
    }
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve()
      else reject(new Error(`upload_${xhr.status}`))
    }
    xhr.onerror = () => reject(new Error("upload_network"))
    xhr.send(body)
  })
}

function capturePoster(file: File): Promise<PreparedVideo> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const video = document.createElement("video")
    video.preload = "auto"
    video.muted = true
    video.playsInline = true
    video.src = url
    const fail = () => {
      URL.revokeObjectURL(url)
      reject(new Error("poster_missing"))
    }
    video.onerror = fail
    video.onloadedmetadata = () => {
      const duration = video.duration
      if (!Number.isFinite(duration) || duration <= 0) {
        fail()
        return
      }
      const target = Math.min(0.35, Math.max(0, duration / 2))
      const draw = () => {
        const width = video.videoWidth
        const height = video.videoHeight
        if (!width || !height) {
          fail()
          return
        }
        const scale = Math.min(1, 1280 / width)
        const canvas = document.createElement("canvas")
        canvas.width = Math.max(1, Math.round(width * scale))
        canvas.height = Math.max(1, Math.round(height * scale))
        const context = canvas.getContext("2d")
        if (!context) {
          fail()
          return
        }
        context.drawImage(video, 0, 0, canvas.width, canvas.height)
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              fail()
              return
            }
            resolve({
              file,
              poster: blob,
              previewUrl: URL.createObjectURL(blob),
              width,
              height,
              durationSeconds: duration,
            })
            URL.revokeObjectURL(url)
          },
          "image/jpeg",
          0.86
        )
      }
      video.onseeked = draw
      if (target <= 0) draw()
      else video.currentTime = target
    }
  })
}

/* ------------------------------------------------------------------ */
/* Field look                                                          */
/* ------------------------------------------------------------------ */

const inputClass =
  "h-14 w-full rounded-full border border-line bg-paper px-4 text-[17px] tracking-[-0.022em] text-ink-strong transition-[border-color,box-shadow] duration-200 ease-apple placeholder:text-ink-faint hover:border-ink-faint focus:border-action focus:shadow-[0_0_0_3px_rgb(0_113_227/0.2)] focus:outline-none motion-reduce:transition-none"

function Field({
  id,
  label,
  optional,
  hint,
  children,
}: {
  id: string
  label: string
  optional?: boolean
  /** Said after the field; point the input at it with `aria-describedby`. */
  hint?: string
  children: ReactNode
}) {
  return (
    <div className="grid content-start gap-2">
      <label
        htmlFor={id}
        className="text-[14px] leading-[1.43] font-semibold tracking-[-0.016em] text-ink-strong"
      >
        {label}
        {optional ? (
          <span className="ml-1.5 font-normal text-ink-soft">Optional</span>
        ) : null}
      </label>
      {children}
      {hint ? (
        <p
          id={`${id}-hint`}
          className="text-[13px] leading-[1.45] tracking-[-0.008em] text-pretty text-ink-soft"
        >
          {hint}
        </p>
      ) : null}
    </div>
  )
}

/* ------------------------------------------------------------------ */

export function UploadForm({
  turnstileSiteKey,
}: {
  turnstileSiteKey: string | null
}) {
  const titleId = useId()
  const emailId = useId()
  const tagsId = useId()
  const creatorId = useId()
  const creditId = useId()
  const fileId = useId()
  const fileHintId = useId()
  const inputRef = useRef<HTMLInputElement>(null)

  const [phase, setPhase] = useState<Phase>("edit")
  const [progress, setProgress] = useState(0)
  const [progressLabel, setProgressLabel] = useState("Uploading")
  const [error, setError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const [video, setVideo] = useState<PreparedVideo | null>(null)
  const [preparing, setPreparing] = useState(false)
  const [title, setTitle] = useState("")
  const [category, setCategory] = useState("Nature")
  const [tags, setTags] = useState("")
  const [creatorName, setCreatorName] = useState("")
  const [creditUrl, setCreditUrl] = useState("")
  const [email, setEmail] = useState("")
  const [rights, setRights] = useState(false)
  // The page is cached, so the key it was rendered with can be missing.
  const [siteKey, setSiteKey] = useState(turnstileSiteKey)
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null)
  const [challenge, setChallenge] = useState(0)

  // A Turnstile token works once: ask for a new one after every attempt.
  function renewChallenge() {
    setTurnstileToken(null)
    setChallenge((current) => current + 1)
  }

  async function takeFile(file: File | undefined) {
    if (!file) return
    setError(null)
    const ext = videoExtensionFromName(file.name)
    const fileErrors = validateVideoFile({ ext, sizeBytes: file.size })
    if (fileErrors.length) {
      setError(fileErrors[0].message)
      return
    }
    setPreparing(true)
    try {
      const prepared = await capturePoster(file)
      const probeErrors = validateProbedVideo({
        durationSeconds: prepared.durationSeconds,
        width: prepared.width,
        height: prepared.height,
      })
      if (probeErrors.length) {
        setError(probeErrors[0].message)
        URL.revokeObjectURL(prepared.previewUrl)
        setVideo(null)
        return
      }
      setVideo((current) => {
        if (current) URL.revokeObjectURL(current.previewUrl)
        return prepared
      })
      const stem = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ")
      setTitle((current) => (current.trim() ? current : stem.slice(0, 80)))
    } catch {
      setError(
        "Couldn’t read that video. Use an MP4, MOV, or M4V your browser can play."
      )
    } finally {
      setPreparing(false)
    }
  }

  function onDrop(event: DragEvent) {
    event.preventDefault()
    setDragging(false)
    void takeFile(event.dataTransfer.files[0])
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (!video || phase === "uploading") return
    const fieldErrors = validateSubmissionFields({
      title: title.trim(),
      category,
      tags: normalizeTags(tags),
      creatorName: creatorName.trim() || null,
      creditUrl: creditUrl.trim() || null,
      email: email.trim().toLowerCase(),
      rightsAccepted: rights,
    })
    if (fieldErrors.length) {
      setError(fieldErrors[0].message)
      return
    }
    if (siteKey && !turnstileToken) {
      setError(ERROR_COPY.turnstile_required)
      // The script never loaded, so there is no check to finish: try again.
      if (!turnstileApi()) renewChallenge()
      return
    }
    const ext = videoExtensionFromName(video.file.name)
    if (!ext) {
      setError("Upload an MP4, MOV, or M4V video.")
      return
    }

    setPhase("uploading")
    setProgress(0.04)
    setProgressLabel("Starting upload")
    setError(null)
    try {
      const signResponse = await fetch("/api/wallpapers/submit/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: video.file.name,
          fileSize: video.file.size,
          posterSize: video.poster.size,
          turnstileToken,
        }),
      })
      const signed = (await signResponse.json()) as {
        error?: string
        fieldErrors?: SubmissionFieldError[]
        siteKey?: string
        id?: string
        claimToken?: string
        video?: { uploadUrl: string; contentType: string }
        poster?: { uploadUrl: string; contentType: string }
      }
      if (signResponse.status === 428 && signed.siteKey) {
        setSiteKey(signed.siteKey)
        throw new Error("turnstile_required")
      }
      if (
        !signResponse.ok ||
        !signed.id ||
        !signed.claimToken ||
        !signed.video ||
        !signed.poster
      ) {
        throw Object.assign(new Error(signed.error || "presign_failed"), {
          fieldErrors: signed.fieldErrors,
        })
      }

      const videoWeight = video.file.size
      const posterWeight = video.poster.size
      const total = videoWeight + posterWeight
      setProgressLabel("Uploading video")
      await putWithProgress(
        signed.video.uploadUrl,
        video.file,
        signed.video.contentType,
        (fraction) => setProgress((videoWeight * fraction) / total)
      )
      setProgressLabel("Uploading preview")
      await putWithProgress(
        signed.poster.uploadUrl,
        video.poster,
        signed.poster.contentType,
        (fraction) =>
          setProgress((videoWeight + posterWeight * fraction) / total)
      )
      setProgress(0.97)
      setProgressLabel("Saving submission")
      const completeResponse = await fetch("/api/wallpapers/submit/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: signed.id,
          claimToken: signed.claimToken,
          ext,
          title: title.trim(),
          category,
          tags: normalizeTags(tags),
          creatorName: creatorName.trim(),
          creditUrl: creditUrl.trim(),
          email: email.trim(),
          rightsAccepted: true,
        }),
      })
      const completed = (await completeResponse.json()) as {
        error?: string
        fieldErrors?: SubmissionFieldError[]
      }
      if (!completeResponse.ok) {
        throw Object.assign(new Error(completed.error || "submit_failed"), {
          fieldErrors: completed.fieldErrors,
        })
      }
      setProgress(1)
      setPhase("success")
    } catch (caught) {
      const code = caught instanceof Error ? caught.message : "submit_failed"
      const fieldErrors =
        caught && typeof caught === "object" && "fieldErrors" in caught
          ? (caught.fieldErrors as SubmissionFieldError[] | undefined)
          : undefined
      setError(messageFor(code, fieldErrors))
      renewChallenge()
      setPhase("edit")
    }
  }

  if (phase === "success") {
    return (
      <div
        role="status"
        className="mx-auto max-w-[36rem] rounded-tile bg-paper px-6 py-12 text-center font-system squircle md:px-12 md:py-16"
      >
        <span
          aria-hidden
          className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#34c759] text-white"
        >
          <CheckGlyph className="size-7" />
        </span>
        <h2 className="mt-6 text-[28px] leading-[1.143] font-semibold tracking-[0.007em] md:text-[32px] md:leading-[1.125]">
          Submitted for review
        </h2>
        <p className="mt-3 text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-soft">
          {title.trim() || "Your wallpaper"} is pending. It won’t appear in the
          catalog or the MacWall app until someone on the team approves it.
          We’ll use {email.trim()} if we need to ask about it.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/wallpapers"
            prefetch={false}
            className={actionVariants({ variant: "primary", size: "lg" })}
          >
            Browse wallpapers
          </Link>
          <button
            type="button"
            className={actionVariants({ variant: "secondary", size: "lg" })}
            onClick={() => {
              setPhase("edit")
              setVideo(null)
              setTitle("")
              setTags("")
              setRights(false)
              setProgress(0)
              renewChallenge()
            }}
          >
            Submit another
          </button>
        </div>
      </div>
    )
  }

  const busy = phase === "uploading"

  return (
    <form
      onSubmit={(event) => void onSubmit(event)}
      aria-busy={busy}
      className="mx-auto grid max-w-[46rem] gap-10 rounded-tile bg-paper p-6 font-system squircle sm:p-10 md:p-14"
    >
      {/* The video */}
      <fieldset className="grid gap-3">
        <legend className="mb-3 text-[21px] leading-[1.19] font-semibold tracking-[0.011em] md:text-[24px] md:leading-[1.167] md:tracking-[0.009em]">
          Your video
        </legend>
        <div
          onDragOver={(event) => {
            event.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={cn(
            "relative flex min-h-56 flex-col items-center justify-center gap-4 rounded-tile-sm border-2 border-dashed px-5 py-10 text-center transition-colors duration-200 ease-apple squircle motion-reduce:transition-none",
            dragging ? "border-action bg-action/5" : "border-line bg-paper-alt"
          )}
        >
          {video ? (
            // Poster is a frame we just drew from the visitor's file.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={video.previewUrl}
              alt=""
              className="aspect-video w-full max-w-md rounded-media object-cover squircle"
            />
          ) : (
            <CommerceGlyph name="upload" className="size-10 text-ink-soft md:size-12" />
          )}
          <div>
            <p className="text-[17px] leading-[1.47] font-semibold tracking-[-0.022em] break-all">
              {video ? video.file.name : "Drop a video, or choose a file"}
            </p>
            <p id={fileHintId} className="mt-1 text-[14px] leading-[1.43] tracking-[-0.016em] text-ink-soft">
              MP4, MOV, or M4V · up to {formatBytes(WEBSITE_MAX_VIDEO_BYTES)} ·
              at least 1280px
            </p>
            {video ? (
              <p className="mt-1 text-[14px] leading-[1.43] tracking-[-0.016em] text-ink-soft tabular-nums">
                {video.width}×{video.height} ·{" "}
                {formatDuration(video.durationSeconds)} ·{" "}
                {formatBytes(video.file.size)}
              </p>
            ) : null}
          </div>
          <input
            ref={inputRef}
            id={fileId}
            type="file"
            accept="video/mp4,video/quicktime,video/x-m4v,.mp4,.mov,.m4v"
            className="sr-only"
            tabIndex={-1}
            aria-hidden
            onChange={(event) => void takeFile(event.target.files?.[0])}
          />
          <button
            type="button"
            aria-describedby={fileHintId}
            className={actionVariants({ variant: "secondary", size: "md" })}
            disabled={preparing || busy}
            onClick={() => inputRef.current?.click()}
          >
            {preparing ? (
              <span aria-hidden className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none" />
            ) : null}
            {preparing ? "Reading video…" : video ? "Replace video" : "Choose video"}
          </button>
        </div>
      </fieldset>

      {/* Details */}
      <fieldset className="grid gap-6">
        <legend className="mb-3 text-[21px] leading-[1.19] font-semibold tracking-[0.011em] md:text-[24px] md:leading-[1.167] md:tracking-[0.009em]">
          Details
        </legend>

        <Field id={titleId} label="Title">
          <input
            id={titleId}
            required
            maxLength={80}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Northern lights over a still lake"
            className={inputClass}
          />
        </Field>

        <fieldset className="grid gap-2">
          <legend className="mb-2 text-[14px] leading-[1.43] font-semibold tracking-[-0.016em]">
            Category
          </legend>
          <div className="flex flex-wrap gap-2">
            {WALLPAPER_CATEGORIES.map((name) => {
              const selected = category === name
              return (
                <button
                  key={name}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setCategory(name)}
                  className={cn(
                    "h-9 rounded-full px-4 text-[14px] tracking-[-0.016em] transition-colors duration-200 ease-apple focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action motion-reduce:transition-none",
                    selected
                      ? "bg-ink-strong font-semibold text-white"
                      : "bg-paper-alt text-ink-strong hover:bg-paper-sunk"
                  )}
                >
                  {name === "Others" ? "More" : name}
                </button>
              )
            })}
          </div>
        </fieldset>

        <Field id={tagsId} label="Tags" optional>
          <input
            id={tagsId}
            value={tags}
            onChange={(event) => setTags(event.target.value)}
            placeholder="aurora, night, loop"
            className={inputClass}
          />
        </Field>

        <div className="grid gap-6 sm:grid-cols-2">
          <Field
            id={creatorId}
            label="Creator name"
            optional
            hint="Who made it. If that isn’t you, name them, not yourself."
          >
            <input
              id={creatorId}
              aria-describedby={`${creatorId}-hint`}
              maxLength={40}
              value={creatorName}
              onChange={(event) => setCreatorName(event.target.value)}
              placeholder="The person who made it"
              className={inputClass}
            />
          </Field>
          <Field
            id={creditId}
            label="Credit link"
            optional
            hint="Their page, or where the original was published."
          >
            <input
              id={creditId}
              aria-describedby={`${creditId}-hint`}
              type="url"
              inputMode="url"
              value={creditUrl}
              onChange={(event) => setCreditUrl(event.target.value)}
              placeholder="https://"
              className={inputClass}
            />
          </Field>
        </div>

        <Field id={emailId} label="Email">
          <input
            id={emailId}
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            className={inputClass}
          />
        </Field>

        <label className="flex items-start gap-3 text-[15px] leading-[1.47] tracking-[-0.016em] text-ink-soft">
          <input
            type="checkbox"
            required
            checked={rights}
            onChange={(event) => setRights(event.target.checked)}
            className="mt-[0.2em] size-[18px] shrink-0 accent-action"
          />
          <span>
            I made this, or I have a license or permission to publish it here.
            That covers everything in it, including any characters, logos,
            footage or real people. Any creator I named really made it.{" "}
            <Link
              href="/legal/terms#submissions"
              prefetch={false}
              className="text-link hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
            >
              Terms
            </Link>
          </span>
        </label>
      </fieldset>

      {siteKey ? (
        <TurnstileField
          key={challenge}
          siteKey={siteKey}
          onToken={setTurnstileToken}
        />
      ) : null}

      {busy ? (
        <div>
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
            aria-label={progressLabel}
            className="h-1.5 overflow-hidden rounded-full bg-paper-sunk"
          >
            <div
              className="h-full rounded-full bg-action transition-[width] duration-200 motion-reduce:transition-none"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </div>
          <p className="mt-2 text-[14px] leading-[1.43] tracking-[-0.016em] text-ink-soft tabular-nums">
            {progressLabel} · {Math.round(progress * 100)}%
          </p>
        </div>
      ) : null}

      {error ? (
        <p
          role="alert"
          className="rounded-tile-sm bg-[#ff3b30]/8 px-4 py-3 text-[15px] leading-[1.4] tracking-[-0.016em] text-[#c4161c] squircle"
        >
          {error}
        </p>
      ) : null}

      <div className="flex flex-col-reverse items-stretch gap-4 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-md text-[14px] leading-[1.43] tracking-[-0.016em] text-pretty text-ink-soft">
          New uploads stay pending. They are not added to the catalog until a
          reviewer approves them.
        </p>
        <button
          type="submit"
          disabled={!video || preparing || busy}
          className={cn(actionVariants({ variant: "primary", size: "lg" }), "shrink-0")}
        >
          {busy ? "Uploading…" : "Submit for review"}
        </button>
      </div>
    </form>
  )
}

/* ------------------------------------------------------------------ */
/* Turnstile (same loader as the legacy form; light theme)             */
/* ------------------------------------------------------------------ */

function TurnstileField({
  siteKey,
  onToken,
}: {
  siteKey: string
  onToken: (token: string | null) => void
}) {
  const node = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let gone = false
    let remove: (() => void) | null = null
    // A replaced widget must not clear the token of the one after it.
    const report = (token: string | null) => {
      if (!gone) onToken(token)
    }
    loadTurnstile()
      .then(() => {
        const api = turnstileApi()
        if (gone || !api || !node.current) return
        const id = api.render(node.current, {
          sitekey: siteKey,
          theme: "light",
          callback: (token) => report(token),
          "expired-callback": () => report(null),
          "error-callback": () => report(null),
        })
        remove = () => {
          try {
            api.remove(id)
          } catch {
            // The widget is already gone.
          }
        }
      })
      .catch(() => report(null))
    return () => {
      gone = true
      remove?.()
    }
  }, [siteKey, onToken])

  return <div ref={node} />
}

type TurnstileRenderApi = {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string
      theme?: "dark" | "light"
      callback: (token: string) => void
      "expired-callback"?: () => void
      "error-callback"?: () => void
    }
  ) => string
  remove: (widgetId: string) => void
}

function turnstileApi(): TurnstileRenderApi | undefined {
  return (window as Window & { turnstile?: TurnstileRenderApi }).turnstile
}

let turnstileScript: Promise<void> | null = null

function loadTurnstile(): Promise<void> {
  if (turnstileApi()) return Promise.resolve()
  if (turnstileScript) return turnstileScript
  turnstileScript = new Promise((resolve, reject) => {
    const script = document.createElement("script")
    script.src =
      "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => {
      turnstileScript = null
      reject(new Error("turnstile_load_failed"))
    }
    document.head.appendChild(script)
  })
  return turnstileScript
}
