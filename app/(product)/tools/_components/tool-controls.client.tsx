"use client"

import { useRef, useState, type ReactNode } from "react"

import { actionVariants } from "@/components/product/action"
import { ChevronDownIcon } from "@/components/product/icons"
import { cn } from "@/lib/utils"

/**
 * Shared controls for the /tools islands in the product look, plus the
 * browser-only image loading helpers and the sample image they open on.
 */

export const SAMPLE_IMAGE = {
  src: "/tools/sample-wallpaper.jpg",
  name: "Blue Mountain Lake Stag (sample)",
}

/** Loads a File into an <img>, entirely in the browser. */
export function loadImageFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error("This file couldn't be opened as an image."))
    }
    img.src = url
  })
}

export function loadImageUrl(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error("The sample image didn't load."))
    img.src = src
  })
}

/** The panel each tool sits in: a light tile on the white band. */
export const toolPanel =
  "squircle flex min-w-0 flex-col gap-5 rounded-tile bg-paper-alt p-4 font-system text-ink-strong sm:p-6 md:p-8"

export const fieldLabel =
  "text-[14px] leading-[1.43] font-semibold tracking-[-0.016em] text-ink-strong"

export const fineText =
  "text-[14px] leading-[1.43] tracking-[-0.016em] text-pretty text-ink-soft"

export const inlineLink =
  "text-link hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"

export const selectClass =
  "h-11 w-full min-w-0 appearance-none truncate rounded-full border border-line bg-paper pr-11 pl-4 text-[17px] tracking-[-0.022em] text-ink-strong transition-[border-color,box-shadow] duration-200 ease-apple focus:outline-none focus-visible:border-action focus-visible:ring-4 focus-visible:ring-action/20"

/** The kit's chevron over a `selectClass` select; wrap both in a relative box. */
export function SelectChevron() {
  return (
    <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-ink-soft" />
  )
}

export const primaryButton = actionVariants({ variant: "primary", size: "md" })
export const secondaryButton = actionVariants({
  variant: "secondary",
  size: "md",
})

/** An Apple segmented control: a grey capsule, the chosen option raised. */
export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: readonly { value: T; label: string }[]
  onChange: (value: T) => void
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex rounded-full bg-paper-sunk p-0.5"
    >
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={cn(
              "inline-flex h-8 items-center rounded-full px-4 text-[14px] tracking-[-0.016em] transition-[background-color,color,box-shadow] duration-200 ease-apple focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-action motion-reduce:transition-none",
              active
                ? "bg-paper font-semibold text-ink-strong shadow-[0_1px_3px_rgb(0_0_0/0.14)]"
                : "text-ink-soft hover:text-ink-strong"
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

/** One picture, or several for tools that take them. */
type FileHandler =
  | { onFile: (file: File) => void; onFiles?: undefined }
  | { onFiles: (files: File[]) => void; onFile?: undefined }

function handOver(list: FileList | null, { onFile, onFiles }: FileHandler) {
  const files = Array.from(list ?? [])
  if (!files.length) return
  if (onFiles) onFiles(files)
  else onFile(files[0])
}

/**
 * Wraps a preview so a dropped image file replaces the current one, with a
 * visible state while a file is dragged over it.
 */
export function ImageDropTarget({
  children,
  className,
  hint = "Drop to use this image",
  ...handler
}: {
  children: ReactNode
  className?: string
  hint?: string
} & FileHandler) {
  const [over, setOver] = useState(false)
  return (
    <div
      className={cn("relative", className)}
      onDragOver={(event) => {
        if (!event.dataTransfer.types.includes("Files")) return
        event.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(event) => {
        event.preventDefault()
        setOver(false)
        handOver(event.dataTransfer.files, handler)
      }}
    >
      {children}
      {over ? (
        <div className="pointer-events-none absolute inset-0 grid place-items-center rounded-media bg-action/75 text-[17px] font-semibold text-white ring-2 ring-white/80 ring-inset squircle">
          {hint}
        </div>
      ) : null}
    </div>
  )
}

/** A button that opens the file picker for images. */
export function ChooseImageButton({
  label = "Choose image",
  ...handler
}: { label?: string } & FileHandler) {
  const input = useRef<HTMLInputElement>(null)
  return (
    <>
      <button
        type="button"
        className={secondaryButton}
        onClick={() => input.current?.click()}
      >
        {label}
      </button>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple={Boolean(handler.onFiles)}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(event) => {
          handOver(event.target.files, handler)
          event.target.value = ""
        }}
      />
    </>
  )
}
