import "./alias-hooks.mjs"

import assert from "node:assert/strict"
import test from "node:test"

import { mountClient } from "./mount-client.mjs"

test("blocked site data doesn't break the gallery's Back memory", async () => {
  const state = await import("../lib/public-catalog/gallery-return-state.ts")
  // In a browser, `sessionStorage` and `window.sessionStorage` are one getter.
  const own = Object.getOwnPropertyDescriptor(globalThis, "sessionStorage")
  Object.defineProperty(globalThis, "sessionStorage", {
    get() {
      throw new DOMException("Access is denied for this document.", "SecurityError")
    },
    configurable: true,
  })
  globalThis.window = globalThis
  try {
    assert.equal(state.readGalleryReturnSnapshot(), null)
    assert.doesNotThrow(() => state.markGalleryReturnFocus("any"))
  } finally {
    delete globalThis.window
    delete globalThis.sessionStorage
    if (own) Object.defineProperty(globalThis, "sessionStorage", own)
  }
})

test("the ASCII pattern takes a 1px wide block without throwing", () => {
  let measured = 0
  const block = {
    style: {},
    parentElement: null,
    getBoundingClientRect: () => {
      measured += 1
      return { left: 0, top: 0, right: 0, bottom: 200, width: 0, height: 200 }
    },
    getContext: () => null,
  }
  class Observer {
    observe() {}
    disconnect() {}
  }
  mountClient("components/product/ascii-wake.client.tsx", "AsciiWake", {
    props: { fill: true },
    host: () => block,
    globals: {
      window: { matchMedia: () => ({ matches: false }) },
      document: {},
      getComputedStyle: () => ({ color: "rgb(255, 255, 255)" }),
      MutationObserver: Observer,
    },
  })
  assert.ok(measured > 0, "the grid was built")
})
