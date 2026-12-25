"use client"

import Link from "next/link"
import { useSyncExternalStore, type ReactNode } from "react"

import {
  adPixelState,
  globalPrivacyControl,
  subscribeConsent,
  writeConsent,
  type AdPixelState,
} from "@/lib/consent/consent-client"

/** Server render and first paint: no pixels and no banner until decided. */
const SERVER_STATE = "pending" as const

function useAdPixelState(): AdPixelState | typeof SERVER_STATE {
  return useSyncExternalStore(
    subscribeConsent,
    adPixelState,
    () => SERVER_STATE
  )
}

/** Renders ad / analytics pixels only when consent rules allow them. */
export function AdPixelsGate({ children }: Readonly<{ children: ReactNode }>) {
  return useAdPixelState() === "allowed" ? <>{children}</> : null
}

/** Bottom banner for EEA / UK / Swiss visitors who have not chosen yet. */
export function CookieConsentBanner() {
  if (useAdPixelState() !== "ask") return null
  return (
    <div
      role="dialog"
      aria-label="Cookie choices"
      className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-[26rem] rounded-tile-sm bg-paper/90 p-5 font-system text-ink-strong shadow-[0_12px_40px_rgb(0_0_0/0.16)] ring-1 ring-line-soft backdrop-blur-xl backdrop-saturate-[1.8] squircle sm:inset-x-auto sm:right-5 sm:bottom-5"
    >
      <p className="text-[14px] leading-[1.43] font-semibold tracking-[-0.016em]">
        Cookies on MacWall
      </p>
      <p className="mt-1.5 text-[13px] leading-[1.45] tracking-[-0.008em] text-pretty text-ink-soft">
        We use essential cookies to run the site. With your OK we also use
        analytics and ad-measurement cookies to see which ads bring people to
        MacWall. See our{" "}
        <Link
          href="/legal/cookies"
          className="rounded-sm text-link hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
        >
          Cookie Policy
        </Link>
        .
      </p>
      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={() => writeConsent("denied")}
          className="h-9 flex-1 rounded-full bg-paper-sunk px-4 text-[14px] font-medium tracking-[-0.016em] text-ink-strong transition-colors duration-200 ease-apple hover:bg-line focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action motion-reduce:transition-none"
        >
          Essential only
        </button>
        <button
          type="button"
          onClick={() => writeConsent("granted")}
          className="h-9 flex-1 rounded-full bg-action px-4 text-[14px] font-medium tracking-[-0.016em] text-white transition-colors duration-200 ease-apple hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action motion-reduce:transition-none"
        >
          Accept all
        </button>
      </div>
    </div>
  )
}

/** On the Cookie Policy page: shows the current state and flips it. */
export function CookieChoiceReset() {
  const state = useAdPixelState()
  const link =
    "rounded-sm text-link hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
  if (state === SERVER_STATE) return null
  if (state === "blocked" && globalPrivacyControl()) {
    return (
      <>ad cookies are off because your browser sends Global Privacy Control</>
    )
  }
  if (state === "allowed") {
    return (
      <>
        ad and analytics cookies are on ·{" "}
        <button
          type="button"
          onClick={() => {
            writeConsent("denied")
            // Only a reload unloads the pixels that already ran.
            window.location.reload()
          }}
          className={link}
        >
          turn them off
        </button>
      </>
    )
  }
  return (
    <>
      ad and analytics cookies are off ·{" "}
      <button
        type="button"
        onClick={() => writeConsent("granted")}
        className={link}
      >
        turn them on
      </button>
    </>
  )
}
