import assert from "node:assert/strict"
import test from "node:test"

import { loadClientModule, mount, settle } from "./client-harness.mjs"

const InstallGuide = () => null

/** Mounts the guide's loader on a page that refuses the first imports. */
function openPage({ refusals = 0, platform = "mac" } = {}) {
  const page = { imports: 0, warm: null, timer: null, download: null }
  const window = {
    addEventListener: (_type, run) => (page.download = run),
    removeEventListener: () => (page.download = null),
    setTimeout: (run) => (page.timer = run),
    clearTimeout: () => (page.timer = null),
  }
  const { InstallGuideMount } = loadClientModule(
    "components/site/install-guide-mount.client.tsx",
    {
      modules: {
        "@/lib/install-guide-event": { INSTALL_GUIDE_EVENT: "download" },
        "@/lib/deferred-media": {
          afterPageLoadIdle: (run) => (page.warm = run) && (() => {}),
        },
        "./install-guide.client": {
          // The first thing import() reads, so a refused import fails here.
          get __esModule() {
            page.imports += 1
            if (page.imports <= refusals) throw new TypeError("Load failed")
            return true
          },
          InstallGuide,
        },
      },
      globals: {
        window,
        document: { documentElement: { dataset: { platform } } },
      },
    }
  )
  page.view = mount(InstallGuideMount)
  /** Runs the timer that is waiting, if any. */
  page.tick = async () => {
    const run = page.timer
    page.timer = null
    run?.()
    await settle()
  }
  return page
}

test("the guide opens once the browser stops refusing its import", async () => {
  // Safari refuses imports for as long as the download's server is silent.
  const page = openPage({ refusals: 12 })
  page.download()
  await settle()
  for (let i = 0; i < 11; i += 1) await page.tick()
  assert.equal(page.view.tree, null)
  await page.tick()
  assert.equal(page.view.tree?.type, InstallGuide)
  assert.equal(page.view.tree.props.openOnMount, true)
  assert.equal(page.timer, null)
})

test("the guide stops asking when its import never works", async () => {
  const page = openPage({ refusals: Infinity })
  page.download()
  await settle()
  for (let i = 0; i < 200; i += 1) await page.tick()
  assert.equal(page.timer, null)
  assert.ok(page.imports < 100)
})

test("only Macs fetch the guide before a download", async () => {
  const mac = openPage()
  assert.equal(mac.imports, 0)
  mac.warm()
  await settle()
  assert.equal(mac.imports, 1)
  assert.equal(mac.view.tree, null)
  assert.equal(openPage({ platform: "windows" }).warm, null)
})
