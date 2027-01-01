/**
 * Share images that were replaced. Their names carry a content hash, so a new
 * picture gets a new name and the old file goes, but links shared earlier
 * still ask for it. `scripts/generate-og-images.mjs` records every name it
 * removes in `og-retired.json`; next.config.mjs redirects each to the current
 * image of the same page. Plain JavaScript: both run it as it is.
 */
const IMAGE = /^([a-z0-9-]+)\.([a-f0-9]{10})\.jpg$/

/** `{ slug: current file }` from the manifest. */
function currentImages(manifest) {
  return new Map(
    Object.values(manifest).map(({ file }) => [file.match(IMAGE)?.[1], file])
  )
}

/**
 * The record after a run: `{ slug: [old hashes] }`, sorted. A hash that is in
 * use again leaves the record, or its redirect would hide the live file.
 */
export function recordRetired(record, removedFiles, manifest) {
  const live = new Set(Object.values(manifest).map(({ file }) => file))
  const next = {}
  const add = (slug, hash) => {
    if (live.has(`${slug}.${hash}.jpg`)) return
    next[slug] = [...new Set([...(next[slug] ?? []), hash])].sort()
  }
  for (const [slug, hashes] of Object.entries(record))
    for (const hash of hashes) add(slug, hash)
  for (const file of removedFiles) {
    const match = file.match(IMAGE)
    if (match) add(match[1], match[2])
  }
  return Object.fromEntries(
    Object.entries(next).sort(([a], [b]) => (a < b ? -1 : 1))
  )
}

/**
 * One rule per page with retired images. Temporary, because the current name
 * changes again with the next picture. A page that no longer has an image gets
 * no rule, so its old names stay 404.
 */
export function retiredImageRedirects(record, manifest) {
  const current = currentImages(manifest)
  return Object.entries(record).flatMap(([slug, hashes]) => {
    const file = current.get(slug)
    const old = hashes.filter((hash) => `${slug}.${hash}.jpg` !== file)
    if (!file || old.length === 0) return []
    return [
      {
        source: `/og/${slug}.:hash(${old.join("|")}).jpg`,
        destination: `/og/${file}`,
        permanent: false,
      },
    ]
  })
}
