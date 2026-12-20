type NetworkInformationLike = {
  saveData?: boolean
  effectiveType?: string
}

function network() {
  if (typeof navigator === "undefined") return
  return (navigator as Navigator & { connection?: NetworkInformationLike }).connection
}

/** A browser's estimate of network speed isn't an opt-out from playback. */
export function prefersDataSaver(): boolean {
  return network()?.saveData === true
}

/** Optional effects can also wait on a slow connection. */
export function prefersLightweightMedia(): boolean {
  const effectiveType = network()?.effectiveType
  return (
    prefersDataSaver() ||
    effectiveType === "slow-2g" ||
    effectiveType === "2g" ||
    effectiveType === "3g"
  )
}

/** Start visible media without waiting for unrelated page resources or idle time. */
export function observeVideoVisibility(
  target: Element,
  onChange: (visible: boolean) => void
): () => void {
  let inView = false
  const notify = () => onChange(inView && !document.hidden)
  const observer = new IntersectionObserver((entries) => {
    const entry = entries[entries.length - 1]
    if (!entry) return
    inView = entry.isIntersecting && entry.intersectionRatio > 0
    notify()
  }, { threshold: [0, 0.001] })
  observer.observe(target)
  document.addEventListener("visibilitychange", notify)
  return () => {
    observer.disconnect()
    document.removeEventListener("visibilitychange", notify)
  }
}

/** The visitor's OS asks for reduced motion. */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

/**
 * Run `callback` once the window `load` event has fired and the main thread
 * is idle, so a video never competes with the LCP image, fonts or JS.
 * Returns a cancel function.
 */
export function afterPageLoadIdle(callback: () => void): () => void {
  let cancelled = false
  let idleId: number | null = null
  let timeoutId: number | null = null

  const schedule = () => {
    if (cancelled) return
    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(() => callback(), { timeout: 1500 })
    } else {
      timeoutId = window.setTimeout(callback, 200)
    }
  }

  if (document.readyState === "complete") {
    schedule()
  } else {
    window.addEventListener("load", schedule, { once: true })
  }

  return () => {
    cancelled = true
    window.removeEventListener("load", schedule)
    if (idleId !== null) window.cancelIdleCallback(idleId)
    if (timeoutId !== null) window.clearTimeout(timeoutId)
  }
}
