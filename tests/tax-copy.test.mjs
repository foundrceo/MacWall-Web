import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { readFileSync } from "node:fs"
import test from "node:test"

// Checkout adds tax on top through Stripe Managed Payments (since 2026-12-03).
test("no page says tax isn't added at checkout", () => {
  const files = execFileSync("git", ["ls-files", "app", "components", "lib"])
    .toString()
    .split("\n")
    .filter((file) => /\.tsx?$/.test(file))
  assert.ok(files.length > 100)
  for (const file of files) {
    assert.doesNotMatch(
      readFileSync(file, "utf8"),
      /(?:don(?:'|’|&apos;)t|do not) currently add sales tax|no (?:sales )?tax(?:es)? (?:is |are )?added/i,
      file
    )
  }
})
