import assert from "node:assert/strict"
import test from "node:test"
import {
  elements,
  inert,
  loadClientModule,
  mount,
  settle,
} from "./client-harness.mjs"

/**
 * The upload form with a fake Turnstile and server. `sign` answers
 * /submit/sign, `complete` answers /submit/complete.
 */
function uploadForm({ siteKey = null, sign, complete, scriptFails = 0 } = {}) {
  const signs = []
  const widgets = []
  const scripts = []
  const window = {}
  const turnstile = {
    render: (_node, options) => {
      const widget = { ...options, removed: false }
      return widgets.push(widget) - 1
    },
    remove: (id) => (widgets[id].removed = true),
  }
  const document = {
    createElement: (tag) => {
      if (tag === "canvas") {
        return {
          getContext: () => ({ drawImage() {} }),
          toBlob: (done) => done(new Blob(["poster"])),
        }
      }
      if (tag === "script") return {}
      return {
        duration: 10,
        videoWidth: 1920,
        videoHeight: 1080,
        set src(_url) {
          queueMicrotask(() => this.onloadedmetadata())
        },
        set currentTime(_at) {
          this.onseeked()
        },
      }
    },
    head: {
      appendChild(script) {
        scripts.push(script)
        queueMicrotask(() => {
          if (scripts.length <= scriptFails) return script.onerror()
          window.turnstile = turnstile
          script.onload()
        })
      },
    },
  }
  class XMLHttpRequest {
    upload = {}
    status = 200
    open() {}
    setRequestHeader() {}
    send() {
      queueMicrotask(() => this.onload())
    }
  }
  const { UploadForm } = loadClientModule(
    "app/(product)/upload/_components/upload-form.client.tsx",
    {
      modules: {
        "next/link": { __esModule: true, default: "next-link" },
        "@/components/commerce/glyphs": inert,
        "@/components/product/action": inert,
        "@/lib/admin/format": inert,
        "@/lib/wallpaper-categories": { WALLPAPER_CATEGORIES: ["Nature"] },
        "@/lib/wallpapers/submit-rules": {
          WEBSITE_MAX_VIDEO_BYTES: 1,
          normalizeTags: () => [],
          validateProbedVideo: () => [],
          validateSubmissionFields: () => [],
          validateVideoFile: () => [],
          videoExtensionFromName: () => "mp4",
        },
        "@/lib/utils": { cn: () => "" },
      },
      globals: {
        window,
        document,
        XMLHttpRequest,
        URL: { createObjectURL: () => "blob:1", revokeObjectURL() {} },
        fetch: async (url, init) => {
          if (url.endsWith("/complete")) return complete()
          const { turnstileToken } = JSON.parse(init.body)
          signs.push(turnstileToken)
          return sign(turnstileToken)
        },
      },
    }
  )
  const form = mount(UploadForm, { turnstileSiteKey: siteKey })
  // React would mount the check inside the form, anew for every key.
  let field = null
  const check = async () => {
    const element = elements(form.tree).find(
      (el) => el.type?.name === "TurnstileField"
    )
    if (field?.key !== element?.key) {
      field?.view.unmount()
      field = null
    }
    if (element && !field) {
      field = { key: element.key, view: { unmount() {} } }
      const Field = (props) => {
        const tree = element.type(props)
        tree.props.ref.current = {}
        return tree
      }
      field.view = mount(Field, element.props)
    }
    await settle()
  }
  const find = (match) => elements(form.tree).find(match)
  return {
    signs,
    widgets,
    scripts,
    check,
    live: () => widgets.filter((widget) => !widget.removed),
    alert: () => find((el) => el.props.role === "alert")?.props.children,
    done: () => Boolean(find((el) => el.props.children === "Submit another")),
    async start() {
      await check()
      const input = find((el) => el.props.type === "file")
      input.props.onChange({ target: { files: [{ name: "a.mp4", size: 1 }] } })
      await settle()
    },
    async submit() {
      find((el) => el.type === "form").props.onSubmit({ preventDefault() {} })
      await settle()
      await settle()
      await check()
    },
  }
}

const SIGNED = () =>
  Response.json({
    id: "1",
    claimToken: "c",
    video: { uploadUrl: "https://r2.test/v", contentType: "video/mp4" },
    poster: { uploadUrl: "https://r2.test/p", contentType: "image/jpeg" },
  })

/** The server's rule: a token works once, and without one it asks for it. */
function signOnce() {
  const used = new Set()
  return (token) => {
    if (!token) {
      return Response.json(
        { error: "turnstile_required", siteKey: "from-server" },
        { status: 428 }
      )
    }
    if (used.has(token)) {
      return Response.json({ error: "turnstile_failed" }, { status: 403 })
    }
    used.add(token)
    return SIGNED()
  }
}

test("a retry after a failure sends a new token, not the used one", async () => {
  let saves = 0
  const f = uploadForm({
    siteKey: "page-key",
    sign: signOnce(),
    complete: () =>
      ++saves === 1
        ? Response.json({ error: "submit_failed" }, { status: 503 })
        : Response.json({ ok: true }),
  })
  await f.start()
  f.widgets[0].callback("token-1")
  await f.submit()
  assert.match(f.alert(), /Couldn’t save the submission/)
  assert.equal(f.live().length, 1)
  assert.equal(f.widgets.length, 2, "a fresh check is on the page")
  // The old one expiring late must not take the new token away.
  f.widgets[1].callback("token-2")
  f.widgets[0]["expired-callback"]()
  await f.submit()
  assert.deepEqual(f.signs, ["token-1", "token-2"])
  assert.equal(f.done(), true)
})

test("a cached page without the key shows the check once the server asks", async () => {
  const f = uploadForm({ sign: signOnce(), complete: () => Response.json({}) })
  await f.start()
  assert.equal(f.widgets.length, 0)
  await f.submit()
  assert.match(f.alert(), /Finish the check above the button/)
  assert.equal(f.widgets[0].sitekey, "from-server")
  f.widgets[0].callback("token-1")
  await f.submit()
  assert.equal(f.done(), true)
})

test("a Turnstile script that didn't load is asked for again", async () => {
  const f = uploadForm({
    siteKey: "page-key",
    scriptFails: 1,
    sign: signOnce(),
    complete: () => Response.json({}),
  })
  await f.start()
  assert.equal(f.scripts.length, 1)
  assert.equal(f.widgets.length, 0)
  await f.submit()
  assert.equal(f.scripts.length, 2)
  assert.equal(f.widgets.length, 1)
})

test("without Turnstile the upload just works", async () => {
  const f = uploadForm({ sign: SIGNED, complete: () => Response.json({}) })
  await f.start()
  await f.submit()
  assert.deepEqual(f.signs, [null])
  assert.equal(f.done(), true)
})
