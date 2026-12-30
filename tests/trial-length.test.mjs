import assert from "node:assert/strict"
import { readdirSync, readFileSync } from "node:fs"
import test from "node:test"

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8")

// Three places know how long the trial is. If one moves alone, people read a
// wrong promise or get "your trial has ended" while it is still running.
test("the server, the trial emails and the site agree on the trial length", () => {
  const site = Number(read("lib/macwall-site.ts").match(/^ {2}days: (\d+),$/m)?.[1])
  assert.ok(site > 0)

  const server = read("supabase/functions/macwall-license-verify/index.ts")
  assert.ok(server.includes(`const TRIAL_SECONDS = ${site} * 24 * 60 * 60\n`))

  const latest = readdirSync(new URL("../supabase/migrations", import.meta.url))
    .sort()
    .map((name) => read(`supabase/migrations/${name}`))
    .filter((sql) => sql.includes("function public.enqueue_macwall_trial_ended_emails"))
    .at(-1)
  assert.ok(latest.includes(`now() - interval '${site} days'`))
})
