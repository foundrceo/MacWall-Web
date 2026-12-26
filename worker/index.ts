/**
 * Cloudflare Workers entry. vinext serves every request; Cron Triggers call the
 * `/api/cron/*` routes in-process with an `Authorization: Bearer $CRON_SECRET`
 * header.
 */
import type {
  ExecutionContext,
  ExportedHandler,
  HTMLRewriter as WorkersHTMLRewriter,
  Request as WorkerRequest,
  ScheduledController,
} from "@cloudflare/workers-types"
import vinext from "vinext/server/fetch-handler"

import { MW_RESOLVED_COUNTRY_HEADER } from "../lib/geo/country"
import {
  PRICE_SLOT_ATTRIBUTE,
  resolvePriceSlot,
} from "../lib/pricing/price-slots"
import {
  negotiatedMarkdownPath,
  prefersMarkdown,
} from "../lib/http/markdown-negotiation"
import {
  isWallpaperTwinPath,
  parseWallpaperDetailPath,
  resolveWallpaperDetailRequest,
} from "../lib/public-catalog/redirects"

import { CRON_ROUTES, cronPathsAt } from "./crons"
import {
  applyResponseRules,
  canonicalRequestOrigin,
  createCatalogPathsLoader,
  edgeCacheEntry,
  isPageRequest,
  isScannerProbe,
  permanentRedirect,
  readThroughEdge,
  scannerProbeResponse,
  stripTrackingParams,
  wallpaperGoneResponse,
  withTrackingParams,
  withoutRetiredParams,
  type EdgeCache,
} from "./edge"
import { isVideoFile, videoResponse } from "./video"

export * from "vinext/server/fetch-handler"

type WorkerEnv = {
  CRON_SECRET?: string
  ASSETS?: { fetch(request: Request): Promise<Response> }
  CF_VERSION_METADATA?: { id: string }
}
type VinextResponse = Awaited<ReturnType<typeof vinext.fetch>>

/**
 * vinext hands cacheable renders to its `VinextCachedResponse` entrypoint
 * through `ctx.exports`, with a request that follows redirects. A page that
 * calls `redirect()` answers that hop with a 30x, workerd follows it back into
 * the same render (the entrypoint renders the original URL from its props),
 * and after 20 rounds throws "Too many redirects": an uncaught 1101/500
 * instead of the redirect. Asking for `redirect: "manual"` on those hops hands
 * the 30x back to vinext, which returns it as is.
 */
function withManualStageRedirects(ctx: ExecutionContext): ExecutionContext {
  const exportsTarget = Reflect.get(ctx, "exports") as object | undefined
  const stageExports =
    exportsTarget &&
    new Proxy(exportsTarget, {
      get(target, property) {
        const factory = Reflect.get(target, property)
        if (typeof factory !== "function") return factory
        return (options: unknown) => {
          const stage = factory(options) as { fetch: typeof fetch } | null
          if (!stage || typeof stage.fetch !== "function") return stage
          return new Proxy(stage, {
            get(fetcher, name) {
              if (name === "fetch") {
                return (input: RequestInfo, init?: RequestInit) =>
                  fetcher.fetch(
                    new Request(input, { ...init, redirect: "manual" })
                  )
              }
              // RPC methods on a stage stub (purge, invalidate) are bound already.
              return Reflect.get(fetcher, name)
            },
          })
        }
      },
    })
  return new Proxy(ctx, {
    get(target, property) {
      if (property === "exports") return stageExports
      const value = Reflect.get(target, property)
      return typeof value === "function" ? value.bind(target) : value
    },
  })
}

/** Per-isolate loader for the detail-URL map (`/api/catalog/paths`). */
const getCatalogPaths = createCatalogPathsLoader()

function workersCache(): EdgeCache | null {
  const storage = (globalThis as { caches?: { default?: EdgeCache } }).caches
  return storage?.default ?? null
}

/**
 * `<html data-country="IN">` on page HTML, per request, after vinext's cache:
 * the head script (components/pricing/pricing-state-script.tsx) reads it
 * before first paint, so a US visitor sees $12.99 at once and everyone else
 * sees no price until their own, in their currency, is in. The cached HTML
 * itself stays the same for every visitor.
 */
type VisitorPricing = Parameters<typeof resolvePriceSlot>[0]

/**
 * Per-isolate copy of each country's pricing, so a page view costs no lookup.
 * The colo's copy behind it can be 5 minutes old already.
 */
const PRICING_TTL_MS = 5 * 60 * 1000
/** Longest a finished page waits for its prices; after that the client swaps them in. */
const PRICING_WAIT_MS = 800
const pricingByCountry = new Map<string, { at: number; pricing: VisitorPricing }>()

/**
 * The visitor's MarketingPricing, from the app's own `/api/pricing?c=XX`
 * (cached per colo), or null when it can't be had: then the page keeps the US
 * price in its slots and the client swaps it in, as before.
 */
async function pricingForCountry(
  country: string,
  origin: string,
  load: (request: Request) => Promise<Response>
): Promise<VisitorPricing> {
  const cached = pricingByCountry.get(country)
  if (cached && Date.now() - cached.at < PRICING_TTL_MS) return cached.pricing
  try {
    const response = await load(
      new Request(`${origin}/api/pricing?c=${country}`, {
        headers: { accept: "application/json" },
      })
    )
    if (!response.ok) return null
    const pricing = (await response.json()) as VisitorPricing
    pricingByCountry.set(country, { at: Date.now(), pricing })
    return pricing
  } catch {
    return null
  }
}

/**
 * Per request, after vinext's cache (the cached HTML is the same for every
 * visitor): `<html data-country="IN">` for the head script, and every price
 * slot (`data-mw-price`, lib/pricing/price-slots.ts) filled with the
 * visitor's own price in their own currency, so the first paint is right:
 * no blank, no dollar flash.
 */
function withVisitorCountry(
  response: Response,
  country: string | null,
  pricing: VisitorPricing
): Response {
  // A Workers global; absent under `next start` and in tests.
  const Rewriter = (
    globalThis as unknown as { HTMLRewriter?: typeof WorkersHTMLRewriter }
  ).HTMLRewriter
  if (!country || !Rewriter) return response
  if (!/^text\/html\b/i.test(response.headers.get("content-type") ?? "")) {
    return response
  }
  let rewriter = new Rewriter().on("html", {
    element(element) {
      element.setAttribute("data-country", country)
    },
  })
  if (pricing) {
    rewriter = rewriter.on(`[${PRICE_SLOT_ATTRIBUTE}]`, {
      element(element) {
        const path = element.getAttribute(PRICE_SLOT_ATTRIBUTE)
        const value = path ? resolvePriceSlot(pricing, path) : null
        if (value !== null) element.setInnerContent(value)
      },
    })
  }
  return rewriter.transform(response as never) as unknown as Response
}

export default {
  ...vinext,
  /**
   * Before vinext: one-hop redirects for non-canonical wallpaper URLs and
   * retired params, and tracking params dropped from the URL vinext sees. Then hand
   * the visitor's country and IP to the app in headers it already reads first
   * (`x-mw-resolved-country`, `x-forwarded-for`). vinext forwards the request
   * to an internal entrypoint, and `cf-*` headers don't survive that hop; read
   * there, `cf-ipcountry` / `cf-connecting-ip` give the Worker's own location.
   * Both are always overwritten, so a client can't spoof them.
   */
  async fetch(request: WorkerRequest, env: WorkerEnv, ctx: ExecutionContext) {
    const url = new URL(request.url)
    if (isScannerProbe(url.pathname)) {
      return scannerProbeResponse() as unknown as VinextResponse
    }
    if (env.ASSETS && request.method === "GET" && isVideoFile(url.pathname)) {
      const video = await videoResponse(
        request as unknown as Request,
        env.ASSETS
      )
      if (video) return video as unknown as VinextResponse
    }

    const stageCtx = withManualStageRedirects(ctx)
    const origin = canonicalRequestOrigin(url)
    const isPage = isPageRequest(request.method, url.pathname)

    const isTwin =
      (request.method === "GET" || request.method === "HEAD") &&
      isWallpaperTwinPath(url.pathname)

    if (isPage || isTwin) {
      const search = (withoutRetiredParams(url) ?? url).search
      let pathname = url.pathname

      if (isTwin || parseWallpaperDetailPath(pathname)) {
        const paths = await getCatalogPaths({
          origin,
          cache: workersCache(),
          fetchFresh: (target) =>
            vinext.fetch(
              new Request(target, {
                headers: { accept: "application/json" },
              }) as unknown as WorkerRequest,
              env,
              stageCtx
            ) as unknown as Promise<Response>,
          waitUntil: (promise) => ctx.waitUntil(promise),
        })
        const decision = paths
          ? resolveWallpaperDetailRequest(pathname, paths)
          : null
        if (decision?.kind === "gone") {
          return wallpaperGoneResponse(
            decision.hubPath,
            decision.categoryName
          ) as unknown as VinextResponse
        }
        if (decision?.kind === "redirect") pathname = decision.location
      }
      // www with a trailing slash goes to the apex page in one hop, not two.
      if (url.hostname === "www.macwall.app") {
        pathname = pathname.replace(/\/+$/, "") || "/"
      }

      if (pathname !== url.pathname || search !== url.search) {
        return permanentRedirect(
          origin,
          pathname,
          search
        ) as unknown as VinextResponse
      }
    }

    const headers = new Headers(request.headers as unknown as HeadersInit)
    const cfCountry = request.cf?.country
    const country =
      typeof cfCountry === "string" && /^[A-Z]{2}$/.test(cfCountry)
        ? cfCountry
        : null
    if (country) {
      headers.set(MW_RESOLVED_COUNTRY_HEADER, country)
    } else {
      headers.delete(MW_RESOLVED_COUNTRY_HEADER)
    }
    const ip = request.headers.get("cf-connecting-ip")
    if (ip) headers.set("x-forwarded-for", ip)

    // Pages are the same for every ad click; the browser keeps the full URL
    // for client analytics, vinext caches one copy.
    const removedParams = isPage ? stripTrackingParams(url) : []
    const stripped = removedParams.length > 0

    // An agent asking for Markdown on a page URL gets the page's `.md` twin.
    const markdownPath =
      request.method === "GET" || request.method === "HEAD"
        ? negotiatedMarkdownPath(url.pathname)
        : null
    const negotiated =
      markdownPath !== null && prefersMarkdown(headers.get("accept"))
    const pathname = url.pathname
    if (negotiated) url.pathname = markdownPath

    const forwarded = (negotiated || stripped
      ? new Request(url.toString(), {
          method: request.method,
          headers,
          cf: request.cf,
        } as RequestInit)
      : new Request(request as unknown as RequestInfo, {
          headers,
        })) as unknown as WorkerRequest
    /** vinext, or the colo's copy of an answer that is the same for everyone. */
    const cachedFetch = (target: Request) => {
      const fresh = () =>
        vinext.fetch(
          target as unknown as WorkerRequest,
          env,
          stageCtx
        ) as unknown as Promise<Response>
      const entry = edgeCacheEntry(
        target,
        new URL(target.url),
        env.CF_VERSION_METADATA?.id ?? "0"
      )
      return entry
        ? readThroughEdge(entry, workersCache(), fresh, (promise) =>
            ctx.waitUntil(promise)
          )
        : fresh()
    }

    const pageCountry = isPage ? country : null
    // Started with the page, not after it, so a cached page rarely waits. US
    // visitors already get their price in the HTML.
    const pricingPromise =
      pageCountry &&
      pageCountry !== "US" &&
      request.method === "GET" &&
      !negotiated &&
      !headers.has("rsc")
        ? pricingForCountry(pageCountry, origin, cachedFetch)
        : null
    // A slow lookup still finishes and serves the next visitor.
    if (pricingPromise) ctx.waitUntil(pricingPromise)

    const fetched = (await cachedFetch(
      forwarded as unknown as Request
    )) as unknown as VinextResponse
    const response = stripped
      ? ((withTrackingParams(
          fetched as unknown as Response,
          removedParams,
          url
        ) as unknown as typeof fetched | null) ?? fetched)
      : fetched

    const rules = { pathname, markdownPath, negotiated }
    if (
      response.status < 200 ||
      !applyResponseRules(new Headers(response.headers), response.status, rules)
    ) {
      return response
    }
    const result = new Response(
      response.body as unknown as BodyInit | null,
      response as unknown as Response
    )
    applyResponseRules(result.headers, result.status, rules)
    const isHtml = /^text\/html\b/i.test(result.headers.get("content-type") ?? "")
    const pricing =
      pricingPromise && isHtml
        ? await Promise.race([
            pricingPromise,
            new Promise<null>((resolve) =>
              setTimeout(() => resolve(null), PRICING_WAIT_MS)
            ),
          ])
        : null
    return withVisitorCountry(
      result,
      pageCountry,
      pricing
    ) as unknown as VinextResponse
  },
  async scheduled(
    controller: ScheduledController,
    env: WorkerEnv,
    ctx: ExecutionContext
  ) {
    const secret = env.CRON_SECRET?.trim()
    if (!(controller.cron in CRON_ROUTES) || !secret) {
      console.error(`cron ${controller.cron}: no route or CRON_SECRET`)
      return
    }
    // A job limited to some hours sits out the trigger's other runs.
    const paths = cronPathsAt(controller.cron, controller.scheduledTime)
    // Every route runs even when an earlier one fails; failures are thrown
    // together at the end so the run still shows as failed.
    const failed: string[] = []
    for (const path of paths) {
      try {
        const response = await vinext.fetch(
          new Request(`https://macwall.app${path}`, {
            headers: { authorization: `Bearer ${secret}` },
          }),
          env,
          withManualStageRedirects(ctx)
        )
        if (!response.ok) failed.push(`${path} HTTP ${response.status}`)
      } catch (error) {
        failed.push(
          `${path} ${error instanceof Error ? error.message : "threw"}`
        )
      }
    }
    if (failed.length > 0) {
      throw new Error(`cron failed: ${failed.join(", ")}`)
    }
  },
} satisfies ExportedHandler<WorkerEnv>
