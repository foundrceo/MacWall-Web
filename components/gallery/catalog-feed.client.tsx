"use client"

import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import {
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
  type FormEvent,
  type MouseEvent,
  type SyntheticEvent,
} from "react"

import {
  WallpaperCard,
  WALLPAPER_GRID_SIZES,
} from "@/components/catalog/wallpaper-card"
import { actionVariants } from "@/components/product/action"
import { CloseIcon, SearchIcon } from "@/components/product/icons"
import {
  getGalleryReturnForFilters,
  galleryReturnFiltersMatch,
  markGalleryReturnFocus,
  readGalleryReturnSnapshot,
  scrollGalleryToWallpaper,
  shouldRestoreGallerySnapshot,
  writeGalleryReturnSnapshot,
  type GalleryReturnFilters,
} from "@/lib/public-catalog/gallery-return-state"
import type {
  PublicCatalogSort,
  PublicWallpaper,
  PublicWallpaperListResult,
} from "@/lib/public-catalog/types"
import {
  wallpapersGalleryHref,
  wallpapersGalleryPath,
} from "@/lib/public-catalog/urls"
import { categorySlugFromName } from "@/lib/seo/category-slugs"
import { cn } from "@/lib/utils"

/*
 * The interactive catalog on /wallpapers and /wallpapers/{category}: search,
 * category pills, sort, the grid and "Show more":
 *
 * - The first page (24 cards) is in the server HTML. `?q=&tag=&sort=` are read
 *   on the client (in their own Suspense boundary, so the grid prerenders)
 *   and refetched from /api/wallpapers; those URLs are noindex (next.config).
 * - The field searches after a short pause in typing, and on Return.
 * - "Show more" appends the next page from /api/wallpapers.
 * - Back from a wallpaper restores the expanded list and scrolls to the card
 *   (lib/public-catalog/gallery-return-state, sessionStorage key
 *   macwall_gallery_return_v2); the browser's own scroll restoration is off
 *   while the gallery is mounted.
 * - Category pills are bare category paths (crawlers never get a filtered
 *   URL); a plain click carries the search, tag and sort over.
 * - Tags are matched without case; `?tag=Anime` is rewritten to lower case.
 */

/** One category pill. The server sends these, labels included ("More" for Others). */
export type CatalogCategoryChip = {
  /** Catalog category name; null for "All". */
  name: string | null
  label: string
  /** Path slug; null for "All" (`/wallpapers`). */
  slug: string | null
}

type GalleryFilters = {
  q: string
  tag: string
  sort: PublicCatalogSort
}

/** What the prerendered page (and `initial`) shows: no search, no tag, most liked first. */
const DEFAULT_GALLERY_FILTERS: GalleryFilters = {
  q: "",
  tag: "",
  sort: "popular",
}

const SORTS: readonly { value: PublicCatalogSort; label: string }[] = [
  { value: "popular", label: "Popular" },
  { value: "newest", label: "Newest" },
  { value: "older", label: "Older" },
]

function parseSort(value: string | null): PublicCatalogSort {
  switch (value) {
    case "popular":
    case "older":
    case "newest":
      return value
    default:
      return "popular"
  }
}

function buildEntranceIndices(
  wallpapers: PublicWallpaper[]
): Record<string, number> {
  return Object.fromEntries(
    wallpapers.map((wallpaper, index) => [wallpaper.id, index])
  )
}

function mergeEntranceIndices(
  previous: Record<string, number>,
  batch: PublicWallpaper[]
): Record<string, number> {
  const next = { ...previous }
  let batchIndex = 0
  for (const wallpaper of batch) {
    if (wallpaper.id in next) continue
    next[wallpaper.id] = batchIndex
    batchIndex += 1
  }
  return next
}

function galleryFilterKey(
  category: string | null,
  filters: GalleryFilters,
  limit: number
): string {
  return `${category ?? ""}|${filters.q}|${filters.tag}|${filters.sort}|${limit}`
}

/** Same columns as WallpaperGrid: 1, 2 from 640px, 3 from 1024px, 4 from 1280px. */
const GRID_CLASS =
  "grid grid-cols-1 gap-x-5 gap-y-9 sm:grid-cols-2 md:gap-y-10 lg:grid-cols-3 lg:gap-x-6 lg:gap-y-12 xl:grid-cols-4"

/** How long the search field rests before it searches. */
const SEARCH_PAUSE_MS = 300

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"

/**
 * Reads `?q=&tag=&sort=` and reports it up. In its own Suspense boundary so
 * the gallery pages prerender: in a static route `useSearchParams()` renders
 * client-only up to the nearest boundary, and that must be this empty
 * component, not the grid crawlers need in the HTML.
 */
function GallerySearchParamsSync({
  onChange,
}: Readonly<{ onChange: (filters: GalleryFilters) => void }>) {
  const searchParams = useSearchParams()
  const q = searchParams.get("q") ?? ""
  const tag = searchParams.get("tag") ?? ""
  const sort = parseSort(searchParams.get("sort"))

  // Layout effect: on client-side navigation the real filters land before paint.
  useLayoutEffect(() => {
    onChange({ q, tag, sort })
  }, [onChange, q, tag, sort])

  // Tag matching ignores case, so `?tag=Anime` and `?tag=anime` are one view:
  // keep the lower-case URL. vinext's replaceState updates useSearchParams.
  useEffect(() => {
    if (!tag || tag === tag.toLowerCase()) return
    const params = new URLSearchParams(window.location.search)
    params.set("tag", tag.toLowerCase())
    window.history.replaceState(
      window.history.state,
      "",
      `${window.location.pathname}?${params}${window.location.hash}`
    )
  }, [tag])

  return null
}

/**
 * Remember the card being opened, so Back scrolls to it (the legacy card did
 * this on its link's pointerdown and click; pointerdown lands before the
 * router starts navigating). Delegated from the grid: WallpaperCard is a
 * server component and has no handlers of its own.
 */
function markOpenedCard(event: SyntheticEvent<HTMLElement>) {
  const target = event.target
  if (!(target instanceof Element)) return
  const link = target.closest("a[href]")
  const card = link?.closest<HTMLElement>("[data-wallpaper-id]")
  const id = card?.dataset.wallpaperId
  if (id) markGalleryReturnFocus(id)
}

function Spinner({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className={cn(
        "size-4 animate-spin motion-reduce:animate-none",
        className
      )}
    >
      <circle
        cx="12"
        cy="12"
        r="9"
        stroke="currentColor"
        strokeOpacity="0.25"
        strokeWidth="2.5"
      />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

function LoadMoreSkeleton() {
  return (
    <ul aria-hidden className={cn(GRID_CLASS, "mt-9 md:mt-10 lg:mt-12")}>
      {Array.from({ length: 4 }).map((_, index) => (
        <li
          key={index}
          className={cn(
            "space-y-3",
            index === 1 && "max-sm:hidden",
            index === 2 && "max-lg:hidden",
            index === 3 && "max-xl:hidden"
          )}
        >
          <div className="aspect-video animate-pulse rounded-media bg-paper-alt squircle motion-reduce:animate-none" />
          <div className="h-4 w-3/5 animate-pulse rounded-full bg-paper-alt motion-reduce:animate-none" />
          <div className="h-3 w-1/4 animate-pulse rounded-full bg-paper-alt motion-reduce:animate-none" />
        </li>
      ))}
    </ul>
  )
}

export function CatalogFeed({
  initial,
  activeCategory = null,
  categories,
  loadError = false,
  gridLabel,
}: {
  initial: PublicWallpaperListResult
  /** Catalog category name ("Others"), or null for the whole gallery. */
  activeCategory?: string | null
  categories: readonly CatalogCategoryChip[]
  loadError?: boolean
  /** Accessible name of the grid, e.g. "Anime live wallpapers". */
  gridLabel: string
}) {
  const router = useRouter()
  const pathname = usePathname()
  const [isPending, startTransition] = useTransition()

  // Filters start at the prerendered defaults and switch to the URL's values
  // once `GallerySearchParamsSync` reports. Until then (`filtersReady`), the
  // restore / persist / refresh effects stay idle so the default grid never
  // overwrites a filtered view's Back snapshot.
  const [filters, setFilters] = useState<GalleryFilters | null>(null)
  const filtersReady = filters !== null
  const { q: qParam, tag: tagParam, sort } = filters ?? DEFAULT_GALLERY_FILTERS

  // Key the cache by the gallery route, not usePathname(): on detail
  // navigation the pathname becomes /wallpaper/... before this unmounts, and
  // Back would then miss the snapshot and fall back to page 1.
  const galleryPathname = useMemo(() => {
    if (!activeCategory) return wallpapersGalleryPath()
    const slug = categorySlugFromName(activeCategory)
    return slug ? wallpapersGalleryPath(slug) : wallpapersGalleryPath()
  }, [activeCategory])

  const returnFilters = useMemo<GalleryReturnFilters>(
    () => ({
      pathname: galleryPathname,
      category: activeCategory,
      q: qParam,
      tag: tagParam,
      sort,
    }),
    [galleryPathname, activeCategory, qParam, tagParam, sort]
  )

  const onGalleryRoute =
    pathname === galleryPathname || pathname.startsWith("/wallpapers")

  // SSR + first client paint must match `initial` (no sessionStorage in RSC).
  // The cache is applied before paint when returning from a detail page.
  const [query, setQuery] = useState(qParam)
  const searchField = useRef<HTMLInputElement>(null)
  const [wallpapers, setWallpapers] = useState(initial.wallpapers)
  /** Filters the current `wallpapers` list was loaded for (`initial` = defaults). */
  const [listFilterKey, setListFilterKey] = useState(() =>
    galleryFilterKey(activeCategory, DEFAULT_GALLERY_FILTERS, initial.limit)
  )
  const [page, setPage] = useState(initial.page)
  const [hasMore, setHasMore] = useState(initial.hasMore)
  const [loadingMore, setLoadingMore] = useState(false)
  const [refreshError, setRefreshError] = useState<string | null>(null)
  /** Raised by "Try again": reruns the refresh for the same filters. */
  const [refreshAttempt, setRefreshAttempt] = useState(0)
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null)
  const [entranceIndices, setEntranceIndices] = useState<
    Record<string, number>
  >(() => buildEntranceIndices(initial.wallpapers))
  /** No card entrance after a Back restore (re-enabled by Show more). */
  const [suppressEntrance, setSuppressEntrance] = useState(false)
  /** Cards of the server-rendered first page: they never fade in. */
  const initialIds = useMemo(
    () => new Set(initial.wallpapers.map((wallpaper) => wallpaper.id)),
    [initial.wallpapers]
  )

  const persistSnapshot = useCallback(
    (
      next: {
        wallpapers: PublicWallpaper[]
        page: number
        hasMore: boolean
        focusWallpaperId?: string | null
        scrollY?: number
      },
      options?: { replace?: boolean }
    ) => {
      const existing = readGalleryReturnSnapshot()
      const sameView =
        existing && galleryReturnFiltersMatch(existing.filters, returnFilters)
      writeGalleryReturnSnapshot(
        {
          filters: returnFilters,
          wallpapers: next.wallpapers,
          page: next.page,
          hasMore: next.hasMore,
          focusWallpaperId:
            next.focusWallpaperId !== undefined
              ? next.focusWallpaperId
              : sameView
                ? existing.focusWallpaperId
                : null,
          scrollY:
            next.scrollY !== undefined
              ? next.scrollY
              : sameView
                ? existing.scrollY
                : 0,
        },
        options
      )
    },
    [returnFilters]
  )

  // URL synchronization is an external notification from the child boundary.
  // Restore session state in that notification, before paint, rather than
  // cascading from a second effect.
  const onFiltersChange = useCallback(
    (next: GalleryFilters) => {
      setFilters((current) =>
        current &&
        current.q === next.q &&
        current.tag === next.tag &&
        current.sort === next.sort
          ? current
          : next
      )
      // While someone types, the field is ahead of the URL: leave it alone.
      if (document.activeElement !== searchField.current) setQuery(next.q)
      const saved = getGalleryReturnForFilters({
        pathname: galleryPathname,
        category: activeCategory,
        ...next,
      })
      if (
        !saved ||
        !shouldRestoreGallerySnapshot(saved, initial.wallpapers.length)
      )
        return
      setSuppressEntrance(true)
      setWallpapers(saved.wallpapers)
      setListFilterKey(galleryFilterKey(activeCategory, next, initial.limit))
      setPage(saved.page)
      setHasMore(saved.hasMore)
      setEntranceIndices(buildEntranceIndices(saved.wallpapers))
    },
    [galleryPathname, activeCategory, initial.wallpapers.length, initial.limit]
  )

  const persistSnapshotRef = useRef(persistSnapshot)
  useLayoutEffect(() => {
    persistSnapshotRef.current = persistSnapshot
  }, [persistSnapshot])

  // Refetch only when the list doesn't match the filters, not when callback
  // identity changes (that re-fired on Back and wiped Show more). A Back
  // restore sets listFilterKey, so no refetch.
  const filterKey = galleryFilterKey(
    activeCategory,
    { q: qParam, tag: tagParam, sort },
    initial.limit
  )
  const listMatchesFilters = listFilterKey === filterKey
  /** The filters and list on screen now, for a "Show more" answer that arrives late. */
  const shownRef = useRef({ filterKey, wallpapers })
  useLayoutEffect(() => {
    shownRef.current = { filterKey, wallpapers }
  }, [filterKey, wallpapers])

  useEffect(() => {
    if (!filtersReady || listMatchesFilters) return

    let cancelled = false

    async function refresh() {
      setRefreshError(null)
      try {
        const params = new URLSearchParams({
          page: "1",
          limit: String(initial.limit),
          sort,
        })
        if (activeCategory) params.set("category", activeCategory)
        if (qParam) params.set("q", qParam)
        if (tagParam) params.set("tag", tagParam)

        const res = await fetch(`/api/wallpapers?${params}`)
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const data = (await res.json()) as PublicWallpaperListResult
        if (cancelled) return
        setWallpapers(data.wallpapers)
        setListFilterKey(filterKey)
        setPage(data.page)
        setHasMore(data.hasMore)
        setEntranceIndices(buildEntranceIndices(data.wallpapers))
        setSuppressEntrance(false)
        persistSnapshotRef.current(
          {
            wallpapers: data.wallpapers,
            page: data.page,
            hasMore: data.hasMore,
            focusWallpaperId: null,
            scrollY: 0,
          },
          { replace: true }
        )
      } catch {
        if (!cancelled) {
          setRefreshError("Couldn’t refresh wallpapers. Try again.")
        }
      }
    }

    void refresh()
    return () => {
      cancelled = true
    }
  }, [
    filtersReady,
    listMatchesFilters,
    filterKey,
    activeCategory,
    qParam,
    tagParam,
    sort,
    initial.limit,
    refreshAttempt,
  ])

  // Own scroll: the router's / browser's restoration lands on the footer.
  useEffect(() => {
    const previous = window.history.scrollRestoration
    try {
      window.history.scrollRestoration = "manual"
    } catch {
      // ignore
    }
    return () => {
      try {
        window.history.scrollRestoration = previous
      } catch {
        // ignore
      }
    }
  }, [])

  // Keep the cache warm for focus marking, only while still on a gallery route.
  useEffect(() => {
    if (!onGalleryRoute || !filtersReady || !listMatchesFilters) return
    persistSnapshot({
      wallpapers,
      page,
      hasMore,
    })
  }, [
    wallpapers,
    page,
    hasMore,
    persistSnapshot,
    onGalleryRoute,
    filtersReady,
    listMatchesFilters,
  ])

  // Restore the expanded list and hold scroll on the opened card after Back.
  useLayoutEffect(() => {
    if (!filtersReady) return
    const saved = getGalleryReturnForFilters(returnFilters)
    if (
      !saved ||
      !shouldRestoreGallerySnapshot(saved, initial.wallpapers.length)
    ) {
      return
    }

    if (saved.focusWallpaperId) {
      return scrollGalleryToWallpaper(saved.focusWallpaperId)
    }
  }, [
    filtersReady,
    listMatchesFilters,
    filterKey,
    returnFilters,
    initial.wallpapers.length,
    wallpapers.length,
  ])

  const updateParams = useCallback(
    (patch: Record<string, string | null>) => {
      const next = new URLSearchParams(window.location.search)
      for (const [key, value] of Object.entries(patch)) {
        if (!value) next.delete(key)
        else next.set(key, value)
      }
      const qs = next.toString()
      startTransition(() => {
        router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
      })
    },
    [pathname, router]
  )

  // Search as you type: a short pause is enough, Return still works.
  useEffect(() => {
    const typed = query.trim()
    if (
      !filtersReady ||
      typed === qParam ||
      document.activeElement !== searchField.current
    ) {
      return
    }
    const id = window.setTimeout(
      () => updateParams({ q: typed || null }),
      SEARCH_PAUSE_MS
    )
    return () => window.clearTimeout(id)
  }, [filtersReady, query, qParam, updateParams])

  const onSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    updateParams({ q: query.trim() || null })
  }

  const clearSearch = () => {
    setQuery("")
    updateParams({ q: null })
  }

  const loadMore = async () => {
    if (loadingMore || !hasMore || !listMatchesFilters) return
    // Both must still be on screen: after switching away and back the filters
    // match again, but the list can belong to the filter in between.
    const stillShown = () =>
      shownRef.current.filterKey === filterKey &&
      shownRef.current.wallpapers === wallpapers
    // Fresh pagination: the new batch may animate in.
    setSuppressEntrance(false)
    setLoadingMore(true)
    setLoadMoreError(null)
    try {
      const params = new URLSearchParams({
        page: String(page + 1),
        limit: String(initial.limit),
        sort,
      })
      if (activeCategory) params.set("category", activeCategory)
      if (qParam) params.set("q", qParam)
      if (tagParam) params.set("tag", tagParam)

      const res = await fetch(`/api/wallpapers?${params}`)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = (await res.json()) as PublicWallpaperListResult
      if (!stillShown()) return
      // Build the merged list before setState so the cache gets the full grid.
      const seen = new Set(wallpapers.map((item) => item.id))
      const merged = [...wallpapers]
      for (const item of data.wallpapers) {
        if (!seen.has(item.id)) {
          seen.add(item.id)
          merged.push(item)
        }
      }
      setWallpapers(merged)
      setEntranceIndices((prev) => mergeEntranceIndices(prev, data.wallpapers))
      setPage(data.page)
      setHasMore(data.hasMore)
      // Persist the full expanded list: this is what Back restores.
      persistSnapshot({
        wallpapers: merged,
        page: data.page,
        hasMore: data.hasMore,
      })
    } catch {
      if (stillShown()) {
        setLoadMoreError("Couldn’t load more wallpapers. Try again.")
      }
    } finally {
      setLoadingMore(false)
    }
  }

  const showLoadMoreFooter = hasMore || Boolean(loadMoreError)

  const galleryQuery = {
    q: qParam || null,
    tag: tagParam || null,
    sort,
  }
  const hasActiveFilters = Boolean(qParam || tagParam || sort !== "popular")

  // Pill hrefs are bare category paths, so crawlers never get a filtered
  // (noindex) URL from one. A plain click carries the search, tag and sort
  // over by client navigation instead.
  const onCategoryClick = (
    event: MouseEvent<HTMLAnchorElement>,
    slug: string | null
  ) => {
    if (
      !hasActiveFilters ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return
    }
    event.preventDefault()
    router.push(wallpapersGalleryHref(slug, galleryQuery))
  }

  // A failed refresh stops the dimming and offers a retry; once the list
  // matches the filters again, the old error no longer applies.
  const showRefreshError = refreshError !== null && !listMatchesFilters
  const busy =
    isPending || (filtersReady && !listMatchesFilters && !refreshError)

  return (
    <div className="font-system">
      <Suspense fallback={null}>
        <GallerySearchParamsSync onChange={onFiltersChange} />
      </Suspense>

      {/* Toolbar: search left, sort right (stacked on phones). */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between md:gap-8">
        <form
          role="search"
          onSubmit={onSearchSubmit}
          className="relative w-full md:max-w-[26rem]"
        >
          <SearchIcon
            className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-ink-faint"
            aria-hidden
          />
          <input
            ref={searchField}
            type="text"
            role="searchbox"
            enterKeyHint="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name, style, or mood"
            aria-label="Search wallpapers"
            autoComplete="off"
            className={cn(
              "h-11 w-full rounded-full border-0 bg-paper-alt pl-11 text-[17px] tracking-[-0.022em] text-ink-strong transition-shadow duration-200 ease-apple placeholder:text-ink-faint focus-visible:bg-paper focus-visible:shadow-[0_0_0_4px_rgb(0_113_227/0.24)] focus-visible:ring-1 focus-visible:ring-action focus-visible:outline-none motion-reduce:transition-none",
              query ? "pr-12" : "pr-4"
            )}
          />
          {query ? (
            <div className="pointer-events-none absolute inset-y-0 right-2 flex items-center">
              <button
                type="button"
                onClick={clearSearch}
                aria-label="Clear search"
                className={cn(
                  "pointer-events-auto flex size-8 items-center justify-center rounded-full text-ink-soft transition-colors duration-200 hover:bg-paper-sunk hover:text-ink-strong",
                  FOCUS_RING
                )}
              >
                <CloseIcon className="size-3.5" />
              </button>
            </div>
          ) : null}
        </form>

        <div
          role="group"
          aria-label="Sort wallpapers"
          className="inline-flex shrink-0 self-start rounded-full bg-paper-alt p-1 md:self-auto"
        >
          {SORTS.map((option) => {
            const active = sort === option.value
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  updateParams({
                    sort: option.value === "popular" ? null : option.value,
                  })
                }
                className={cn(
                  "h-9 rounded-full px-4 text-[14px] tracking-[-0.016em] transition-[background-color,color,box-shadow] duration-200 ease-apple motion-reduce:transition-none",
                  active
                    ? "bg-paper font-semibold text-ink-strong shadow-[0_1px_4px_rgb(0_0_0/0.12)]"
                    : "text-ink-soft hover:text-ink-strong",
                  FOCUS_RING
                )}
              >
                {option.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Category pills: scroll sideways on phones, wrap from md. */}
      <nav aria-label="Categories" className="mt-6 md:mt-8">
        <ul className="-mx-[6.25vw] scrollbar-none flex gap-2 overflow-x-auto px-[6.25vw] py-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
          {categories.map((category) => {
            const active =
              category.name === null
                ? !activeCategory
                : category.name === activeCategory
            return (
              <li key={category.slug ?? "all"} className="shrink-0">
                <Link
                  href={wallpapersGalleryPath(category.slug)}
                  prefetch={false}
                  onClick={(event) => onCategoryClick(event, category.slug)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex h-9 items-center rounded-full px-4 text-[14px] tracking-[-0.016em] whitespace-nowrap transition-colors duration-200 ease-apple motion-reduce:transition-none",
                    active
                      ? "bg-ink-strong font-semibold text-white"
                      : "bg-paper-alt text-ink-strong hover:bg-paper-sunk",
                    FOCUS_RING
                  )}
                >
                  {category.label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <h2 className="sr-only">{gridLabel}</h2>

      {/* Above the grid, which still shows the previous choice's wallpapers. */}
      {showRefreshError ? (
        <div className="mt-8 flex flex-col items-center gap-3">
          <p
            role="alert"
            className="text-center text-[14px] tracking-[-0.016em] text-[#e30000]"
          >
            {refreshError}
          </p>
          <button
            type="button"
            onClick={() => setRefreshAttempt((attempt) => attempt + 1)}
            className={actionVariants({ variant: "secondary", size: "md" })}
          >
            Try again
          </button>
        </div>
      ) : null}

      {wallpapers.length === 0 ? (
        <div className="mt-10 rounded-tile bg-paper-alt px-6 py-16 text-center squircle md:mt-12 md:py-20">
          {loadError ? (
            <>
              <p className="text-[21px] leading-[1.19] font-semibold tracking-[0.011em] text-ink-strong">
                Couldn&apos;t load wallpapers
              </p>
              <p className="mt-3 text-[17px] tracking-[-0.022em] text-ink-soft">
                Check your connection and try again.
              </p>
              <a
                href={wallpapersGalleryPath()}
                className={cn(
                  actionVariants({ variant: "primary", size: "md" }),
                  "mt-6"
                )}
              >
                Retry
              </a>
            </>
          ) : (
            <>
              <p className="text-[21px] leading-[1.19] font-semibold tracking-[0.011em] text-ink-strong">
                No wallpapers match
              </p>
              <p className="mt-3 text-[17px] tracking-[-0.022em] text-ink-soft">
                Try another search, tag, or category.
              </p>
            </>
          )}
        </div>
      ) : (
        <ul
          aria-label={gridLabel}
          aria-busy={busy}
          onPointerDownCapture={markOpenedCard}
          onClickCapture={markOpenedCard}
          className={cn(
            GRID_CLASS,
            "mt-8 transition-opacity duration-300 motion-reduce:transition-none md:mt-10",
            busy && "opacity-60"
          )}
        >
          {wallpapers.map((wallpaper, index) => {
            const animate = !suppressEntrance && !initialIds.has(wallpaper.id)
            const order = entranceIndices[wallpaper.id] ?? index
            return (
              <li
                key={wallpaper.id}
                className={cn(
                  "min-w-0",
                  // Only cards added on the client (Show more, a filter
                  // refresh) rise in; the first page is in the server HTML.
                  animate &&
                    "transition-[opacity,translate] duration-500 ease-out-soft motion-reduce:transition-none starting:translate-y-3 starting:opacity-0 motion-reduce:starting:translate-y-0 motion-reduce:starting:opacity-100"
                )}
                style={
                  animate
                    ? { transitionDelay: `${Math.min(order, 11) * 40}ms` }
                    : undefined
                }
              >
                <WallpaperCard
                  wallpaper={wallpaper}
                  priority={index < 4}
                  leading={index === 0}
                  sizes={WALLPAPER_GRID_SIZES}
                />
              </li>
            )
          })}
        </ul>
      )}

      {loadingMore ? <LoadMoreSkeleton /> : null}

      {showLoadMoreFooter ? (
        <div
          className="mt-12 flex flex-col items-center gap-3 md:mt-16"
          aria-live="polite"
        >
          {loadMoreError ? (
            <p
              id="gallery-load-more-error"
              role="alert"
              className="max-w-sm text-center text-[14px] tracking-[-0.016em] text-[#e30000]"
            >
              {loadMoreError}
            </p>
          ) : null}
          {hasMore ? (
            <button
              type="button"
              onClick={() => void loadMore()}
              disabled={loadingMore || !listMatchesFilters}
              aria-busy={loadingMore}
              aria-describedby={
                loadMoreError ? "gallery-load-more-error" : undefined
              }
              className={cn(
                actionVariants({ variant: "secondary", size: "lg" }),
                "min-w-[10rem] disabled:opacity-60"
              )}
            >
              {loadingMore ? (
                <>
                  <Spinner />
                  <span>Loading…</span>
                </>
              ) : (
                <span>{loadMoreError ? "Try again" : "Show more"}</span>
              )}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
