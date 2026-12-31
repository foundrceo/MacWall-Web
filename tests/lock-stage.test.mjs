import assert from "node:assert/strict"
import test from "node:test"

import { loadClientModule } from "./client-harness.mjs"
import { mountClient } from "./mount-client.mjs"

/**
 * The home page's 3D Mac is built in steps (lock-mac-scene.ts), so there is a
 * moment when the pills already work and the scene is not there yet.
 */
const PATH = "app/(product)/_components/home/lock-stage.client.tsx"
const items = ["lock-screen", "set-wallpaper", "explore", "search"].map(
  (id) => ({ id, media: { alt: id, src: `/${id}.avif` } })
)

/** A GSAP whose every call returns something chainable. */
const chain = new Proxy(() => chain, {
  get: (_, key) => (key === "then" ? undefined : chain),
  apply: () => chain,
})

function mountStage() {
  let finish
  const loaded = []
  const log = { disposed: 0, failed: 0, retried: 0, isGone: () => false }
  const pageshow = []
  const stage = {
    load: (index) => loaded.push(index),
    resize() {},
    render() {},
    play() {},
    cue() {},
    retry: () => (log.retried += 1),
    dispose: () => (log.disposed += 1),
  }
  let near
  const listeners = { addEventListener() {}, removeEventListener() {} }
  const box = {
    ...listeners,
    children: [],
    offsetHeight: 2000,
    getBoundingClientRect: () => ({ top: 0 }),
  }
  class Observer {
    constructor(run) {
      this.run = run
    }
    observe() {
      near = this.run
    }
    disconnect() {}
  }
  // The list's ref goes through <Pills>, which isn't rendered here.
  const element = (type, props) => {
    if (type === "Pills") props.listRef.current = box
    return { type, props: props ?? {} }
  }
  const view = mountClient(PATH, "MovingStage", {
    props: { header: null, onFail: () => (log.failed += 1) },
    host: () => box,
    modules: {
      "react/jsx-runtime": { jsx: element, jsxs: element, Fragment: "Fragment" },
      "./closer-look-data": { CLOSER_LOOK_ITEMS: items },
      "./lock-pills.client": { Pills: "Pills" },
      gsap: { gsap: chain },
      "./lock-mac-scene": {
        createMacStage: (_canvas, _screens, _pose, _ready, isGone) => {
          log.isGone = isGone
          return new Promise((resolve) => {
            finish = (value = stage) => resolve(value)
          })
        },
      },
    },
    globals: {
      window: {
        innerWidth: 390,
        innerHeight: 844,
        ...listeners,
        addEventListener: (type, run) => type === "pageshow" && pageshow.push(run),
      },
      document: { hidden: false, ...listeners },
      IntersectionObserver: Observer,
      ResizeObserver: class {
        observe() {}
        disconnect() {}
      },
    },
  })
  return {
    view,
    log,
    loaded,
    approach: () => near([{ isIntersecting: true }]),
    finish: (value) => finish(value),
    show: (persisted) => pageshow.forEach((run) => run({ persisted })),
    pick: (index) => {
      view.find((node) => node.type === "Pills").props.onOpen(index)
      view.settle()
    },
  }
}

test("a pill opened while the Mac is being built gets its picture", async () => {
  const page = mountStage()
  page.approach()
  await page.view.flush()
  page.pick(3)
  assert.deepEqual(page.loaded, [], "nothing to load into yet")
  page.finish()
  await page.view.flush()
  assert.ok(page.loaded.includes(3), `loaded ${page.loaded}`)
  assert.equal(page.log.failed, 0)
})

test("with no pill open, the first two pictures load", async () => {
  const page = mountStage()
  page.approach()
  await page.view.flush()
  page.finish()
  await page.view.flush()
  assert.deepEqual([...new Set(page.loaded)].sort(), [0, 1])
})

test("a build given up on loads nothing and is not a failure", async () => {
  const page = mountStage()
  page.approach()
  await page.view.flush()
  assert.equal(page.log.isGone(), false)
  page.finish(null)
  await page.view.flush()
  assert.deepEqual(page.loaded, [])
  assert.equal(page.log.failed, 0)
})

test("a page brought back by Back asks again for pictures cut off", async () => {
  const page = mountStage()
  page.approach()
  await page.view.flush()
  page.show(true)
  assert.equal(page.log.retried, 0, "no scene yet, nothing to ask for")
  page.finish()
  await page.view.flush()
  page.show(false)
  assert.equal(page.log.retried, 0, "a normal load is left alone")
  page.show(true)
  assert.equal(page.log.retried, 1)
})

/** Every image asked for, in order. */
function pictures() {
  const made = []
  class Image {
    constructor() {
      made.push(this)
    }
    removeAttribute(name) {
      delete this[name]
    }
  }
  const { requestPicture } = loadClientModule(
    "app/(product)/_components/home/lock-picture.ts",
    { globals: { Image } }
  )
  const seen = { current: undefined, loads: 0 }
  const picture = requestPicture(
    "/mac.avif",
    (image) => (seen.current = image),
    () => (seen.loads += 1)
  )
  return { made, seen, picture }
}

test("a retry replaces the stuck request and ignores its late answer", () => {
  const { made, seen, picture } = pictures()
  const late = made[0].onload
  picture.retry()
  assert.equal(made.length, 2)
  assert.equal(made[0].src, undefined, "the old request is cancelled")
  assert.equal(made[0].onload, null)
  assert.equal(seen.current, made[1])
  assert.equal(made[1].src, "/mac.avif")
  assert.equal(typeof late, "function")
  made[1].onload()
  assert.equal(seen.loads, 1)
})

test("a picture that is here, or no longer wanted, is not asked for again", () => {
  const here = pictures()
  here.made[0].onload()
  here.picture.retry()
  here.picture.drop()
  assert.equal(here.made.length, 1)
  assert.equal(here.made[0].src, "/mac.avif", "a loaded picture stays")

  const gone = pictures()
  gone.picture.drop()
  gone.picture.retry()
  assert.equal(gone.made.length, 1)
  assert.equal(gone.made[0].src, undefined)
})
