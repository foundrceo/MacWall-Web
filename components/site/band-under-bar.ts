/**
 * The box a band really occupies under a floating bar.
 *
 * Lower home bands sit in a `content-visibility: auto` wrapper whose
 * placeholder height is 1800px. Until that wrapper has drawn, the section
 * inside can still report its full height, so a dark band's box spills into
 * the white bands below and the bar turns night over a light section.
 * When the section is taller than its wrapper, the wrapper is the space
 * the page actually reserved.
 */
export function bandBox(section: HTMLElement): DOMRect {
  const rect = section.getBoundingClientRect()
  const host = section.parentElement
  if (!host || getComputedStyle(host).contentVisibility !== "auto") return rect
  const hostRect = host.getBoundingClientRect()
  if (rect.bottom > hostRect.bottom + 1 || rect.height > hostRect.height + 1) {
    return hostRect
  }
  return rect
}

/** True when a dark section's real box covers `middle`, in viewport pixels. */
export function darkBandUnder(middle: number): boolean {
  return Array.from(
    document.querySelectorAll<HTMLElement>('section[data-tone^="dark"]')
  ).some((band) => {
    const { top, bottom } = bandBox(band)
    return top <= middle && bottom >= middle
  })
}
