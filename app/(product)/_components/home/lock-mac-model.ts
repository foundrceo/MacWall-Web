import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  RepeatWrapping,
  Shape,
  ShapeGeometry,
  SRGBColorSpace,
  Vector2,
} from "three"
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"

import { APPLE_LOGO_PATH } from "@/components/brand/apple-logo-path"

/**
 * The parts of the 14-inch OLED MacBook Pro, in centimetres, from Apple's
 * published figures: 31.08 × 21.63 × 1.50 cm, a 3024 × 1986 display at 254 ppi
 * with a camera pill, 78 keys with a full-height function row, MagSafe, two
 * Thunderbolt and headphones on the left, HDMI, Thunderbolt and SDXC on the
 * right. No model file: everything is drawn here.
 */
export const W = 31.08
export const D = 21.63
export const BASE = 1.08
export const LID = { h: 21.16, depth: 0.36 }
export const DISPLAY = { w: (3024 / 254) * 2.54, h: (1986 / 254) * 2.54, top: 0.42 }

const PITCH = 1.9
const ROW = 1.86
export const WELL = { w: 14.5 * PITCH + 0.16, h: 6 * ROW + 0.1, y: D / 2 - 1.55, depth: 0.16 }
export const PAD = { w: 13, h: 8, y: -D / 2 + 0.52 + 4 }

type Edge = { x: number; y: number; nx: number; ny: number }

/** A rectangle with Apple's continuous corners: the curve eases into the sides. */
export function outline(w: number, h: number, r: number, steps = 14, power = 2.5): Edge[] {
  const points: Edge[] = []
  const corners = [
    [w / 2 - r, h / 2 - r, 0],
    [-w / 2 + r, h / 2 - r, 1],
    [-w / 2 + r, -h / 2 + r, 2],
    [w / 2 - r, -h / 2 + r, 3],
  ]
  for (const [cx, cy, quarter] of corners)
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * (Math.PI / 2)
      const c = Math.max(0, Math.cos(t))
      const s = Math.max(0, Math.sin(t))
      const px = r * c ** (2 / power)
      const py = r * s ** (2 / power)
      let nx = c ** (2 - 2 / power)
      let ny = s ** (2 - 2 / power)
      const n = Math.hypot(nx, ny)
      nx /= n
      ny /= n
      const turn = (x: number, y: number) =>
        quarter === 0 ? [x, y] : quarter === 1 ? [-y, x] : quarter === 2 ? [-x, -y] : [y, -x]
      const [ox, oy] = turn(px, py)
      const [ux, uy] = turn(nx, ny)
      points.push({ x: cx + ox, y: cy + oy, nx: ux, ny: uy })
    }
  return points
}

const vectors = (edge: Edge[], inset = 0) =>
  edge.map((p) => new Vector2(p.x - p.nx * inset, p.y - p.ny * inset))

export const plate = (w: number, h: number, r: number, power?: number) =>
  new ShapeGeometry(new Shape(vectors(outline(w, h, r, 14, power))))

/** A cut through the body: how far out, how high, and which way it faces. */
type Cut = { out: number; z: number; nx: number; nz: number }

function arc(out: number, z: number, r: number, from: number, to: number, steps: number): Cut[] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const a = ((from + ((to - from) * i) / steps) * Math.PI) / 180
    return { out: out + r * Math.cos(a), z: z + r * Math.sin(a), nx: Math.cos(a), nz: Math.sin(a) }
  })
}

/** Runs a cut around an outline. `inside` faces it inwards, for a recess. */
function loft(edge: Edge[], cuts: Cut[], inside = false) {
  const n = edge.length
  const position: number[] = []
  const normal: number[] = []
  const uv: number[] = []
  const index: number[] = []
  for (const cut of cuts)
    for (const p of edge) {
      const x = p.x + p.nx * cut.out
      const y = p.y + p.ny * cut.out
      position.push(x, y, cut.z)
      normal.push(p.nx * cut.nx, p.ny * cut.nx, cut.nz)
      uv.push((x + y) * 0.2, (cut.z + y) * 0.2)
    }
  for (let i = 0; i < cuts.length - 1; i++)
    for (let j = 0; j < n; j++) {
      const a = i * n + j
      const b = i * n + ((j + 1) % n)
      const c = a + n
      const d = b + n
      if (inside) index.push(c, b, d, c, a, b)
      else index.push(c, d, b, c, b, a)
    }
  const g = new BufferGeometry()
  g.setAttribute("position", new BufferAttribute(new Float32Array(position), 3))
  g.setAttribute("normal", new BufferAttribute(new Float32Array(normal), 3))
  g.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2))
  g.setIndex(index)
  return g
}

function cap(edge: Edge[], inset: number, z: number, up: boolean, hole?: Edge[]) {
  const shape = new Shape(vectors(edge, inset))
  if (hole) shape.holes.push(new Shape(vectors(hole).reverse()))
  const g = new ShapeGeometry(shape)
  g.translate(0, 0, z)
  const uv = g.getAttribute("uv")
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.2, uv.getY(i) * 0.2)
  if (!up) {
    const index = g.getIndex()!
    for (let i = 0; i < index.count; i += 3) {
      const a = index.getX(i)
      index.setX(i, index.getX(i + 1))
      index.setX(i + 1, a)
    }
    const normal = g.getAttribute("normal")
    for (let i = 0; i < normal.count; i++) normal.setZ(i, -1)
  }
  return g
}

/** The base: a crisp top edge, a flat side, and the deep curve underneath. */
export function baseGeometry() {
  const edge = outline(W, D, 1.25)
  const well = outline(WELL.w, WELL.h, 0.34, 6).map((p) => ({ ...p, y: p.y + WELL.y - WELL.h / 2 }))
  return mergeGeometries([
    cap(edge, 0.05, 0, true, well),
    loft(edge, [...arc(-0.05, -0.05, 0.05, 90, 0, 5), ...arc(-0.52, -BASE + 0.52, 0.52, 0, -90, 16)]),
    cap(edge, 0.52, -BASE, false),
    loft(well, [
      { out: 0, z: 0, nx: -1, nz: 0 },
      { out: 0, z: -WELL.depth, nx: -1, nz: 0 },
    ], true),
  ])
}

/** The machined rim around the display, polished brighter than the shell. */
export const rimGeometry = () => loft(outline(W, LID.h, 1.25), arc(-0.09, -0.09, 0.09, 90, 0, 8))

/** The lid's aluminium, its display side at z = 0. */
export function lidGeometry() {
  const edge = outline(W, LID.h, 1.25)
  return mergeGeometries([
    cap(edge, 0.09, 0, true),
    loft(edge, [{ out: 0, z: -0.09, nx: 1, nz: 0 }, ...arc(-0.15, -LID.depth + 0.15, 0.15, 0, -90, 9)]),
    cap(edge, 0.15, -LID.depth, false),
  ])
}

/** Apple's logo for the back of the lid: centred, upright when it is open, facing -z. */
export function logoGeometry(height: number) {
  const { paths } = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${APPLE_LOGO_PATH}"/></svg>`)
  const mark = new ShapeGeometry(paths.flatMap((path) => SVGLoader.createShapes(path)), 32)
  const k = height / 24
  // An SVG's y runs down, so half a turn in the plane stands it up as seen from behind.
  mark.translate(-12, -12, 0).rotateZ(Math.PI).scale(k, k, 1)
  // Face it backwards.
  const index = mark.getIndex()!
  for (let i = 0; i < index.count; i += 3) {
    const first = index.getX(i)
    index.setX(i, index.getX(i + 1))
    index.setX(i + 1, first)
  }
  const normal = mark.getAttribute("normal")
  for (let i = 0; i < normal.count; i++) normal.setXYZ(i, 0, 0, -1)
  return mark
}

/** One key: soft top edges, and a dished top that catches light at its rim. */
function keyGeometry(w: number, h: number, x: number, y: number) {
  const edge = outline(w, h, 0.24, 4, 2.3)
  const side = loft(edge, [
    ...arc(-0.045, -0.035, 0.045, 80, 8, 4),
    { out: 0.01, z: -WELL.depth, nx: 1, nz: 0.05 },
  ])
  const position = [0, 0, 0.0095]
  const normal = [0, 0, 1]
  const uv = [0, 0]
  const index: number[] = []
  // Two rings: the rim leans in a touch, then the middle is level.
  const n = edge.length
  for (const [inset, lean] of [[0.038, 0.07], [0.22, 0]])
    for (const p of edge) {
      position.push(p.x - p.nx * inset, p.y - p.ny * inset, 0.0095)
      normal.push(-p.nx * lean, -p.ny * lean, 1)
      uv.push(0, 0)
    }
  for (let i = 0; i < n; i++) {
    const next = (i + 1) % n
    const [a, b, c, d] = [i + 1, next + 1, i + 1 + n, next + 1 + n]
    index.push(a, b, d, a, d, c, 0, c, d)
  }
  const top = new BufferGeometry()
  top.setAttribute("position", new BufferAttribute(new Float32Array(position), 3))
  top.setAttribute("normal", new BufferAttribute(new Float32Array(normal), 3))
  top.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2))
  top.setIndex(index)
  const key = mergeGeometries([side, top])
  key.translate(x, y, 0)
  return key
}

type KeySpec = {
  units: number
  /** One centred letter, or a pair stacked shifted over plain. */
  main?: string
  over?: string
  /** A word in the lower corner, and the symbol above it. */
  word?: string
  sign?: string
  right?: boolean
  icon?: number
}

const letters = (row: string): KeySpec[] => row.split("").map((main) => ({ units: 1, main }))
const pairs = (row: string): KeySpec[] => row.split(" ").map((p) => ({ units: 1, over: p[0], main: p[1] }))
const ROWS: KeySpec[][] = [
  [{ units: 1.5, word: "esc" }, ...Array.from({ length: 12 }, (_, icon) => ({ units: 1, icon })), { units: 1, icon: 12 }],
  [...pairs("~` !1 @2 #3 $4 %5 ^6 &7 *8 (9 )0 _- +="), { units: 1.5, word: "delete", right: true }],
  [{ units: 1.5, word: "tab" }, ...letters("QWERTYUIOP"), ...pairs("{[ }] |\\")],
  [{ units: 1.75, word: "caps lock", sign: "•" }, ...letters("ASDFGHJKL"), ...pairs(":; \"'"), { units: 1.75, word: "return", right: true }],
  [{ units: 2.25, word: "shift" }, ...letters("ZXCVBNM"), ...pairs("<, >. ?/"), { units: 2.25, word: "shift", right: true }],
  [
    { units: 1, word: "fn" },
    { units: 1, word: "control", sign: "⌃" },
    { units: 1, word: "option", sign: "⌥" },
    { units: 1.25, word: "command", sign: "⌘" },
    { units: 5 },
    { units: 1.25, word: "command", sign: "⌘", right: true },
    { units: 1, word: "option", sign: "⌥", right: true },
  ],
]
const FONT = `-apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif`

/** The function row's symbols, drawn about (0, 0) in a box of about 1. */
function drawIcon(ink: CanvasRenderingContext2D, icon: number) {
  const line = (...points: number[]) => {
    ink.beginPath()
    for (let i = 0; i < points.length; i += 2)
      if (i) ink.lineTo(points[i], points[i + 1])
      else ink.moveTo(points[i], points[i + 1])
  }
  const triangle = (x: number, dir: number) => {
    line(x, -0.3, x + 0.42 * dir, 0, x, 0.3)
    ink.fill()
  }
  const speaker = (waves: number) => {
    line(-0.5, -0.12, -0.32, -0.12, -0.08, -0.34, -0.08, 0.34, -0.32, 0.12, -0.5, 0.12)
    ink.fill()
    for (let i = 1; i <= waves; i++) {
      ink.beginPath()
      ink.arc(-0.05, 0, i * 0.18, -0.8, 0.8)
      ink.stroke()
    }
  }
  if (icon < 2) {
    ink.beginPath()
    ink.arc(0, 0, icon ? 0.2 : 0.15, 0, 7)
    ink.stroke()
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4
      const from = icon ? 0.34 : 0.3
      const to = icon ? 0.5 : 0.36
      line(Math.cos(a) * from, Math.sin(a) * from, Math.cos(a) * to, Math.sin(a) * to)
      ink.stroke()
    }
  } else if (icon === 2) {
    ink.strokeRect(-0.5, -0.32, 0.55, 0.64)
    ink.strokeRect(0.17, -0.32, 0.33, 0.27)
    ink.strokeRect(0.17, 0.05, 0.33, 0.27)
  } else if (icon === 3) {
    ink.beginPath()
    ink.arc(-0.08, -0.08, 0.26, 0, 7)
    ink.stroke()
    line(0.12, 0.12, 0.38, 0.38)
    ink.stroke()
  } else if (icon === 4) {
    ink.beginPath()
    ink.roundRect(-0.13, -0.48, 0.26, 0.56, 0.13)
    ink.stroke()
    ink.beginPath()
    ink.arc(0, -0.04, 0.28, 0.1, Math.PI - 0.1)
    ink.stroke()
    line(0, 0.24, 0, 0.44)
    ink.stroke()
  } else if (icon === 5) {
    ink.beginPath()
    ink.arc(0, 0, 0.38, 0.5, 5.1)
    ink.quadraticCurveTo(-0.12, 0.12, 0.33, 0.18)
    ink.stroke()
  } else if (icon === 6) {
    triangle(-0.02, -1)
    triangle(0.42, -1)
  } else if (icon === 7) {
    triangle(-0.42, 1)
    ink.fillRect(0.14, -0.28, 0.1, 0.56)
    ink.fillRect(0.34, -0.28, 0.1, 0.56)
  } else if (icon === 8) {
    triangle(-0.42, 1)
    triangle(0.02, 1)
  } else if (icon < 12) speaker(icon === 9 ? 0 : icon === 10 ? 1 : 3)
}

/** 78 keys, their legends, and the backlight that leaks around them. */
export function keyboard() {
  const scale = 96
  const sheet = () => {
    const canvas = document.createElement("canvas")
    canvas.width = Math.round(WELL.w * scale)
    canvas.height = Math.round(WELL.h * scale)
    return canvas
  }
  const legends = sheet()
  const ink = legends.getContext("2d")!
  ink.fillStyle = ink.strokeStyle = "#fff"
  ink.textBaseline = "middle"
  const leak = document.createElement("canvas")
  leak.width = 1024
  leak.height = Math.round((1024 * WELL.h) / WELL.w)
  const glow = leak.getContext("2d")!
  glow.fillStyle = "#000"
  glow.fillRect(0, 0, leak.width, leak.height)
  const small = leak.width / WELL.w

  const keys: BufferGeometry[] = []
  const left = (-14.5 * PITCH) / 2
  const place = (x: number, y: number, w: number, h: number) => {
    keys.push(keyGeometry(w, h, x, y))
    glow.shadowColor = "#dfe8ff"
    glow.shadowBlur = 0.12 * small
    glow.strokeStyle = "rgba(223,232,255,0.55)"
    glow.lineWidth = 0.05 * small
    glow.strokeRect((x - w / 2 + WELL.w / 2) * small, (WELL.y - y - h / 2) * small, w * small, h * small)
  }
  const text = (value: string, x: number, y: number, size: number, align: CanvasTextAlign = "center", weight = 500) => {
    ink.font = `${weight} ${size * scale}px ${FONT}`
    ink.textAlign = align
    ink.fillText(value, x * scale, y * scale)
  }

  ROWS.forEach((row, r) => {
    let x = left
    const y = WELL.y - 0.05 - ROW * (r + 0.5)
    for (const key of row) {
      const w = key.units * PITCH
      const cx = x + w / 2
      place(cx, y, w - 0.17, ROW - 0.17)
      const px = cx + WELL.w / 2
      const py = WELL.y - y
      const inset = w / 2 - 0.3
      if (key.word) {
        text(key.word, px + (key.right ? inset : -inset), py + 0.46, 0.3, key.right ? "right" : "left")
        if (key.sign === "•") text("•", px - inset + 0.05, py - 0.42, 0.3)
        else if (key.sign) text(key.sign, px + (key.right ? -1 : 1) * inset, py - 0.4, 0.38, key.right ? "left" : "right")
        if (key.word === "fn") {
          // The globe.
          ink.lineWidth = 0.03 * scale
          ink.save()
          ink.translate((px + 0.4) * scale, (py - 0.38) * scale)
          for (const squash of [1, 0.45]) {
            ink.beginPath()
            ink.ellipse(0, 0, 0.17 * squash * scale, 0.17 * scale, 0, 0, 7)
            ink.stroke()
          }
          ink.beginPath()
          ink.moveTo(-0.17 * scale, 0)
          ink.lineTo(0.17 * scale, 0)
          ink.stroke()
          ink.restore()
        }
      } else if (key.over) {
        text(key.over, px, py - 0.34, 0.46)
        text(key.main!, px, py + 0.32, 0.46)
      } else if (key.main) text(key.main, px, py, 0.62)
      if (key.icon !== undefined && key.icon < 12) {
        ink.save()
        ink.translate(px * scale, (py - 0.18) * scale)
        ink.scale(0.5 * scale, 0.5 * scale)
        ink.lineWidth = 0.075
        ink.lineJoin = ink.lineCap = "round"
        drawIcon(ink, key.icon)
        ink.restore()
        text(`F${key.icon + 1}`, px, py + 0.5, 0.22)
      }
      x += w
    }
    if (r < 5) return
    // The arrows: half-height, up and down sharing one slot.
    const half = (ROW - 0.17 - 0.07) / 2
    for (const [i, up, angle] of [[0, 0, 180], [1, 1, 270], [1, 0, 90], [2, 0, 0]]) {
      const cx = x + PITCH * (i + 0.5)
      const cy = y + (up ? 1 : -1) * (half / 2 + 0.035)
      place(cx, cy, PITCH - 0.17, half)
      ink.save()
      ink.translate((cx + WELL.w / 2) * scale, (WELL.y - cy) * scale)
      ink.rotate((angle * Math.PI) / 180)
      ink.beginPath()
      ink.moveTo(-0.09 * scale, -0.13 * scale)
      ink.lineTo(0.12 * scale, 0)
      ink.lineTo(-0.09 * scale, 0.13 * scale)
      ink.fill()
      ink.restore()
    }
  })

  const texture = (canvas: HTMLCanvasElement) => {
    const t = new CanvasTexture(canvas)
    t.colorSpace = SRGBColorSpace
    t.anisotropy = 16
    return t
  }
  return { keys: mergeGeometries(keys), legends: texture(legends), leak: texture(leak) }
}

/** The speaker holes: fine, staggered, drilled right through. */
export function speakerHoles(columns: number, rows: number) {
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 64
  const ink = canvas.getContext("2d")!
  ink.fillStyle = "#000"
  for (const [x, y] of [[16, 16], [48, 48]]) {
    ink.beginPath()
    ink.arc(x, y, 11, 0, 7)
    ink.fill()
  }
  const t = new CanvasTexture(canvas)
  t.wrapS = t.wrapT = RepeatWrapping
  t.repeat.set(columns, rows)
  t.anisotropy = 16
  return t
}

/** Bead-blasted aluminium: the grain only changes how sharply it shines. */
export function grain() {
  const size = 256
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = size
  const ink = canvas.getContext("2d")!
  const image = ink.createImageData(size, size)
  let seed = 7
  for (let i = 0; i < image.data.length; i += 4) {
    seed = (seed * 16807) % 2147483647
    const v = 205 + (seed / 2147483647) * 50
    image.data[i] = image.data[i + 1] = image.data[i + 2] = v
    image.data[i + 3] = 255
  }
  ink.putImageData(image, 0, 0)
  const t = new CanvasTexture(canvas)
  t.wrapS = t.wrapT = RepeatWrapping
  t.repeat.set(1.6, 1.6)
  t.anisotropy = 8
  return t
}

/** The openings on each side, `at` measured from the hinge end. */
export const PORTS = {
  left: [
    { at: 2.1, w: 1.75, h: 0.36, pins: 5 },
    { at: 4.35, w: 0.9, h: 0.32, tongue: true },
    { at: 6.05, w: 0.9, h: 0.32, tongue: true },
    { at: 7.75, w: 0.4, h: 0.4 },
  ],
  right: [
    { at: 2.35, w: 1.5, h: 0.5, tongue: true },
    { at: 4.6, w: 0.9, h: 0.32, tongue: true },
    { at: 7.1, w: 2.5, h: 0.27 },
  ],
} as const
