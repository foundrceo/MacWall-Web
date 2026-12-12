/**
 * CSS helpers for anything inside a `ScrollStage`
 * (components/product/scroll-stage.client.tsx). The stage writes
 * `--stage-progress` (0 → 1, inherited); these build the calc() strings
 * that turn it into opacity, scale, translation or a lid angle. They are
 * plain strings, so server components can use them in `style`.
 *
 *   stageRange(from, to)          0 before `from`, 1 after `to`, linear between
 *   stageWindow(from, to, fade?)  1 between `from` and `to`, fading in and out
 *                                 over `fade` (default 0.06) at each end;
 *                                 for captions that take turns
 *   stageMix(a, b, from?, to?, unit?)  a → b over the range, with a unit
 *
 * Example, a caption shown for the middle third of a stage and a picture
 * that grows while it is shown:
 *
 *   <p style={{ opacity: stageWindow(0.33, 0.66) }}>…</p>
 *   <div style={{ scale: stageMix(1.25, 1, 0.33, 0.66) }}>…</div>
 *   <MacFrame lid={stageRange(0.7, 1)} />
 *
 * Only animate opacity and transforms (scale, translate, rotate) with them,
 * never layout, so the stage stays at 60 fps.
 */

const PROGRESS = "var(--stage-progress, 0)"

const round = (value: number) => Number(value.toFixed(4))

/** 0 before `from`, 1 after `to`, linear in between. */
export function stageRange(from: number, to: number): string {
  const span = round(Math.max(to - from, 0.0001))
  return `clamp(0, calc((${PROGRESS} - ${round(from)}) / ${span}), 1)`
}

/** 1 between `from` and `to`, fading in and out over `fade` at each end. A
 *  window that starts at 0 or ends at 1 is already shown at that end. */
export function stageWindow(from: number, to: number, fade = 0.06): string {
  const fadeIn = from <= 0 ? "1" : stageRange(from - fade, from)
  const fadeOut = to >= 1 ? "1" : `calc(1 - ${stageRange(to, to + fade)})`
  return `min(${fadeIn}, ${fadeOut})`
}

/** `a` → `b` over the range, e.g. stageMix(1.3, 1) for a scale or
 *  stageMix(0, -40, 0, 1, "px") for a translation. */
export function stageMix(
  a: number,
  b: number,
  from = 0,
  to = 1,
  unit = ""
): string {
  return `calc(${round(a)}${unit} + ${round(b - a)}${unit} * ${stageRange(from, to)})`
}
