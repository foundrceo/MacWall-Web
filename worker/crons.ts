/**
 * A cron job: its `/api/cron/*` route, and optionally the UTC hours it runs
 * in when it shares a trigger that fires more often than it should run.
 */
export type CronJob = string | { path: string; utcHours: readonly number[] }

/**
 * Cron Triggers: expression → the job (or jobs, run one after another) it
 * runs. worker/index.ts dispatches on this map, and wrangler.jsonc
 * `triggers.crons` lists the same expressions. The Workers Free plan allows 5
 * cron triggers, so a new job on an existing cadence joins that expression's
 * list instead of adding a sixth.
 */
export const CRON_ROUTES: Record<string, CronJob | readonly CronJob[]> = {
  // The Discord welcome DM (new members' personal code) rides the 5-minute
  // trigger checkout-recovery already uses: one Discord request a run. Last,
  // so it can't hold up the others: a removed wallpaper's pages, once more.
  "*/5 * * * *": [
    "/api/cron/checkout-recovery",
    "/api/cron/discord-welcome",
    "/api/cron/removed-wallpapers",
  ],
  // The Discord post of a new app version rides the same 10-minute trigger,
  // and so does refreshing the pages that name the released version.
  "*/10 * * * *": [
    "/api/cron/trial-ended",
    "/api/cron/discord-changelog",
    "/api/cron/site-release",
  ],
  "7,22,37,52 * * * *": "/api/cron/prune-checkouts",
  // Every 5 minutes, a minute after sales start and end (they do on :00/:30).
  "1,6,11,16,21,26,31,36,41,46,51,56 * * * *": "/api/cron/sale-boundary",
  // Every 3 hours: new wallpapers to Discord (8 runs a day keeps requests
  // low); IndexNow keeps its once-a-day 03:15 UTC slot.
  "15 */3 * * *": [
    { path: "/api/cron/indexnow", utcHours: [3] },
    "/api/cron/discord-wallpapers",
  ],
}

/** The routes a trigger runs at `scheduledTime` (ms since epoch). */
export function cronPathsAt(cron: string, scheduledTime: number): string[] {
  const jobs = CRON_ROUTES[cron]
  const list: readonly CronJob[] =
    jobs === undefined ? [] : Array.isArray(jobs) ? jobs : [jobs as CronJob]
  const hour = new Date(scheduledTime).getUTCHours()
  return list.flatMap((job) =>
    typeof job === "string"
      ? [job]
      : job.utcHours.includes(hour)
        ? [job.path]
        : []
  )
}
