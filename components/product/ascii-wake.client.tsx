"use client"

import { useEffect, useRef } from "react"

import { cn } from "@/lib/utils"

/* ══ ASCII wake ═══════════════════════════════════════════
   From Bencho (bencho.dev), MIT licensed; see THIRD_PARTY_NOTICES.md.

   A cube drawn in ink dots, the dots shrinking toward
   its edge like a halftone. The pointer drags a wake through it:
   right under the hand the characters thicken to their densest
   and stay that way while the hand rests, and
   along the path it came from they thin back out, @ to # to + to
   a dot, as the wake cools. The glyphs lean toward the hand while
   it is near. Press and a ring goes out from the press.

   ── A GRID OF NUMBERS, THEN A RAMP ──────────────────────
   Every cell holds one number. The hand adds to it along the
   line it moved,
   so a fast stroke leaves no gaps; every frame the whole grid
   cools by the same fraction. The number picks a character off
   a ramp of glyphs, lightest to densest. That is the whole
   effect — the same field-then-palette idea as the Heat map,
   with characters where the heat map has colours.

   ── THE SHIMMER ─────────────────────────────────────────
   A cell that is in the wake picks its glyph with a little
   noise, re-dealt every few frames, so the warm part of the wake
   flickers between neighbouring characters the way a terminal
   redraw does. The cold field never flickers.

   ── MACWALL: THE FILL MODE ──────────────────────────────
   Bencho's block is a fixed 360 × 240 card with one cube. With
   `fill`, the same field covers its positioned parent instead (the
   closing CTA): the cube repeats as tumbling blocks, the dots fade
   out around the text marked `data-wake-clear` so the words never
   sit on the pattern, the pointer is read off the parent (the text
   is on top of the canvas), touch only drops rings so the page
   still scrolls, and reduced motion gets the still field. */

const W = 360
const H = 240
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const smooth = (v: number) => v * v * (3 - 2 * v)

/* lightest to densest; the first is always a blank */
export const RAMPS: Record<string, string[]> = {
  Classic: [" ", ".", ":", "-", "=", "+", "*", "#", "%", "@"],
  Blocks: [" ", "·", "░", "▒", "▓", "█"],
  Dots: [" ", "·", "•", "●"],
  Binary: [" ", ".", ":", "0", "1"],
}

/* ── the shape: a cube, seen corner on ──────────────────────
   A solid, perfectly symmetric shape: three faces of an isometric
   cube make a hexagon, lit from above so each face has its own
   strength — the top brightest, the left in half light, the right
   in shade — with a little gradient across each for depth and a
   crisp line where two faces meet. Returns the dot size directly,
   0 to 1, so the halftone is dense right to the outline.

   The dots are the ink, so which face is dense depends on the page:
   on dark the dots are light and the lit top is the dense one; on
   light they are dark, so it is printed like a halftone — the lit top
   sparse, the shaded side dense. `lit` is the dot size for a face's
   light: the same value, read the right way round for the page. */
const CUBE = 112
function cube(x: number, y: number, dark: boolean, R = CUBE) {
  /* no face lighter than a third of a full dot: the faintest still
     reads as a face, and is still a field the wake can write on */
  const lit = (v: number) => 0.35 + 0.65 * clamp(dark ? v : 1.09 - v, 0, 1)
  const c = Math.cos(Math.PI / 6) * R,
    h = R / 2
  /* the corners: top, upper right, bottom, lower left, upper left; the middle is 0,0 */
  const T = [0, -R],
    UR = [c, -h],
    B = [0, R],
    LL = [-c, h],
    UL = [-c, -h]
  /* where (x, y) sits in a face spanned from o along a and b: s, t in 0..1 when inside */
  const along = (o: number[], p: number[], q: number[]) => {
    const ax = p[0] - o[0],
      ay = p[1] - o[1],
      bx = q[0] - o[0],
      by = q[1] - o[1]
    const dx = x - o[0],
      dy = y - o[1]
    const det = ax * by - ay * bx
    return [(dx * by - dy * bx) / det, (ax * dy - ay * dx) / det]
  }
  const inside = ([s, t]: number[]) => s >= 0 && s <= 1 && t >= 0 && t <= 1
  /* the seams: a bright line where two faces meet, and the outline */
  const seam = (v: number) => (v < 0.045 ? 1 : 0)
  const top = along(T, UR, UL)
  if (inside(top)) {
    const [s, t] = top
    return seam(1 - s) || seam(1 - t) ? 1 : lit(0.96 - (0.1 * (s + t)) / 2)
  }
  const left = along(UL, [0, 0], LL)
  if (inside(left)) {
    const [s, t] = left
    return seam(s) ? 1 : lit(0.56 - 0.12 * t)
  }
  const right = along([0, 0], UR, B)
  if (inside(right)) {
    const [s, t] = right
    return seam(s) || seam(t) ? 1 : lit(0.13 - 0.05 * s)
  }
  return 0
}

/* MacWall: the cube repeated corner to corner, the classic tumbling
   blocks. Corner-on cubes are hexagons, and hexagons tile, so the
   cube a point belongs to is simply the nearest centre on a hex
   lattice: a cube's width apart across, one and a half radii down,
   odd rows half a cube over. */
function blocks(x: number, y: number, dark: boolean, R: number) {
  const across = 2 * Math.cos(Math.PI / 6) * R
  const down = 1.5 * R
  const row = Math.round(y / down)
  let best = Infinity,
    bx = 0,
    by = 0
  for (let j = row - 1; j <= row + 1; j++) {
    const shift = (((j % 2) + 2) % 2) * (across / 2)
    const cx = Math.round((x - shift) / across) * across + shift
    const cy = j * down
    const d = (x - cx) ** 2 + (y - cy) ** 2
    if (d < best) {
      best = d
      bx = cx
      by = cy
    }
  }
  return cube(x - bx, y - by, dark, R)
}

/* MacWall: a range of halftone mountains standing on the bottom edge,
   the owner's pick for the closing CTA (2026-12-09). Each peak is a
   plain triangle, sides a little steeper than 45°, and where two
   overlap the taller one wins, so the ridgeline reads as one range.
   Under the ridge the dots grow from nothing, so every slope has a
   soft crest rather than a cut edge; the sunlit face (left of each
   summit) is denser than the shaded one, the same lighting as the
   cube; and the last stretch above the floor thins back out, so the
   range sinks into the black instead of stopping on a line.
   `w` and `h` are the block's size, `tall` the highest summit, px. */
const PEAKS = [
  /* across the block, 0..1; height as a share of the tallest */
  { at: 0.13, rise: 0.46 },
  { at: 0.31, rise: 0.3 },
  { at: 0.5, rise: 1 },
  { at: 0.7, rise: 0.62 },
  { at: 0.98, rise: 0.56 },
]
function mountains(px: number, py: number, w: number, h: number, tall: number) {
  const floor = h
  let top = 0,
    lit = 0,
    axis = 0
  for (const p of PEAKS) {
    const peak = p.rise * tall
    const cx = p.at * w
    /* a slope of 1.25: steeper than the screen's own diagonal */
    const ridge = peak - Math.abs(px - cx) * 0.8
    if (ridge > top) {
      top = ridge
      lit = px < cx ? 1 : 0.6
      /* 1 on the line down from the summit, 0 at the foot of a slope */
      axis = 1 - Math.abs(px - cx) / (peak / 0.8)
    }
  }
  /* the foothills: a low continuous band so the peaks stand on one
     ground instead of floating apart */
  const hills =
    tall * (0.2 + 0.05 * Math.sin(px / 53) + 0.03 * Math.sin(px / 17))
  if (hills > top) {
    top = hills
    lit = 0.7
    axis = 0
  }
  if (top <= 0) return 0
  const below = py - (floor - top)
  if (below <= 0) return 0
  /* the crest softens over the first ~48px under the ridge */
  const crest = smooth(clamp(below / 48, 0, 1))
  /* and the range sinks into the floor over its last 90px */
  const sink = smooth(clamp((floor - py) / 90, 0, 1))
  /* never a full dot: the reference's dots stand well apart, and the
     fullest stays under three quarters, so the range reads as light
     in the dark rather than a printed solid; the core under each
     summit is the brightest part, the way a lit face catches it */
  return crest * sink * (0.4 + 0.35 * lit) * (0.55 + 0.45 * axis)
}

/* the face is the system's own monospace — nothing downloaded */
const MONO = `ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, monospace`

/* below this much heat a cell is the field: a dot */
const COLD = 0.04
/* how long a press's ring takes to spread and fade, s */
const RING_S = 2.2

type Point = { clientX: number; clientY: number }

export function AsciiWake({
  /* the ramp of glyphs */
  glyphs = "Classic",
  /* how big a character is, px */
  size = 10,
  /* how wide the wake is, 0..100 */
  reach = 50,
  /* seconds for the wake to cool */
  trail = 1.2,
  /* how far the glyphs lean toward the hand, 0..100 */
  pull = 40,
  /* MacWall: cover the positioned parent instead of a 360 × 240 card */
  fill = false,
  /* MacWall, fill mode: the cube's radius when it repeats, px */
  cubeSize = 64,
  /* MacWall, fill mode: "blocks" covers the block in tumbling cubes;
     "mountains" stands a range on its bottom edge, `peak` px tall */
  shape = "blocks",
  peak = 220,
  /* MacWall, fill mode: how far from the words the dots take to grow
     back, px; the mountains want it tight so the summits survive */
  margin = 150,
  /* MacWall: how strong the resting field and the hottest glyphs
     are, 0..1; a background wants the field quiet and the wake bright */
  rest = 1,
  hot = 1,
  className,
  label = "A cube of dots that a pointer drags a wake through",
}: {
  glyphs?: string
  size?: number
  reach?: number
  trail?: number
  pull?: number
  fill?: boolean
  cubeSize?: number
  shape?: "blocks" | "mountains"
  peak?: number
  margin?: number
  rest?: number
  hot?: number
  className?: string
  label?: string
} = {}) {
  const root = useRef<HTMLDivElement>(null)
  const cv = useRef<HTMLCanvasElement>(null)
  const knobs = useRef({ glyphs, reach, trail, pull, rest, hot })
  const st = useRef({
    w: W,
    h: H,
    cols: 0,
    rows: 0,
    cw: 0,
    ch: 0,
    ox: 0,
    oy: 0,
    font: "",
    /* the wake, one number per cell */
    heat: new Float32Array(0),
    /* how far inside the shape each cell is, 0 outside to 1 */
    mask: new Float32Array(0),
    /* the hand: where it is, where it was last stamped, and how
       present it is (for the lean, which follows it out) */
    hx: -999,
    hy: -999,
    lx: NaN,
    ly: NaN,
    near: 0,
    inside: false,
    /* rings going out from presses */
    rings: [] as { x: number; y: number; t: number }[],
    deal: 0,
    tick: 0,
    raf: 0,
    ratio: 1,
    still: false,
  })

  useEffect(() => {
    knobs.current = { glyphs, reach, trail, pull, rest, hot }
  })

  /* MacWall: the boxes the words sit in, in the block's own pixels.
     A Range over each marked element measures its text and buttons,
     not the full-width block around them. */
  const clearBoxes = () => {
    const el = root.current
    const host = el?.parentElement
    if (!el || !host || !fill) return []
    const base = el.getBoundingClientRect()
    return [...host.querySelectorAll("[data-wake-clear]")].map((node) => {
      const range = document.createRange()
      range.selectNodeContents(node)
      const r = range.getBoundingClientRect()
      return {
        x0: r.left - base.left,
        y0: r.top - base.top,
        x1: r.right - base.left,
        y1: r.bottom - base.top,
      }
    })
  }

  /* the grid for a character size, cut to the shape */
  const build = () => {
    const s = st.current
    const c = cv.current
    if (!c) return
    if (fill && root.current) {
      const r = root.current.getBoundingClientRect()
      s.w = Math.max(1, Math.round(r.width))
      s.h = Math.max(1, Math.round(r.height))
    }
    const w = s.w,
      h = s.h
    const r = Math.min(2, window.devicePixelRatio || 1)
    s.ratio = r
    c.width = Math.round(w * r)
    c.height = Math.round(h * r)
    c.style.width = `${w}px`
    c.style.height = `${h}px`
    /* which way round the shading reads: is the ink light (a dark page)? */
    const ink = getComputedStyle(c)
      .color.match(/[\d.]+/g)
      ?.map(Number) ?? [0, 0, 0]
    const dark = ink[0] * 0.299 + ink[1] * 0.587 + ink[2] * 0.114 > 128
    /* rows a little tighter than the face's own leading, so the
       resting dots sit on an even grid rather than in stripes */
    s.ch = size * 0.82
    s.cw = size * 0.62
    /* a hidden block measures 1px: an empty grid, not a negative one */
    s.cols = Math.max(0, Math.floor(w / s.cw - 0.5))
    s.rows = Math.max(0, Math.floor(h / s.ch))
    s.font = `500 ${size}px ${MONO}`
    s.heat = new Float32Array(s.cols * s.rows)
    s.mask = new Float32Array(s.cols * s.rows)
    const boxes = clearBoxes()
    /* the grid centred in the block, whatever is left over split */
    const ox = (s.ox = (w - s.cols * s.cw) / 2),
      oy = (s.oy = (h - s.rows * s.ch) / 2)
    for (let j = 0; j < s.rows; j++) {
      for (let i = 0; i < s.cols; i++) {
        const px = ox + (i + 0.5 + (j & 1) * 0.5) * s.cw,
          py = oy + (j + 0.5) * s.ch
        const x = px - w / 2,
          y = py - h / 2
        let m = !fill
          ? cube(x, y, dark)
          : shape === "mountains"
            ? mountains(px, py, w, h, Math.min(peak, h * 0.8))
            : blocks(x, y, dark, cubeSize)
        /* MacWall: the dots shrink to nothing as they near the words,
           over about two cubes' width, so the text sits on clear black
           and the pattern frames it rather than running under it */
        for (const b of boxes) {
          const dx = Math.max(0, b.x0 - px, px - b.x1)
          const dy = Math.max(0, b.y0 - py, py - b.y1)
          const d = Math.hypot(dx, dy)
          m *= smooth(clamp((d - 12) / margin, 0, 1))
        }
        s.mask[j * s.cols + i] = m < 0.02 ? 0 : m
      }
    }
  }

  /* heat dropped on the grid in a soft round at a point */
  const stamp = (x: number, y: number, rad: number, amt: number) => {
    const s = st.current
    x -= s.ox
    y -= s.oy
    const c0 = Math.max(0, Math.floor((x - rad) / s.cw))
    const c1 = Math.min(s.cols - 1, Math.ceil((x + rad) / s.cw))
    const r0 = Math.max(0, Math.floor((y - rad) / s.ch))
    const r1 = Math.min(s.rows - 1, Math.ceil((y + rad) / s.ch))
    const R2 = rad * rad
    for (let j = r0; j <= r1; j++) {
      const dy = (j + 0.5) * s.ch - y
      for (let i = c0; i <= c1; i++) {
        const dx = (i + 0.5) * s.cw - x
        const q = (dx * dx + dy * dy) / R2
        if (q >= 1) continue
        const t = 1 - q
        const k = j * s.cols + i
        s.heat[k] = Math.min(1, s.heat[k] + amt * t * t)
      }
    }
  }

  /* the wake's width: one cell's worth at 0, a broad swathe at 100 */
  const radius = () => 12 + (clamp(knobs.current.reach, 0, 100) / 100) * 58

  const paint = () => {
    const s = st.current
    const c = cv.current
    if (!c || !s.cols) return
    const g = c.getContext("2d")!
    g.setTransform(s.ratio, 0, 0, s.ratio, 0, 0)
    g.clearRect(0, 0, s.w, s.h)
    /* one ink for everything, the theme's own */
    g.fillStyle = getComputedStyle(c).color
    /* the resting dot: a real circle rather than a full stop, so
       it can be bigger than the face draws one */
    /* a halftone: the dot's AREA follows the density, up to nearly
       touching its neighbours where the shape is fullest */
    const dot = Math.min(s.cw, s.ch) * 0.44
    g.font = s.font
    g.textAlign = "center"
    g.textBaseline = "middle"
    const ramp = RAMPS[knobs.current.glyphs] ?? RAMPS.Classic
    const top = ramp.length - 1
    const rest = clamp(knobs.current.rest, 0, 1)
    const hot = clamp(knobs.current.hot, 0, 1)
    /* the lean: up to most of a cell toward the hand, fading with
       distance over twice the wake's width */
    const lean = (clamp(knobs.current.pull, 0, 100) / 100) * s.near
    const rad = radius()
    const far = rad * 2
    const far2 = far * far
    /* the hand's own heat, worked out fresh each frame rather than
       stored, so it never cools: a hand at rest keeps its patch */
    const R2 = rad * rad
    /* the rings, as a band that passes rather than heat that stays:
       a press leaves nothing behind it, only the wave going out */
    const rings = s.rings.map((r) => {
      /* slow and smooth: it eases out as it spreads, a soft wide band
         that fades over its whole life rather than snapping off */
      const p = r.t / RING_S
      const e = 1 - Math.pow(1 - p, 3)
      return {
        x: r.x,
        y: r.y,
        R: 8 + e * 260,
        amp: 0.6 * (1 - p) * (1 - p) * Math.min(1, p * 6),
      }
    })
    /* MacWall: every resting dot goes into one path, filled once at
       the end, so a band of ten thousand dots is one draw call; the
       glyphs are text and leave the path alone */
    g.beginPath()
    for (let j = 0; j < s.rows; j++) {
      const y = s.oy + (j + 0.5) * s.ch
      for (let i = 0; i < s.cols; i++) {
        const k = j * s.cols + i
        const m = s.mask[k]
        if (m <= 0) continue
        /* odd rows sit half a cell over: a halftone screen */
        const cx = s.ox + (i + 0.5 + (j & 1) * 0.5) * s.cw
        let h = s.heat[k]
        if (s.near > 0.002) {
          const q = ((cx - s.hx) ** 2 + (y - s.hy) ** 2) / R2
          if (q < 1) h = Math.max(h, 0.95 * s.near * (1 - q) * (1 - q))
        }
        for (const r of rings) {
          /* a wide band, so the ring is a soft swell rather than a line */
          const d = (Math.hypot(cx - r.x, y - r.y) - r.R) / 24
          if (d > -2.5 && d < 2.5) h += r.amp * Math.exp(-d * d)
        }
        /* the faint faces take a little less of the wake, but only a
           little: scaled by the density outright, the lightest face
           never got warm enough to show a glyph at all */
        h *= 0.55 + 0.45 * m
        const v = Math.min(1, h)
        /* the warm part shimmers, the cold field holds still */
        let u = v * top + 0.5
        if (h > COLD) u += (hash(k, s.deal) - 0.5) * 1.6 * Math.min(1, h * 2)
        const idx = clamp(Math.floor(u), 1, top)
        let x = cx
        let yy = y
        if (lean > 0.002) {
          const dx = s.hx - x,
            dy = s.hy - yy
          const d2 = dx * dx + dy * dy
          if (d2 < far2) {
            const f = 1 - d2 / far2
            const d = Math.sqrt(d2) || 1
            /* toward the hand by a share of the gap, never past it */
            const mv = Math.min(d * 0.6, 14 * lean * f * f)
            x += (dx / d) * mv
            yy += (dy / d) * mv
          }
        }
        /* cold, or the lightest step: the dot, smaller toward the
           shape's edge, so the wake fades back into the field
           without a glyph popping in or out */
        if (h <= COLD || idx === 1) {
          const r = Math.max(0.45, dot * Math.sqrt(m))
          g.moveTo(x + r, yy)
          g.arc(x, yy, r, 0, Math.PI * 2)
          continue
        }
        /* MacWall: a glyph brightens with its heat, from the field's
           own strength up to `hot` */
        g.globalAlpha = rest + (hot - rest) * v
        g.fillText(ramp[idx], x, yy)
      }
    }
    g.globalAlpha = rest
    g.fill()
    g.globalAlpha = 1
  }

  /* the loop runs only while the wake is warm or the hand is moving */
  const run = () => {
    const s = st.current
    if (s.raf || s.still) return
    let prev = performance.now()
    const step = (t: number) => {
      const dt = Math.min(0.05, (t - prev) / 1000)
      prev = t
      /* the cooling: the same fraction off every cell, so a trail
         of seconds T is down to a twentieth after T */
      const keep = Math.exp((-dt * 3) / Math.max(0.1, knobs.current.trail))
      let warm = 0
      for (let k = 0; k < s.heat.length; k++) {
        const h = s.heat[k] * keep
        s.heat[k] = h < 0.003 ? 0 : h
        if (h > warm) warm = h
      }
      /* the rings run outward for RING_S and are gone */
      s.rings = s.rings.filter((r) => (r.t += dt) < RING_S)
      /* the lean follows the hand in and out */
      s.near += ((s.inside ? 1 : 0) - s.near) * (1 - Math.pow(0.004, dt))
      s.tick += dt
      if (s.tick > 0.07) {
        s.tick = 0
        s.deal++
      }
      paint()
      const still =
        warm === 0 &&
        !s.rings.length &&
        Math.abs((s.inside ? 1 : 0) - s.near) < 0.004
      s.raf = still ? 0 : requestAnimationFrame(step)
    }
    s.raf = requestAnimationFrame(step)
  }

  /* the pointer in the block's own units — the wall zooms cards */
  const where = (e: Point) => {
    const r = root.current!.getBoundingClientRect()
    const k = r.width / st.current.w || 1
    return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k }
  }

  /* the hand stamps along the whole line since its last frame, a
     stamp every third of a radius, so a flick is one stroke */
  const move = (e: Point) => {
    const s = st.current
    if (s.still) return
    const { x, y } = where(e)
    const rad = radius()
    if (Number.isNaN(s.lx)) {
      s.lx = x
      s.ly = y
    }
    const d = Math.hypot(x - s.lx, y - s.ly)
    const n = Math.max(1, Math.ceil(d / (rad / 3)))
    for (let k = 1; k <= n; k++) {
      const f = k / n
      stamp(s.lx + (x - s.lx) * f, s.ly + (y - s.ly) * f, rad, 0.5)
    }
    s.lx = x
    s.ly = y
    s.hx = x
    s.hy = y
    s.inside = true
    run()
  }
  const enter = (e: Point) => {
    st.current.lx = NaN
    move(e)
  }
  const leave = () => {
    const s = st.current
    s.inside = false
    s.lx = NaN
    run()
  }
  const press = (e: Point) => {
    if (st.current.still) return
    const { x, y } = where(e)
    st.current.rings.push({ x, y, t: 0 })
    run()
  }
  /* MacWall: kept current so the listeners on the parent, attached
     once, always reach this render's closures */
  const handlers = useRef({ enter, move, leave, press })
  useEffect(() => {
    handlers.current = { enter, move, leave, press }
  })

  useEffect(() => {
    /* MacWall: reduced motion keeps the still field and no wake */
    st.current.still = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
    build()
    paint()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size, fill, cubeSize, shape, peak, margin])
  useEffect(() => {
    paint()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [glyphs, rest, hot])
  useEffect(() => {
    const s = st.current
    return () => {
      cancelAnimationFrame(s.raf)
      s.raf = 0
    }
  }, [])
  useEffect(() => {
    /* a theme flip turns the shading round, so the field is rebuilt */
    const mo = new MutationObserver(() => {
      build()
      paint()
    })
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    })
    return () => mo.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /* MacWall, fill mode: the field follows its parent's size (and the
     words' boxes, which move as the text wraps), and the pointer is
     read off the parent, since the words and buttons sit on top */
  useEffect(() => {
    const el = root.current
    const host = el?.parentElement
    if (!fill || !el || !host) return
    let frame = 0
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        build()
        paint()
      })
    })
    ro.observe(el)
    /* a touch drag is a scroll, so a finger only drops a ring */
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType !== "touch") handlers.current.enter(e)
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "touch") handlers.current.move(e)
    }
    const onLeave = () => handlers.current.leave()
    const onDown = (e: PointerEvent) => handlers.current.press(e)
    host.addEventListener("pointerenter", onEnter)
    host.addEventListener("pointermove", onMove)
    host.addEventListener("pointerleave", onLeave)
    host.addEventListener("pointerdown", onDown)
    return () => {
      cancelAnimationFrame(frame)
      ro.disconnect()
      host.removeEventListener("pointerenter", onEnter)
      host.removeEventListener("pointermove", onMove)
      host.removeEventListener("pointerleave", onLeave)
      host.removeEventListener("pointerdown", onDown)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fill])

  if (fill) {
    return (
      <div
        ref={root}
        className={cn("asc asc-fill", className)}
        aria-hidden="true"
      >
        <canvas ref={cv} className="asc-canvas" />
      </div>
    )
  }

  return (
    <div
      ref={root}
      className={cn("asc", className)}
      style={{ width: W, height: H }}
      onPointerEnter={enter}
      onPointerMove={move}
      onPointerLeave={leave}
      onPointerDown={press}
      role="img"
      aria-label={label}
    >
      <canvas
        ref={cv}
        className="asc-canvas"
        style={{ width: W, height: H }}
        aria-hidden="true"
      />
    </div>
  )
}

/** The same component under the name it was asked for. */
export { AsciiWake as ASCIIWake }

/* a stable 0..1 per cell per deal, so the shimmer is noise that
   holds for a few frames rather than flicker every frame */
function hash(k: number, n: number) {
  let h = (k * 374761393 + n * 668265263) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
