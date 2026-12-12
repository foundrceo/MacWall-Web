import type { JsonLdNode } from "@/lib/seo/json-ld-helpers"

/**
 * Structured-data helpers for the comparison pages.
 */

/** A product the page compares MacWall with. */
export type ComparedApp = {
  name: string
  url: string
  operatingSystem?: string
  /** Who makes it, when the developer names themselves. */
  developer?: string
}

/**
 * A plain Thing typed as software through `additionalType`: a nested
 * SoftwareApplication would be a Software App rich-result candidate, and the
 * site never supplies offers or ratings for other apps. Only MacWall's own
 * `#softwareapplication` node is a SoftwareApplication.
 */
export function comparedAppNode(app: ComparedApp): JsonLdNode {
  return {
    "@type": "Thing",
    additionalType: "https://schema.org/SoftwareApplication",
    name: app.name,
    url: app.url,
    sameAs: app.url,
    ...(app.operatingSystem || app.developer
      ? {
          description: [
            app.developer ? `By ${app.developer}.` : null,
            app.operatingSystem ? `Runs on ${app.operatingSystem}.` : null,
          ]
            .filter(Boolean)
            .join(" "),
        }
      : {}),
  }
}
