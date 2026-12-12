"use client"

/**
 * Catches errors in the root layout. It replaces the whole document, so no
 * stylesheet or font loads: everything here is inline, in the site's light
 * system (the Mac system face, #1d1d1f ink, the blue action pill).
 *
 * Next 16.3 passes `retry`; vinext passes `reset`. Either works, and a
 * reload is the last resort.
 * @see node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/error.md
 */
const FONT =
  '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Helvetica, Arial, sans-serif'

export default function GlobalError({
  error,
  retry,
  reset,
}: Readonly<{
  error: Error & { digest?: string }
  retry?: () => void
  reset?: () => void
}>) {
  const tryAgain = () => {
    const recover = retry ?? reset
    if (recover) recover()
    else window.location.reload()
  }

  return (
    <html lang="en" style={{ colorScheme: "light" }}>
      <body
        style={{
          margin: 0,
          minHeight: "100svh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
          boxSizing: "border-box",
          background: "#ffffff",
          color: "#1d1d1f",
          fontFamily: FONT,
          WebkitFontSmoothing: "antialiased",
          textAlign: "center",
        }}
      >
        <title>Something went wrong | MacWall</title>
        <main style={{ maxWidth: 520 }}>
          <h1
            style={{
              margin: 0,
              fontSize: 32,
              lineHeight: 1.125,
              fontWeight: 600,
              letterSpacing: "0.004em",
            }}
          >
            Something went wrong.
          </h1>
          <p
            style={{
              margin: "16px 0 0",
              fontSize: 17,
              lineHeight: 1.47,
              letterSpacing: "-0.022em",
              color: "#6e6e73",
            }}
          >
            An unexpected error stopped MacWall from loading. Try again in a
            moment.
          </p>
          {error.digest ? (
            <p
              style={{
                margin: "8px 0 0",
                fontSize: 12,
                lineHeight: 1.34,
                color: "#86868b",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              Reference: {error.digest}
            </p>
          ) : null}
          <div
            style={{
              marginTop: 32,
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "center",
              gap: "16px 24px",
            }}
          >
            <button
              type="button"
              onClick={tryAgain}
              style={{
                height: 44,
                padding: "0 22px",
                border: 0,
                borderRadius: 980,
                background: "#0071e3",
                color: "#ffffff",
                font: `400 17px/1 ${FONT}`,
                letterSpacing: "-0.022em",
                cursor: "pointer",
              }}
            >
              Try again
            </button>
            {/* A plain anchor: a full load rebuilds the root layout. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- the app shell is broken here */}
            <a
              href="/"
              style={{
                fontSize: 17,
                letterSpacing: "-0.022em",
                color: "#0066cc",
                textDecoration: "none",
              }}
            >
              Go to the home page ›
            </a>
          </div>
        </main>
      </body>
    </html>
  )
}
