"use client"

import { Film as ProductFilm } from "@/components/product/film.client"
import { cn } from "@/lib/utils"

/**
 * A muted, looping product film (Bend, the Lock Screen) in a rounded frame,
 * as the landing pages have always called it. It is the kit's `Film`
 * (components/product/film.client.tsx) underneath: poster first, the source
 * attached near the viewport, plays only while on screen, pauses when it
 * leaves, a round play/pause button, and reduced motion keeps the poster.
 *
 * Props:
 *   src, poster  the film and its still (poster is all that loads at first)
 *   label        what the film shows, for assistive tech
 *   ratio        Tailwind aspect class for the frame, e.g. "aspect-video"
 *   tone         "light" | "dark": frame colour and button contrast
 */
export function Film({
  src,
  poster,
  label,
  ratio = "aspect-video",
  tone = "light",
  className,
}: {
  src: string
  poster: string
  label: string
  ratio?: string
  tone?: "light" | "dark"
  className?: string
}) {
  return (
    <ProductFilm
      src={src}
      poster={poster}
      label={label}
      tone={tone}
      className={cn(ratio, className)}
    />
  )
}
