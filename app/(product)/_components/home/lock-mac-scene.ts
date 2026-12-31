import {
  AdditiveBlending,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Group,
  LinearFilter,
  LinearMipmapLinearFilter,
  type Material,
  Matrix3,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NeutralToneMapping,
  NoColorSpace,
  OrthographicCamera,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Texture,
  Vector2,
  Vector3,
  VideoTexture,
  WebGLRenderer,
  WebGLRenderTarget,
} from "three"

import {
  BASE,
  baseGeometry,
  D,
  DISPLAY,
  grain,
  keyboard,
  LID,
  lidGeometry,
  logoGeometry,
  PAD,
  plate,
  PORTS,
  rimGeometry,
  speakerHoles,
  W,
  WELL,
} from "./lock-mac-model"
import { requestPicture } from "./lock-picture"

/**
 * The OLED MacBook Pro for the Lock Screen story. Its display plays the page's
 * own recordings, and is also the light in the room: every frame it is drawn
 * once more, small and blurred, and the aluminium and keys mirror that.
 * Loaded on its own (three.js) only as the story nears the window.
 */

const DISPLAY_RATIO = DISPLAY.w / DISPLAY.h

/** What GSAP animates. Angles are degrees. */
export type MacPose = {
  /** 0 closed, 110 open. */
  lid: number
  turn: number
  tilt: number
  roll: number
  /** Share of the view the Mac is moved by, -0.5 to 0.5. */
  x: number
  y: number
  zoom: number
  /** The screen fading out, the one fading in, and how far along they are. */
  from: number
  to: number
  mix: number
  /** The display's brightness. */
  power: number
}

export type MacScreen = {
  image: string
  video?: string
  loop?: boolean
  /** Where a taller picture is held, 0 its top to 1 its bottom. */
  hold?: number
}

/** A dark studio with long softboxes, so black aluminium still has edges. */
function studio(renderer: WebGLRenderer) {
  const room = new Scene()
  room.background = new Color(0x08080a)
  // A softbox fades to its edges, so its reflection never shows as a hard band.
  const soft = document.createElement("canvas")
  soft.width = soft.height = 128
  const ink = soft.getContext("2d")!
  const image = ink.createImageData(128, 128)
  for (let i = 0; i < 128 * 128; i++) {
    const fall = (v: number) => Math.sin((Math.PI * (v + 0.5)) / 128) ** 0.7
    const v = 255 * fall(i % 128) * fall(Math.floor(i / 128))
    image.data.set([v, v, v, 255], i * 4)
  }
  ink.putImageData(image, 0, 0)
  const map = new CanvasTexture(soft)
  const box = (w: number, h: number, x: number, y: number, z: number, power: number, tint = 0xffffff) => {
    const m = new Mesh(
      new PlaneGeometry(w, h),
      new MeshBasicMaterial({ map, color: new Color(tint).multiplyScalar(power), side: 2, blending: AdditiveBlending, depthWrite: false })
    )
    m.position.set(x, y, z)
    m.lookAt(0, 0, 0)
    room.add(m)
  }
  // Overhead and off to one side: the closed lid falls from light to dark.
  box(13, 8, -6, 9, -3, 12)
  box(9, 6, 8, 9, -1, 2)
  // Tall strips left and right draw the bright line along every edge.
  box(3, 14, -12, 2, 3, 16, 0xf4f7ff)
  box(3, 14, 12, 2, 1, 12, 0xfff8f0)
  box(22, 5, 0, 5, -12, 2.6, 0xf2f6ff)
  box(14, 5, 0, 3, 13, 1.4)
  // High in front: the top rim of the open lid.
  box(26, 2.5, 0, 10, 8, 14)
  // Low in front: the back of the lid mirrors it while the Mac spins.
  box(18, 9, -5, -12, 6, 4.5)
  box(12, 8, 9, -12, 5, 3.5)
  // Low at both sides: the lid's back while it spins past.
  box(12, 10, -15, -10, 2, 3)
  box(12, 10, 15, -10, 2, 3)
  // Level in front: the thin front edge of the base.
  box(22, 3, 0, -5.5, 12, 5)
  const pmrem = new PMREMGenerator(renderer)
  const env = pmrem.fromScene(room, 0.02).texture
  pmrem.dispose()
  room.traverse((node) => {
    if (!(node instanceof Mesh)) return
    node.geometry.dispose()
    node.material.dispose()
  })
  map.dispose()
  return env
}

/**
 * Lets a material see the display: a mirror image that blurs with distance and
 * roughness, and a wash of its colour. Where the open lid stands in the way,
 * the studio behind it is no longer reflected.
 */
function litByDisplay(
  material: MeshStandardMaterial,
  uniforms: Record<string, { value: unknown }>,
  mirror: number,
  wash: number
) {
  material.dithering = true
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms, { dMirror: { value: mirror }, dWash: { value: wash } })
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform sampler2D dMap; uniform vec3 dC; uniform vec3 dX; uniform vec3 dY; uniform vec3 dN;
        uniform vec2 dHalf; uniform float dMirror; uniform float dWash;
        vec3 displayLight(vec2 p, float lod){
          return pow(textureLod(dMap, clamp(p * 0.5 + 0.5, 0.0, 1.0), lod).rgb, vec3(2.2));
        }`
      )
      .replace(
        "vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;",
        `vec3 fromDisplay = vec3(0.0);
        vec3 room = reflectedLight.indirectSpecular;
        vec3 dP = -vViewPosition - dC;
        float dFront = dot(dP, dN);
        if (dFront > 0.0) {
          vec3 dV = normalize(vViewPosition);
          vec3 dR = reflect(-dV, normal);
          float rough = material.roughness;
          vec3 f0 = mix(vec3(0.04), diffuseColor.rgb, metalnessFactor);
          float facing = pow(1.0 - clamp(dot(dV, normal), 0.0, 1.0), 5.0);
          vec3 F = f0 + (max(vec3(1.0 - rough), f0) - f0) * facing;
          float towards = -dot(dR, dN);
          if (towards > 0.0) {
            float t = dFront / towards;
            vec3 hit = dP + dR * t;
            vec2 q = vec2(dot(hit, dX), dot(hit, dY)) / dHalf;
            float spread = t * rough * 0.75 + 0.05;
            vec2 e = min(spread / dHalf + 0.02, 0.9);
            vec2 m = smoothstep(1.0 + e, 1.0 - e, abs(q));
            float seen = m.x * m.y;
            float lod = clamp(log2(1.0 + spread * 3.5), 0.0, 5.0);
            fromDisplay += displayLight(q, lod) * F * seen * dMirror;
            room *= 1.0 - seen * smoothstep(0.0, 0.25, towards);
          }
          // The wash: the nearest part of the display, spread wide.
          vec2 n = vec2(dot(dP, dX), dot(dP, dY)) / dHalf;
          vec2 near = clamp(n, vec2(-0.75, -0.55), vec2(0.75, 0.55));
          vec3 toward = (dX * near.x * dHalf.x + dY * near.y * dHalf.y) - dP;
          float d2 = dot(toward, toward);
          vec3 L = toward / sqrt(d2);
          float form = max(dot(normal, L), 0.0) * max(-dot(L, dN), 0.0) * 110.0 / (d2 + 60.0);
          fromDisplay += displayLight(near, 4.2) * form * dWash;
        }
        vec3 totalSpecular = reflectedLight.directSpecular + room + fromDisplay;`
      )
  }
}

const screenShader = {
  vertex: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  // Films and stills are already display colours: they go to the canvas as they are.
  fragment: `
    varying vec2 vUv;
    uniform sampler2D a; uniform sampler2D b;
    uniform vec4 fitA; uniform vec4 fitB;
    uniform float fade; uniform float power;
    void main(){
      vec3 ca = texture2D(a, vUv * fitA.xy + fitA.zw).rgb;
      vec3 cb = texture2D(b, vUv * fitB.xy + fitB.zw).rgb;
      gl_FragColor = vec4(mix(ca, cb, fade) * power, 1.0);
    }`,
}

type Slot = {
  spec: MacScreen
  still?: Texture
  picture?: ReturnType<typeof requestPicture>
  film?: VideoTexture
  video?: HTMLVideoElement
  filmReady: boolean
}

export type MacStage = {
  pose: MacPose
  /** Draw the pose as it is now. */
  render: () => void
  resize: () => void
  /** Rewind a film before it is shown again. */
  cue: (index: number) => void
  /** The screen whose film should run, or -1 for none. */
  play: (index: number, moving: boolean) => void
  /** Fetch a screen's picture and film ahead of its turn. */
  load: (index: number) => void
  /** Ask again for the pictures and films that never came. */
  retry: () => void
  dispose: () => void
}

/** Lets a waiting tap or scroll through before the next step. */
const breathe = () => new Promise<void>((resolve) => setTimeout(resolve, 0))

/**
 * Built in steps with a breath between them: in one go it held up a phone for
 * a few hundred milliseconds, right as the visitor scrolls towards it.
 * Undefined when `isGone` says the section left the page meanwhile.
 */
export async function createMacStage(
  canvas: HTMLCanvasElement,
  screens: readonly MacScreen[],
  pose: MacPose,
  onReady: () => void,
  isGone: () => boolean
): Promise<MacStage | undefined> {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" })
  renderer.outputColorSpace = SRGBColorSpace
  renderer.toneMapping = NeutralToneMapping
  renderer.setClearColor(0x000000, 0)

  const scene = new Scene()
  // What the display shows, small, for the metal and keys to mirror.
  const echo = new WebGLRenderTarget(192, 126, { generateMipmaps: true, minFilter: LinearMipmapLinearFilter, depthBuffer: false })
  /** True once the section is gone; frees what the graphics card holds so far. */
  const abandoned = async () => {
    await breathe()
    if (!isGone()) return false
    scene.environment?.dispose()
    echo.dispose()
    renderer.dispose()
    return true
  }
  if (await abandoned()) return
  scene.environment = studio(renderer)
  if (await abandoned()) return
  const camera = new PerspectiveCamera(24, 1, 1, 400)

  const light = {
    dMap: { value: echo.texture },
    dC: { value: new Vector3() },
    dX: { value: new Vector3() },
    dY: { value: new Vector3() },
    dN: { value: new Vector3() },
    dHalf: { value: new Vector2(DISPLAY.w / 2, DISPLAY.h / 2) },
  }

  const blasted = grain()
  const metal = new MeshStandardMaterial({ color: 0x2c2c2f, metalness: 1, roughness: 0.44, roughnessMap: blasted })
  litByDisplay(metal, light, 2.6, 0.035)
  const pad = new MeshStandardMaterial({ color: 0x2a2a2d, metalness: 1, roughness: 0.36 })
  litByDisplay(pad, light, 2.8, 0.035)
  const keyCap = new MeshStandardMaterial({ color: 0x040405, metalness: 0, roughness: 0.52, envMapIntensity: 0.2 })
  litByDisplay(keyCap, light, 1.3, 0.03)
  const hingeBlack = new MeshStandardMaterial({ color: 0x09090a, metalness: 0.4, roughness: 0.38, envMapIntensity: 0.5 })
  const rubber = new MeshStandardMaterial({ color: 0x08080a, metalness: 0, roughness: 0.9 })
  const black = new MeshBasicMaterial({ color: 0x000000 })
  const opening = new MeshBasicMaterial({ color: 0x020203 })
  const tongue = new MeshStandardMaterial({ color: 0x1c1c1e, metalness: 0.6, roughness: 0.6 })
  const pin = new MeshStandardMaterial({ color: 0x8a7440, metalness: 1, roughness: 0.35 })

  const mac = new Group()
  scene.add(mac)

  /* The base, drawn flat (x across, y away from you, z up). */
  const deck = new Group()
  deck.rotation.x = -Math.PI / 2
  mac.add(deck)
  const put = (parent: Group, mesh: Mesh, x: number, y: number, z: number) => {
    mesh.position.set(x, y, z)
    parent.add(mesh)
    return mesh
  }
  put(deck, new Mesh(baseGeometry(), metal), 0, 0, 0)

  if (await abandoned()) return
  const { keys, legends, leak } = keyboard()
  if (await abandoned()) return
  const wellY = WELL.y - WELL.h / 2
  put(deck, new Mesh(new PlaneGeometry(WELL.w, WELL.h), new MeshBasicMaterial({ map: leak, color: 0x8a8a8a })), 0, wellY, -WELL.depth + 0.002)
  deck.add(new Mesh(keys, keyCap))
  put(
    deck,
    new Mesh(
      new PlaneGeometry(WELL.w, WELL.h),
      new MeshBasicMaterial({ map: legends, transparent: true, depthWrite: false, opacity: 0.92 })
    ),
    0,
    wellY,
    0.013
  )
  // Touch ID: a ring set into the last key of the top row.
  const sensor = new MeshStandardMaterial({ color: 0x020203, metalness: 0, roughness: 0.55, envMapIntensity: 0.14 })
  litByDisplay(sensor, light, 1, 0.01)
  const touch = new Mesh(new CylinderGeometry(0.6, 0.6, 0.004, 48), sensor)
  touch.rotation.x = Math.PI / 2
  put(deck, touch, WELL.w / 2 - 0.08 - 0.95, WELL.y - 0.05 - 0.93, 0.012)

  const grille = (WELL.h - 0.3) / 0.115
  const holes = speakerHoles(9, Math.round(grille / 2))
  const drilled = new MeshBasicMaterial({ map: holes, transparent: true, depthWrite: false, opacity: 0.82 })
  for (const side of [-1, 1])
    put(deck, new Mesh(new PlaneGeometry(1.04, WELL.h - 0.3), drilled), side * (WELL.w / 2 + (W - WELL.w) / 4 + 0.02), wellY, 0.003)

  put(deck, new Mesh(plate(PAD.w + 0.07, PAD.h + 0.07, 0.5), black), 0, PAD.y, 0.002)
  put(deck, new Mesh(plate(PAD.w, PAD.h, 0.47), pad), 0, PAD.y, 0.005)

  // The scoop for a finger to open it by: bright in the middle, dark at its ends.
  const scoop = document.createElement("canvas")
  scoop.width = 512
  scoop.height = 32
  const ink = scoop.getContext("2d")!
  const across = ink.createLinearGradient(0, 0, 512, 0)
  for (const [stop, tone] of [[0, 4], [0.05, 26], [0.12, 62], [0.5, 74], [0.88, 62], [0.95, 26], [1, 4]])
    across.addColorStop(stop, `rgb(${tone} ${tone} ${tone + 2})`)
  ink.fillStyle = across
  ink.fillRect(0, 0, 512, 32)
  const scoopMap = new CanvasTexture(scoop)
  scoopMap.colorSpace = SRGBColorSpace
  const scoopFace = new MeshBasicMaterial({ map: scoopMap })
  put(deck, new Mesh(new PlaneGeometry(5.3, 0.17), scoopFace), 0, -D / 2 + 0.085, 0.004)
  const mouth = plate(5.3, 0.3, 0.15)
  const spread = mouth.getAttribute("uv")
  for (let i = 0; i < spread.count; i++) spread.setXY(i, spread.getX(i) / 5.3 + 0.5, 0.5)
  const front = new Mesh(mouth, scoopFace)
  front.rotation.x = Math.PI / 2
  put(deck, front, 0, -D / 2 - 0.004, -0.15)

  for (const x of [-1, 1])
    for (const y of [-1, 1]) {
      const foot = new Mesh(new CylinderGeometry(0.85, 0.8, 0.1, 40), rubber)
      foot.rotation.x = Math.PI / 2
      put(deck, foot, x * (W / 2 - 2.6), y * (D / 2 - 2.4), -BASE - 0.03)
    }

  for (const side of ["left", "right"] as const) {
    const sign = side === "left" ? -1 : 1
    // Stood up against the side: its x runs along the Mac, its z points out.
    const wall = new Group()
    wall.rotation.set(Math.PI / 2, (sign * Math.PI) / 2, 0)
    wall.position.set(sign * (W / 2), 0, -0.33)
    deck.add(wall)
    for (const port of PORTS[side]) {
      const along = sign * (D / 2 - port.at)
      const r = Math.min(port.h / 2, 0.19)
      put(wall, new Mesh(plate(port.w + 0.05, port.h + 0.05, r + 0.02, 2.05), tongue), along, 0, 0.002)
      put(wall, new Mesh(plate(port.w, port.h, r, 2.05), opening), along, 0, 0.004)
      if ("tongue" in port) put(wall, new Mesh(plate(port.w * 0.7, port.h * 0.22, 0.03), tongue), along, 0, 0.006)
      if ("pins" in port)
        for (let i = 0; i < port.pins; i++)
          put(wall, new Mesh(plate(0.12, 0.12, 0.06, 2), pin), along + (i - (port.pins - 1) / 2) * 0.26, 0, 0.006)
    }
  }

  if (await abandoned()) return
  /* The lid, drawn facing you with the hinge at y = 0. */
  const hinge = new Group()
  hinge.position.set(0, -0.2, -D / 2 + 0.42)
  mac.add(hinge)
  const barrel = new Mesh(new CylinderGeometry(0.33, 0.33, 25.6, 40), hingeBlack)
  barrel.rotation.z = Math.PI / 2
  hinge.add(barrel)
  // The slot the hinge turns in.
  put(deck, new Mesh(plate(25.8, 0.62, 0.1), black), 0, D / 2 - 0.42, 0.003)
  const lid = new Group()
  lid.rotation.x = Math.PI / 2
  hinge.add(lid)
  // The display closes onto the deck, a hair above it.
  const panel = new Group()
  panel.position.set(0, 0.06, -0.225)
  lid.add(panel)
  const shell = lidGeometry()
  put(panel, new Mesh(shell, metal), 0, LID.h / 2, 0)
  // The logo set into the back, polished where the shell is matte.
  const polished = new MeshStandardMaterial({ color: 0x66666b, metalness: 1, roughness: 0.3, emissive: 0x3c3c41 })
  put(panel, new Mesh(logoGeometry(4.3), polished), 0, LID.h / 2, -LID.depth - 0.004)
  const machined = new MeshStandardMaterial({ color: 0x77777c, metalness: 1, roughness: 0.3 })
  put(panel, new Mesh(rimGeometry(), machined), 0, LID.h / 2, 0)
  put(panel, new Mesh(plate(W - 0.2, LID.h - 0.2, 1.15), black), 0, LID.h / 2, 0.004)

  const slots: Slot[] = screens.map((spec) => ({ spec, filmReady: false }))
  const blank = new Texture()
  const uniforms = {
    a: { value: blank as Texture },
    b: { value: blank as Texture },
    fitA: { value: new Float32Array([1, 1, 0, 0]) },
    fitB: { value: new Float32Array([1, 1, 0, 0]) },
    fade: { value: 0 },
    power: { value: 0 },
  }
  const displayShape = plate(DISPLAY.w, DISPLAY.h, 1)
  const uv = displayShape.getAttribute("uv")
  const at = displayShape.getAttribute("position")
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, at.getX(i) / DISPLAY.w + 0.5, at.getY(i) / DISPLAY.h + 0.5)
  const picture3d = new ShaderMaterial({
    uniforms,
    vertexShader: screenShader.vertex,
    fragmentShader: screenShader.fragment,
    toneMapped: false,
  })
  const display = put(panel, new Mesh(displayShape, picture3d), 0, LID.h - DISPLAY.top - DISPLAY.h / 2, 0.008)
  const echoScene = new Scene()
  const echoCamera = new OrthographicCamera(-0.5, 0.5, 0.5, -0.5, 0, 1)
  echoScene.add(new Mesh(new PlaneGeometry(1, 1), picture3d))

  // The camera pill, with its lens just off centre.
  const pillY = LID.h - DISPLAY.top - 0.16 - 0.32
  put(panel, new Mesh(plate(1.18, 0.64, 0.32, 2.1), black), 0, pillY, 0.012)
  put(panel, new Mesh(plate(0.17, 0.17, 0.085, 2), new MeshBasicMaterial({ color: 0x0b0d1c })), 0.28, pillY, 0.014)
  put(panel, new Mesh(plate(0.06, 0.06, 0.03, 2), new MeshBasicMaterial({ color: 0x2a3160 })), 0.27, pillY + 0.02, 0.016)

  // The coated glass: a faint cool reflection that slides as the Mac turns.
  const coated = new MeshStandardMaterial({
    color: 0x000000,
    metalness: 0,
    roughness: 0.1,
    envMapIntensity: 0.12,
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
  })
  coated.onBeforeCompile = (shader) => {
    // The lamps are for the metal; in glass they would be bright dots.
    shader.fragmentShader = shader.fragmentShader.replace(
      "vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;",
      // Held down, or a softbox passing by would wash the whole screen white.
      `vec3 totalSpecular = reflectedLight.indirectSpecular * vec3(0.82, 0.9, 1.0);
       totalSpecular /= 1.0 + 70.0 * max(totalSpecular.r, max(totalSpecular.g, totalSpecular.b));`
    )
  }
  put(panel, new Mesh(plate(W - 0.2, LID.h - 0.2, 1.15), coated), 0, LID.h / 2, 0.02)

  const key = new DirectionalLight(0xffffff, 1.5)
  key.position.set(-9, 20, 12)
  scene.add(key)
  const rim = new DirectionalLight(0xf2f6ff, 0.5)
  rim.position.set(10, 12, -18)
  scene.add(rim)

  function fit(texture: Texture, hold = 0.5) {
    const source = texture.image as (HTMLImageElement & HTMLVideoElement) | undefined
    const w = source?.videoWidth || source?.naturalWidth || 16
    const h = source?.videoHeight || source?.naturalHeight || 10
    const ratio = w / h
    if (ratio > DISPLAY_RATIO) {
      const sx = DISPLAY_RATIO / ratio
      return [sx, 1, (1 - sx) / 2, 0]
    }
    const sy = ratio / DISPLAY_RATIO
    return [1, sy, 0, (1 - sy) * (1 - hold)]
  }

  // The shaders, ahead of the first draw, which would otherwise wait for them
  // all. The display's is made twice: for the canvas, and for its small echo.
  renderer.setRenderTarget(echo)
  const echoShader = renderer.compileAsync(echoScene, echoCamera)
  renderer.setRenderTarget(null)
  if (await abandoned()) return
  await Promise.all([echoShader, renderer.compileAsync(scene, camera)])
  if (await abandoned()) return

  let disposed = false
  let ready = false
  function load(index: number) {
    const slot = slots[index]
    if (!slot || slot.still) return
    const still = new Texture()
    still.colorSpace = NoColorSpace
    still.minFilter = LinearMipmapLinearFilter
    still.anisotropy = 8
    slot.still = still
    slot.picture = requestPicture(
      slot.spec.image,
      (image) => {
        still.image = image
      },
      () => {
        if (disposed) return
        still.needsUpdate = true
        render()
        if (!ready) {
          ready = true
          onReady()
        }
      }
    )
    if (!slot.spec.video) return
    const video = document.createElement("video")
    video.muted = true
    video.playsInline = true
    video.loop = Boolean(slot.spec.loop)
    video.preload = "auto"
    video.addEventListener("playing", () => {
      slot.filmReady = true
    })
    video.src = slot.spec.video
    slot.video = video
    slot.film = new VideoTexture(video)
    slot.film.colorSpace = NoColorSpace
    slot.film.minFilter = LinearFilter
    slot.film.generateMipmaps = false
  }

  const picture = (slot: Slot | undefined) =>
    slot?.film && slot.filmReady ? slot.film : (slot?.still?.image as HTMLImageElement | undefined)?.complete ? slot?.still : undefined

  /** Back to the first frame, so a film never opens on where it last ended. */
  function cue(index: number) {
    const slot = slots[index]
    if (!slot?.video || slot.spec.loop) return
    slot.video.pause()
    slot.video.currentTime = 0
    slot.filmReady = false
    if (running === index) running = -1
  }

  let running = -1
  function play(index: number, moving: boolean) {
    slots.forEach((slot, i) => {
      if (!slot.video) return
      if (i === index && moving) {
        if (running !== index && !slot.spec.loop) slot.video.currentTime = 0
        if (!(slot.video.ended && running === index)) slot.video.play().catch(() => {})
      } else if (!slot.video.paused) slot.video.pause()
    })
    running = index
  }

  const rad = Math.PI / 180
  const size = new Vector2()
  const toView = new Matrix3()
  const pivot = new Vector3()
  function render() {
    if (disposed) return
    const { from, to } = pose
    const a = picture(slots[from])
    const b = picture(slots[to])
    uniforms.a.value = a ?? b ?? blank
    uniforms.b.value = b ?? a ?? blank
    uniforms.fitA.value.set(fit(uniforms.a.value, slots[a ? from : to].spec.hold))
    uniforms.fitB.value.set(fit(uniforms.b.value, slots[b ? to : from].spec.hold))
    uniforms.fade.value = Math.min(1, Math.max(0, pose.mix))
    uniforms.power.value = a || b ? pose.power : 0

    hinge.rotation.x = -pose.lid * rad
    mac.rotation.set(pose.tilt * rad, pose.turn * rad, pose.roll * rad, "XYZ")

    // Fit by width, but never taller than the window.
    renderer.getSize(size)
    const aspect = size.x / size.y
    const narrow = aspect < 1
    const wide = W / ((narrow ? 0.78 : 0.5) * pose.zoom)
    const tall = 24 / ((narrow ? 0.46 : 0.65) * pose.zoom)
    const viewH = Math.max(wide / aspect, tall)
    const distance = viewH / 2 / Math.tan((camera.fov * rad) / 2)
    camera.position.set(0, 0, distance)
    camera.aspect = aspect
    // Depth only around the Mac: its layers sit hairs apart, and a loose range mixes them.
    camera.near = Math.max(1, distance - 45)
    camera.far = distance + 45
    camera.updateProjectionMatrix()
    // Turn about the middle of the whole Mac, so it stays in place as it spins.
    pivot.set(0, 9.2 * Math.sin(Math.min(90, pose.lid) * rad), 11 * Math.min(0, Math.cos(pose.lid * rad)))
    mac.position.set(pose.x * viewH * aspect, pose.y * viewH, 0).sub(pivot.applyEuler(mac.rotation))

    // Where the display stands, as the camera sees it.
    scene.updateMatrixWorld()
    camera.updateMatrixWorld()
    light.dC.value.setFromMatrixPosition(display.matrixWorld).applyMatrix4(camera.matrixWorldInverse)
    toView.getNormalMatrix(display.modelViewMatrix.multiplyMatrices(camera.matrixWorldInverse, display.matrixWorld))
    light.dX.value.set(1, 0, 0).applyMatrix3(toView).normalize()
    light.dY.value.set(0, 1, 0).applyMatrix3(toView).normalize()
    light.dN.value.set(0, 0, 1).applyMatrix3(toView).normalize()
    renderer.setRenderTarget(echo)
    renderer.render(echoScene, echoCamera)
    renderer.setRenderTarget(null)
    renderer.render(scene, camera)
  }

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(w, h, false)
    render()
  }

  return {
    pose,
    render,
    resize,
    play,
    load,
    retry() {
      if (disposed) return
      for (const slot of slots) {
        slot.picture?.retry()
        // A film cut off before its first frame stays empty the same way.
        if (slot.video && slot.video.readyState === HTMLMediaElement.HAVE_NOTHING) slot.video.load()
      }
    },
    cue,
    dispose() {
      disposed = true
      for (const slot of slots) {
        slot.picture?.drop()
        slot.still?.dispose()
        slot.film?.dispose()
        if (slot.video) {
          slot.video.pause()
          slot.video.removeAttribute("src")
          slot.video.load()
        }
      }
      scene.environment?.dispose()
      for (const root of [scene, echoScene])
        root.traverse((node) => {
          if (!(node instanceof Mesh)) return
          node.geometry.dispose()
          const material = node.material as Material & Partial<Pick<MeshStandardMaterial, "map" | "roughnessMap">>
          material.map?.dispose()
          material.roughnessMap?.dispose()
          material.dispose()
        })
      echo.dispose()
      renderer.dispose()
    },
  }
}
