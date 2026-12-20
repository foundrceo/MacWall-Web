import { DisplayPair } from "@/components/product/desktop-capture"
import { Film } from "@/components/product/film.client"
import { MacBookKeyboard, MacBookPro } from "@/components/product/macbook-pro"
import { productFilms } from "@/lib/marketing-assets-urls"

/** These features have dedicated app recordings but no matching R2 take. */
function appCapture(name: string, label: string, loop = false) {
  const base = `/media/home/highlight-${name}-screen`
  return {
    src: `${base}.mp4`,
    poster: `${base}-poster.avif`,
    endFrame: `${base}-end.avif`,
    label,
    loop,
  }
}

const films = {
  catalog: productFilms.collection,
  music: productFilms.music,
  lock: productFilms.lock,
  ink: productFilms.ink,
  notch: appCapture("notch", "Notch Hub opens to music, files and tools", true),
  schedule: appCapture("day-schedule", "The desktop changes with the time of day", true),
  battery: appCapture("battery", "Turning on Pause on battery in MacWall Settings"),
}

export type PreviewName = keyof typeof films | "displays"

/** Home and pricing share the same footage. Only the active slide mounts a
 * player; adjacent cards show the matching still during a swipe. */
export function FeaturePreview({
  name,
  active = true,
  priority = false,
  keyboard,
}: {
  name: PreviewName
  active?: boolean
  priority?: boolean
  keyboard?: "wide" | "standard"
}) {
  if (name === "displays") return <DisplayPair />
  const film = films[name]
  // The 16:9 desktop captures are wider than either MacBook display.
  // Keep the whole desktop visible on playback and during a swipe.
  const media = active ? (
    <Film {...film} fill fit="contain" priority={priority} />
  ) : (
    <picture>
      {"endFrame" in film && (
        <source media="(prefers-reduced-motion: reduce)" srcSet={film.endFrame} />
      )}
      <img src={film.poster} alt={film.label} loading="lazy" className="size-full object-contain" />
    </picture>
  )

  if (keyboard) {
    return (
      <MacBookKeyboard screen={keyboard} feather="subtle">
        {media}
      </MacBookKeyboard>
    )
  }

  if (name === "music") {
    return (
      <div className="relative top-1/2 aspect-video -translate-y-1/2 overflow-hidden rounded-media squircle">
        {media}
      </div>
    )
  }

  // Pricing keeps a close-up of the Notch Hub capture.
  if (name === "notch") {
    return (
      <div className="relative mx-auto aspect-[1600/1038] h-full overflow-hidden rounded-media squircle">
        {media}
      </div>
    )
  }
  // These desktop films are 16:9. The wide screen matches that, so the
  // wallpaper fills the display instead of sitting in black bars.
  if (name === "catalog" || name === "ink") {
    return (
      <div className="flex h-full items-center">
        <MacBookPro screen="wide" priority={priority}>
          {media}
        </MacBookPro>
      </div>
    )
  }
  return <MacBookPro priority={priority}>{media}</MacBookPro>
}
