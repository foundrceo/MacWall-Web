import { globSync, statSync } from "node:fs"
import { fileURLToPath } from "node:url"
import tailwindcss from "@tailwindcss/vite"
import { defineConfig, type Plugin } from "vite"
import vinext from "vinext"
import { cloudflare } from "@cloudflare/vite-plugin"
import { kvDataAdapter } from "@vinext/cloudflare/cache/kv-data-adapter"
import { workersCacheCdnAdapter } from "@vinext/cloudflare/cache/workers-cache-cdn-adapter"
import { imagesOptimizer } from "@vinext/cloudflare/images/images-optimizer"

/**
 * Browser files are named by content hash alone. With the source name in them,
 * ad blockers stop files such as posthog-analytics-*.js or tiktok-client-*.js,
 * and a page that is missing one of its files fails as a whole.
 */
const plainChunkNames: Plugin = {
  name: "macwall:plain-chunk-names",
  outputOptions(options) {
    if (this.environment?.name !== "client") return
    return { ...options, chunkFileNames: "_next/static/chunks/[hash].js" }
  },
}

/** For worker/video.ts, which has to name a video's size before reading it. */
const videoSizes = Object.fromEntries(
  globSync("public/{media,previews}/**/*.mp4").map((file) => [
    file.replace(/^public/, ""),
    statSync(file).size,
  ])
)

/**
 * Workers build via vinext. The Worker itself is configured in wrangler.jsonc.
 * - `unstable_cache` goes to Workers KV, page ISR to the Workers Cache with tag
 *   purges, so `revalidateTag` still refreshes catalog pages.
 * - `next/image` goes through Cloudflare Images.
 * - Tailwind runs as a Vite plugin because Vite's CSS @import step can't
 *   resolve `@import "tailwindcss"`. postcss.config.mjs is only for `next build`.
 */
export default defineConfig({
  css: { postcss: { plugins: [] } },
  define: { __VIDEO_SIZES__: JSON.stringify(videoSizes) },
  plugins: [
    tailwindcss(),
    plainChunkNames,
    vinext({
      cache: {
        // Same KV adapter, wrapped so a failed KV write never fails a request.
        data: {
          ...kvDataAdapter(),
          adapter: fileURLToPath(new URL("./worker/kv-data-cache.ts", import.meta.url)),
        },
        cdn: workersCacheCdnAdapter(),
      },
      images: { optimizer: imagesOptimizer() },
    }),
    cloudflare({
      viteEnvironment: {
        name: "rsc",
        childEnvironments: ["ssr"],
      },
    }),
  ],
})
