/**
 * Cron Triggers: expression → the `/api/cron/*` route (or routes, run one
 * after another) it runs. worker/index.ts dispatches on this map, and
 * wrangler.jsonc `triggers.crons` lists the same expressions. The Workers Free
 * plan allows 5 cron triggers, so a new job on an existing cadence joins that
 * expression's list instead of adding a sixth.
 */
export const CRON_ROUTES: Record<string, string | readonly string[]> = {
  "*/5 * * * *": "/api/cron/checkout-recovery",
  // The Discord post of a new app version rides the same 10-minute trigger.
  "*/10 * * * *": ["/api/cron/trial-ended", "/api/cron/discord-changelog"],
  "7,22,37,52 * * * *": "/api/cron/prune-checkouts",
  // Every 5 minutes, a minute after sales start and end (they do on :00/:30).
  "1,6,11,16,21,26,31,36,41,46,51,56 * * * *": "/api/cron/sale-boundary",
  "15 3 * * *": "/api/cron/indexnow",
}
