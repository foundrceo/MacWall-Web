"use client"

import { Check, Loader2, Upload } from "lucide-react"
import Link from "next/link"
import { useId, useRef, useState, type DragEvent, type FormEvent } from "react"

import { Button } from "@/components/ui/button"
import {
  GALLERY_CHIP_ACTIVE_CLASS,
  GALLERY_CHIP_CLASS,
  GALLERY_MEDIA_RADIUS_CLASS,
  GALLERY_SEARCH_INPUT_CLASS,
  GALLERY_TEXT_PRIMARY_CLASS,
  GALLERY_TEXT_SECONDARY_CLASS,
  GALLERY_TEXT_TERTIARY_CLASS,
} from "@/lib/public-catalog/chrome"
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

function messageFor(
  code: string,
  fieldErrors?: SubmissionFieldError[]
): string {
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

export function UploadWallpaperForm({
  turnstileSiteKey,
}: Readonly<{ turnstileSiteKey: string | null }>) {
  const titleId = useId()
  const emailId = useId()
  const tagsId = useId()
  const creatorId = useId()
  const creditId = useId()
  const fileId = useId()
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
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null)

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
    if (turnstileSiteKey && !turnstileToken) {
      setError("Finish the check above the button before uploading.")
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
        id?: string
        claimToken?: string
        video?: { uploadUrl: string; contentType: string }
        poster?: { uploadUrl: string; contentType: string }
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
      setPhase("edit")
    }
  }

  if (phase === "success") {
    return (
      <div
        className={cn(
          "mx-auto max-w-xl border border-white/10 bg-white/[0.04] px-6 py-10 text-center",
          GALLERY_MEDIA_RADIUS_CLASS
        )}
      >
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-white text-black">
          <Check aria-hidden className="size-5" />
        </div>
        <h2
          className={cn(
            "mt-5 text-2xl tracking-tight",
            GALLERY_TEXT_PRIMARY_CLASS
          )}
        >
          Submitted for review
        </h2>
        <p
          className={cn(
            "mt-3 text-[15px] leading-relaxed",
            GALLERY_TEXT_SECONDARY_CLASS
          )}
        >
          {title.trim() || "Your wallpaper"} is pending. It won’t appear in the
          catalog or the MacWall app until someone on the team approves it.
          We’ll use {email.trim()} if we need to ask about it.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/wallpapers"
            className="inline-flex h-10 items-center rounded-full bg-white px-5 text-sm font-medium text-black no-underline hover:bg-white/90"
          >
            Browse wallpapers
          </Link>
          <button
            type="button"
            className="inline-flex h-10 items-center rounded-full bg-white/10 px-5 text-sm text-white hover:bg-white/15"
            onClick={() => {
              setPhase("edit")
              setVideo(null)
              setTitle("")
              setTags("")
              setRights(false)
              setProgress(0)
            }}
          >
            Submit another
          </button>
        </div>
      </div>
    )
  }

  return (
    <form
      onSubmit={(event) => void onSubmit(event)}
      className={cn(
        "mx-auto grid max-w-3xl gap-8 border border-white/10 bg-white/[0.03] p-4 sm:p-6",
        GALLERY_MEDIA_RADIUS_CLASS
      )}
    >
      <div
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          "relative flex min-h-52 flex-col items-center justify-center gap-3 border border-dashed px-4 py-8 text-center transition-colors",
          GALLERY_MEDIA_RADIUS_CLASS,
          dragging
            ? "border-white/50 bg-white/[0.06]"
            : "border-white/15 bg-black/20"
        )}
      >
        {video ? (
          // Poster is a frame we just drew from the visitor's file.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={video.previewUrl}
            alt=""
            className={cn(
              "aspect-video w-full max-w-md object-cover",
              GALLERY_MEDIA_RADIUS_CLASS
            )}
          />
        ) : (
          <Upload aria-hidden className="size-6 text-white/70" />
        )}
        <div>
          <p className={cn("text-[15px]", GALLERY_TEXT_PRIMARY_CLASS)}>
            {video ? video.file.name : "Drop a video, or choose a file"}
          </p>
          <p className={cn("mt-1 text-[13px]", GALLERY_TEXT_TERTIARY_CLASS)}>
            MP4, MOV, or M4V · up to {formatBytes(WEBSITE_MAX_VIDEO_BYTES)} · at
            least 1280px
          </p>
          {video ? (
            <p className={cn("mt-1 text-[13px]", GALLERY_TEXT_SECONDARY_CLASS)}>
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
          onChange={(event) => void takeFile(event.target.files?.[0])}
        />
        <Button
          type="button"
          variant="outline"
          className="border-white/15 bg-white/10 text-white hover:bg-white/15"
          disabled={preparing || phase === "uploading"}
          onClick={() => inputRef.current?.click()}
        >
          {preparing ? <Loader2 className="animate-spin" /> : null}
          {video ? "Replace video" : "Choose video"}
        </Button>
      </div>

      <div className="grid gap-5">
        <label className="grid gap-2" htmlFor={titleId}>
          <span className={cn("text-[13px]", GALLERY_TEXT_SECONDARY_CLASS)}>
            Title
          </span>
          <input
            id={titleId}
            required
            maxLength={80}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Northern lights over a still lake"
            className={GALLERY_SEARCH_INPUT_CLASS}
          />
        </label>

        <fieldset className="grid gap-2">
          <legend className={cn("text-[13px]", GALLERY_TEXT_SECONDARY_CLASS)}>
            Category
          </legend>
          <div className="flex flex-wrap gap-2">
            {WALLPAPER_CATEGORIES.map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={category === name}
                className={
                  category === name
                    ? GALLERY_CHIP_ACTIVE_CLASS
                    : GALLERY_CHIP_CLASS
                }
                onClick={() => setCategory(name)}
              >
                {name === "Others" ? "More" : name}
              </button>
            ))}
          </div>
        </fieldset>

        <label className="grid gap-2" htmlFor={tagsId}>
          <span className={cn("text-[13px]", GALLERY_TEXT_SECONDARY_CLASS)}>
            Tags <span className={GALLERY_TEXT_TERTIARY_CLASS}>optional</span>
          </span>
          <input
            id={tagsId}
            value={tags}
            onChange={(event) => setTags(event.target.value)}
            placeholder="aurora, night, loop"
            className={GALLERY_SEARCH_INPUT_CLASS}
          />
        </label>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className="grid gap-2" htmlFor={creatorId}>
            <span className={cn("text-[13px]", GALLERY_TEXT_SECONDARY_CLASS)}>
              Creator name{" "}
              <span className={GALLERY_TEXT_TERTIARY_CLASS}>optional</span>
            </span>
            <input
              id={creatorId}
              maxLength={40}
              value={creatorName}
              onChange={(event) => setCreatorName(event.target.value)}
              placeholder="Your name"
              className={GALLERY_SEARCH_INPUT_CLASS}
            />
          </label>
          <label className="grid gap-2" htmlFor={creditId}>
            <span className={cn("text-[13px]", GALLERY_TEXT_SECONDARY_CLASS)}>
              Credit link{" "}
              <span className={GALLERY_TEXT_TERTIARY_CLASS}>optional</span>
            </span>
            <input
              id={creditId}
              type="url"
              inputMode="url"
              value={creditUrl}
              onChange={(event) => setCreditUrl(event.target.value)}
              placeholder="https://"
              className={GALLERY_SEARCH_INPUT_CLASS}
            />
          </label>
        </div>

        <label className="grid gap-2" htmlFor={emailId}>
          <span className={cn("text-[13px]", GALLERY_TEXT_SECONDARY_CLASS)}>
            Email
          </span>
          <input
            id={emailId}
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            className={GALLERY_SEARCH_INPUT_CLASS}
          />
        </label>

        <label className="flex items-start gap-3 text-[14px] leading-relaxed text-white/80">
          <input
            type="checkbox"
            required
            checked={rights}
            onChange={(event) => setRights(event.target.checked)}
            className="mt-1 size-4 accent-white"
          />
          <span>
            I made this or have the rights to share it, and it doesn&apos;t
            contain third-party copyrighted characters or footage.{" "}
            <Link
              href="/legal/terms#submissions"
              className="text-white underline underline-offset-2"
            >
              Terms
            </Link>
          </span>
        </label>
      </div>

      {turnstileSiteKey ? (
        <TurnstileField
          siteKey={turnstileSiteKey}
          onToken={setTurnstileToken}
        />
      ) : null}

      {phase === "uploading" ? (
        <div>
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
            aria-label={progressLabel}
            className="h-1.5 overflow-hidden rounded-full bg-white/10"
          >
            <div
              className="h-full rounded-full bg-white transition-[width] duration-200"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </div>
          <p className={cn("mt-2 text-[13px]", GALLERY_TEXT_TERTIARY_CLASS)}>
            {progressLabel} · {Math.round(progress * 100)}%
          </p>
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="text-[14px] text-red-300">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p
          className={cn(
            "max-w-md text-[13px] leading-relaxed",
            GALLERY_TEXT_TERTIARY_CLASS
          )}
        >
          New uploads stay pending. They are not added to the catalog until a
          reviewer approves them.
        </p>
        <button
          type="submit"
          disabled={!video || preparing || phase === "uploading"}
          className="inline-flex h-10 items-center rounded-full bg-white px-5 text-sm font-medium text-black disabled:opacity-40"
        >
          {phase === "uploading" ? "Uploading…" : "Submit for review"}
        </button>
      </div>
    </form>
  )
}

function TurnstileField({
  siteKey,
  onToken,
}: Readonly<{ siteKey: string; onToken: (token: string | null) => void }>) {
  const hostRef = useRef<HTMLDivElement>(null)
  const started = useRef(false)

  return (
    <div
      ref={(node) => {
        hostRef.current = node
        if (!node || started.current) return
        started.current = true
        void mountTurnstile(node, siteKey, onToken)
      }}
    />
  )
}

async function mountTurnstile(
  node: HTMLDivElement,
  siteKey: string,
  onToken: (token: string | null) => void
) {
  await loadTurnstile()
  const turnstile = (window as Window & { turnstile?: TurnstileApi }).turnstile
  turnstile?.render(node, {
    sitekey: siteKey,
    theme: "dark",
    callback: (token) => onToken(token),
    "expired-callback": () => onToken(null),
    "error-callback": () => onToken(null),
  })
}

type TurnstileApi = {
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
}

let turnstileScript: Promise<void> | null = null

function loadTurnstile(): Promise<void> {
  if ((window as Window & { turnstile?: TurnstileApi }).turnstile) {
    return Promise.resolve()
  }
  if (turnstileScript) return turnstileScript
  turnstileScript = new Promise((resolve, reject) => {
    const script = document.createElement("script")
    script.src =
      "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error("turnstile_load_failed"))
    document.head.appendChild(script)
  })
  return turnstileScript
}
