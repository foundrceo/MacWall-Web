"use client"

/**
 * Cloudflare Turnstile on demand: when checkout answers 428, show the check
 * in a small dialog, wait for the token and hand it back. The script loads
 * only then, so buyers who are never challenged never download it.
 */

type TurnstileApi = {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string
      action?: string
      callback: (token: string) => void
      "error-callback"?: () => void
      "expired-callback"?: () => void
    }
  ) => string
  remove: (widgetId: string) => void
}

declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

const SCRIPT_URL =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"

let scriptPromise: Promise<TurnstileApi> | null = null

function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile)
  if (scriptPromise) return scriptPromise
  scriptPromise = new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement("script")
    script.src = SCRIPT_URL
    script.async = true
    script.onload = () =>
      window.turnstile
        ? resolve(window.turnstile)
        : reject(new Error("turnstile_missing"))
    script.onerror = () => reject(new Error("turnstile_load_failed"))
    document.head.appendChild(script)
  }).catch((error) => {
    scriptPromise = null
    throw error
  })
  return scriptPromise
}

/** Resolves with a token, or null when the buyer closes the check. */
export async function solveTurnstile(siteKey: string): Promise<string | null> {
  if (typeof document === "undefined") return null
  const api = await loadTurnstile().catch(() => null)
  if (!api) return null

  return new Promise<string | null>((resolve) => {
    const overlay = document.createElement("div")
    overlay.setAttribute("role", "dialog")
    overlay.setAttribute("aria-modal", "true")
    overlay.setAttribute("aria-label", "Confirm you're not a robot")
    overlay.tabIndex = -1
    // pointer-events: an open license popup turns them off on <body>.
    overlay.style.cssText =
      "pointer-events:auto;outline:none;position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.45);padding:16px"
    const card = document.createElement("div")
    card.style.cssText =
      "background:#fff;color:#1d1d1f;border-radius:14px;padding:20px;max-width:360px;width:100%;box-shadow:0 12px 40px rgba(0,0,0,.25);font:15px/1.4 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;text-align:center"
    const title = document.createElement("p")
    title.textContent = "One quick check before checkout"
    title.style.cssText = "margin:0 0 12px;font-weight:600"
    const widget = document.createElement("div")
    widget.style.cssText = "display:flex;justify-content:center;min-height:65px"
    const cancel = document.createElement("button")
    cancel.type = "button"
    cancel.textContent = "Cancel"
    cancel.style.cssText =
      "margin-top:12px;background:none;border:0;color:#0066cc;font:inherit;cursor:pointer"
    card.append(title, widget, cancel)
    overlay.append(card)
    const opener =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null
    // The rest of the page is out of reach while the check is open.
    const covered = [...document.body.children].filter(
      (el): el is HTMLElement => el instanceof HTMLElement && !el.inert
    )
    document.body.append(overlay)
    covered.forEach((el) => {
      el.inert = true
    })
    // The dialog itself, not Cancel: its label is read out, and a repeated
    // Enter from the Buy button can't close it.
    overlay.focus({ preventScroll: true })

    let widgetId: string | null = null
    let settled = false
    const finish = (token: string | null) => {
      if (settled) return
      settled = true
      document.removeEventListener("keydown", onKey)
      if (widgetId) {
        try {
          api.remove(widgetId)
        } catch {
          // The widget is already gone.
        }
      }
      overlay.remove()
      covered.forEach((el) => {
        el.inert = false
      })
      opener?.focus({ preventScroll: true })
      resolve(token)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") finish(null)
    }
    cancel.addEventListener("click", () => finish(null))
    document.addEventListener("keydown", onKey)

    try {
      widgetId = api.render(widget, {
        sitekey: siteKey,
        action: "checkout",
        callback: (token) => finish(token),
        "error-callback": () => finish(null),
        "expired-callback": () => finish(null),
      })
    } catch {
      finish(null)
    }
  })
}
