import assert from "node:assert/strict"
import test from "node:test"

import { mountClient } from "./mount-client.mjs"

test("the purchase banner reports itself once per opening", () => {
  const store = new Map([["macwall_wp_view_threshold_v1", "3"]])
  const timers = new Map()
  const events = []
  const dataset = {}
  let nextTimer = 0
  let pathname = "/wallpapers"
  const banner = mountClient(
    "components/gallery/purchase-banner.client.tsx",
    "WallpaperPurchaseBanner",
    {
      modules: {
        "next/navigation": { usePathname: () => pathname },
        "@/lib/analytics/client": {
          trackSiteEventClient: (name, data) => events.push({ name, ...data }),
          trackSiteEventAfterPaint() {},
        },
        "@/lib/installer-seen": { hasDownloadedInstaller: () => false },
        "@/lib/macwall-site": { macwall: { name: "MacWall" } },
      },
      globals: {
        document: { documentElement: { dataset }, hidden: false },
        window: {
          sessionStorage: {
            getItem: (key) => store.get(key) ?? null,
            setItem: (key, value) => store.set(key, value),
            removeItem: (key) => store.delete(key),
          },
          setTimeout: (run) => timers.set((nextTimer += 1), run) && nextTimer,
          clearTimeout: (id) => timers.delete(id),
          setInterval: () => 0,
          clearInterval() {},
          addEventListener() {},
          removeEventListener() {},
        },
      },
    }
  )
  const visit = (path) => {
    pathname = path
    banner.settle()
    const due = [...timers.values()]
    timers.clear()
    due.forEach((run) => run())
    banner.settle()
  }

  for (const n of [1, 2]) visit(`/wallpaper/nature/w${n}`)
  assert.equal(events.length, 0)
  for (const n of [3, 4, 5, 6]) visit(`/wallpaper/nature/w${n}`)
  assert.equal(dataset.macwallPurchaseBannerOpen, "true")
  assert.deepEqual(events, [
    {
      name: "cta_click",
      source: "wallpaper_purchase_banner_shown",
      variant: "try",
      view_count: 3,
      view_threshold: 3,
    },
  ])

  // Closed, then opened again by three more wallpapers: a second opening.
  store.set("macwall_wp_view_threshold_v1", "3")
  banner.find((node) => node.props.onDismiss).props.onDismiss()
  banner.settle()
  assert.equal(dataset.macwallPurchaseBannerOpen, undefined)
  store.set("macwall_wp_view_threshold_v1", "3")
  for (const n of [7, 8, 9]) visit(`/wallpaper/nature/w${n}`)
  assert.equal(events.length, 2)
})
