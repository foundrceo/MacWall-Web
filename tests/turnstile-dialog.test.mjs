import assert from "node:assert/strict"
import test from "node:test"
import { loadClientModule, settle } from "./client-harness.mjs"

function page() {
  const listeners = {}
  class HTMLElement {
    children = []
    style = {}
    inert = false
    attributes = {}
    on = {}
    setAttribute(name, value) {
      this.attributes[name] = value
    }
    append(...nodes) {
      for (const node of nodes) {
        node.parent = this
        this.children.push(node)
      }
    }
    remove() {
      this.parent.children = this.parent.children.filter((el) => el !== this)
      if (document.activeElement === this)
        document.activeElement = document.body
    }
    addEventListener(name, run) {
      this.on[name] = run
    }
    focus() {
      // As in a browser: an inert element refuses focus.
      if (!this.covered()) document.activeElement = this
    }
    covered() {
      return this.inert || Boolean(this.parent?.covered())
    }
  }
  const document = {
    body: new HTMLElement(),
    createElement: () => new HTMLElement(),
    addEventListener: (name, run) => (listeners[name] = run),
    removeEventListener: (name) => delete listeners[name],
  }
  const site = new HTMLElement()
  const buy = new HTMLElement()
  const alreadyInert = new HTMLElement()
  alreadyInert.inert = true
  site.append(buy)
  document.body.append(site, alreadyInert)
  buy.focus()

  const widget = {}
  const window = {
    turnstile: {
      render: (_node, options) => Object.assign(widget, options) && "widget-1",
      remove() {},
    },
  }
  const { solveTurnstile } = loadClientModule(
    "lib/checkout/turnstile-client.ts",
    {
      globals: { window, document, HTMLElement },
    }
  )
  return {
    document,
    site,
    buy,
    alreadyInert,
    widget,
    listeners,
    solveTurnstile,
  }
}

test("the check takes focus, covers the page and gives both back", async () => {
  const f = page()
  const answer = f.solveTurnstile("site-key")
  await settle()
  const dialog = f.document.body.children.at(-1)
  assert.equal(dialog.attributes.role, "dialog")
  assert.equal(f.document.activeElement, dialog)
  assert.equal(dialog.inert, false)
  assert.equal(f.site.inert, true)

  f.listeners.keydown({ key: "Escape" })
  assert.equal(await answer, null)
  assert.equal(f.site.inert, false)
  assert.equal(f.alreadyInert.inert, true, "what was inert before stays so")
  assert.equal(f.document.activeElement, f.buy)
  assert.equal(f.document.body.children.includes(dialog), false)
})

test("a solved check hands its token back to a usable page", async () => {
  const f = page()
  const answer = f.solveTurnstile("site-key")
  await settle()
  f.widget.callback("token")
  assert.equal(await answer, "token")
  assert.equal(f.site.inert, false)
})
