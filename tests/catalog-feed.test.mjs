import assert from "node:assert/strict"
import test from "node:test"

import { mountClient, textOf } from "./mount-client.mjs"

const LIMIT = 2
const list = (prefix, page = 1) => ({
  wallpapers: Array.from({ length: LIMIT }, (_, i) => ({ id: `${prefix}-${page}-${i}` })),
  page,
  limit: LIMIT,
  hasMore: true,
})

/** The gallery with every request held until the test answers it. */
function gallery() {
  const requests = []
  const saved = []
  const feed = mountClient("components/gallery/catalog-feed.client.tsx", "CatalogFeed", {
    props: { initial: list("popular"), categories: [], gridLabel: "Live wallpapers" },
    modules: {
      "next/navigation": {
        usePathname: () => "/wallpapers",
        useRouter: () => ({ replace() {}, push() {} }),
        useSearchParams: () => new URLSearchParams(),
      },
      "@/lib/public-catalog/gallery-return-state": {
        getGalleryReturnForFilters: () => null,
        galleryReturnFiltersMatch: () => false,
        readGalleryReturnSnapshot: () => null,
        shouldRestoreGallerySnapshot: () => false,
        writeGalleryReturnSnapshot: (snapshot) => saved.push(snapshot),
      },
      "@/lib/public-catalog/urls": {
        wallpapersGalleryPath: () => "/wallpapers",
        wallpapersGalleryHref: () => "/wallpapers",
      },
    },
    globals: {
      document: { activeElement: null },
      window: { history: {} },
      fetch: (url) =>
        new Promise((resolve) =>
          requests.push({
            url: new URL(url, "http://localhost"),
            answer: (data, ok = true) =>
              resolve({ ok, status: ok ? 200 : 503, json: async () => data }),
          })
        ),
    },
  })
  const view = {
    feed,
    requests,
    saved,
    async sort(sort) {
      feed.find((node) => node.type?.name === "GallerySearchParamsSync").props.onChange({
        q: "",
        tag: "",
        sort,
      })
      await feed.flush()
    },
    button: (label) =>
      feed.find((node) => node.type === "button" && textOf(node).includes(label)),
    grid: () => feed.find((node) => node.type === "ul" && node.props["aria-label"] === "Live wallpapers"),
    ids: () => view.grid().props.children.map((item) => item.props.children.props.wallpaper.id),
    alert: () => feed.find((node) => node.props.role === "alert"),
  }
  return view
}

test("Show more adds the next page", async () => {
  const view = gallery()
  await view.sort("popular")
  view.button("Show more").props.onClick()
  view.requests[0].answer(list("popular", 2))
  await view.feed.flush()
  assert.deepEqual(view.ids(), ["popular-1-0", "popular-1-1", "popular-2-0", "popular-2-1"])
})

test("a late Show more answer doesn't replace the newly chosen list", async () => {
  const view = gallery()
  await view.sort("popular")
  view.button("Show more").props.onClick()
  await view.sort("newest")
  assert.equal(view.requests[1].url.searchParams.get("sort"), "newest")
  view.requests[1].answer(list("newest"))
  await view.feed.flush()
  view.requests[0].answer(list("popular", 2))
  await view.feed.flush()

  assert.deepEqual(view.ids(), ["newest-1-0", "newest-1-1"])
  const wrong = view.saved.filter(
    ({ filters, wallpapers }) =>
      filters.sort === "newest" && wallpapers.some(({ id }) => id.startsWith("popular"))
  )
  assert.equal(wrong.length, 0, "the Back snapshot keeps the right list too")
  assert.equal(view.button("Show more").props.disabled, false)
})

test("a late Show more answer is dropped after switching away and back", async () => {
  const view = gallery()
  await view.sort("popular")
  view.button("Show more").props.onClick()
  await view.sort("newest")
  view.requests[1].answer(list("newest"))
  await view.feed.flush()
  await view.sort("popular")
  // Popular is chosen again, but Newest is still the list on screen.
  view.requests[0].answer(list("popular", 2))
  await view.feed.flush()
  await view.sort("newest")

  assert.deepEqual(view.ids(), ["newest-1-0", "newest-1-1"])
  const wrong = view.saved.filter(({ filters, wallpapers }) =>
    wallpapers.some(({ id }) => !id.startsWith(filters.sort))
  )
  assert.equal(wrong.length, 0, "the Back snapshot keeps the right list too")
})

test("a late Show more error is dropped after switching away and back", async () => {
  const view = gallery()
  await view.sort("popular")
  view.button("Show more").props.onClick()
  await view.sort("newest")
  view.requests[1].answer(list("newest"))
  await view.feed.flush()
  await view.sort("popular")
  view.requests[0].answer(null, false)
  await view.feed.flush()
  assert.equal(view.alert(), undefined)
})

test("the refresh error stands above the grid it is about", async () => {
  const view = gallery()
  await view.sort("newest")
  view.requests[0].answer(null, false)
  await view.feed.flush()
  const order = view.feed.findAll((node) => node === view.alert() || node === view.grid())
  assert.deepEqual(order, [view.alert(), view.grid()])
})

test("a failed refresh can be tried again", async () => {
  const view = gallery()
  await view.sort("newest")
  assert.equal(view.grid().props["aria-busy"], true)
  assert.equal(view.button("Show more").props.disabled, true)
  view.requests[0].answer(null, false)
  await view.feed.flush()
  assert.match(textOf(view.alert()), /Couldn’t refresh/)
  assert.equal(view.grid().props["aria-busy"], false)

  view.button("Try again").props.onClick()
  view.feed.settle()
  assert.equal(view.grid().props["aria-busy"], true)
  assert.equal(view.alert(), undefined)
  view.requests[1].answer(list("newest"))
  await view.feed.flush()
  assert.deepEqual(view.ids(), ["newest-1-0", "newest-1-1"])
  assert.equal(view.button("Try again"), undefined)
})

test("the refresh error goes away with the filter that failed", async () => {
  const view = gallery()
  await view.sort("newest")
  view.requests[0].answer(null, false)
  await view.feed.flush()
  await view.sort("popular")
  assert.equal(view.alert(), undefined)
  assert.equal(view.grid().props["aria-busy"], false)
})
