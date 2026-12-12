"use client"

/** Image attachment in a feedback thread bubble; click opens a lightbox. */

import { ImageOff, X } from "lucide-react"
import { useCallback, useEffect, useState } from "react"

import { cn } from "@/lib/utils"

type ChatAttachmentMediaProps = {
  src: string
  alt?: string
  className?: string
  /** Max width in px: keeps media from dominating the panel. */
  maxWidth?: number
}

function ChatAttachmentMediaContent({
  src,
  alt = "Photo attachment",
  className,
  maxWidth = 248,
}: ChatAttachmentMediaProps) {
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading")
  const [lightboxOpen, setLightboxOpen] = useState(false)

  const closeLightbox = useCallback(() => setLightboxOpen(false), [])

  useEffect(() => {
    if (!lightboxOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox()
    }
    window.addEventListener("keydown", onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      window.removeEventListener("keydown", onKey)
      document.body.style.overflow = prev
    }
  }, [lightboxOpen, closeLightbox])

  return (
    <>
      <button
        type="button"
        onClick={() => {
          if (status !== "error") setLightboxOpen(true)
        }}
        disabled={status === "error"}
        aria-label={status === "error" ? "Image failed to load" : "View photo"}
        className={cn(
          "relative block overflow-hidden rounded-[18px] bg-paper-sunk text-left ring-1 ring-line-soft ring-inset outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action",
          status !== "error" && "cursor-zoom-in",
          className
        )}
        style={{ maxWidth }}
      >
        {status === "loading" ? (
          <div
            className="max-w-full animate-shimmer bg-paper-sunk/70 bg-linear-to-r from-transparent via-paper/60 to-transparent bg-[length:200%_100%] motion-reduce:animate-none"
            style={{ aspectRatio: "3 / 2", width: maxWidth }}
            aria-hidden
          />
        ) : null}

        {status === "error" ? (
          <div
            className="flex max-w-full flex-col items-center justify-center gap-2 bg-paper-alt text-ink-soft"
            style={{ aspectRatio: "3 / 2", width: maxWidth }}
          >
            <ImageOff aria-hidden className="size-5 text-ink-faint" />
            <span className="text-[12px] font-medium">
              Couldn’t load image
            </span>
          </div>
        ) : null}

        {/* Keep img mounted so onLoad/onError fire; hide until ready. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          draggable={false}
          onLoad={() => setStatus("ready")}
          onError={() => setStatus("error")}
          className={cn(
            "block h-auto max-h-[300px] w-auto max-w-full object-contain",
            status === "ready"
              ? "opacity-100"
              : "pointer-events-none absolute h-px w-px opacity-0"
          )}
          style={{ maxWidth }}
        />
      </button>

      {lightboxOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Photo preview"
          className="fixed inset-0 z-[200] flex animate-overlay-in items-center justify-center bg-black/80 p-4 backdrop-blur-sm motion-reduce:animate-none"
          onClick={closeLightbox}
        >
          <button
            type="button"
            onClick={closeLightbox}
            aria-label="Close preview"
            autoFocus
            className="absolute top-4 right-4 flex size-9 items-center justify-center rounded-full bg-white/15 text-white transition-colors duration-150 outline-none hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none"
          >
            <X aria-hidden className="size-4" strokeWidth={2.5} />
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={alt}
            draggable={false}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[min(88vh,860px)] max-w-[min(92vw,920px)] animate-pop-in rounded-[14px] object-contain shadow-[0_24px_64px_rgb(0_0_0/0.45)] motion-reduce:animate-none"
          />
        </div>
      ) : null}
    </>
  )
}

/** Source changes reset loading and lightbox state together. */
export function ChatAttachmentMedia(props: ChatAttachmentMediaProps) {
  return <ChatAttachmentMediaContent key={props.src} {...props} />
}
