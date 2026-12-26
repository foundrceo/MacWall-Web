/**
 * The rules behind scripts/catalog-check.mjs, kept free of network and files
 * so tests can run them.
 */

/** 256-bit difference hash of a 17x16 grey image: near-identical posters differ in few bits. */
export function differenceHash(grey) {
  let hash = 0n
  for (let y = 0; y < 16; y += 1) {
    for (let x = 0; x < 16; x += 1) {
      hash = (hash << 1n) | (grey[y * 17 + x] > grey[y * 17 + x + 1] ? 1n : 0n)
    }
  }
  return hash
}

export function hashDistance(a, b) {
  let bits = 0
  for (let rest = a ^ b; rest; rest &= rest - 1n) bits += 1
  return bits
}

/** Flat posters (one colour, a plain gradient) hash alike without being copies. */
export function isPlainHash(hash) {
  const set = hashDistance(hash, 0n)
  return set < 32 || set > 224
}

const plain = (name) =>
  name
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()

/** Groups of rows that share `key(row)`, ignoring empty keys. */
export function repeats(rows, key) {
  const groups = new Map()
  for (const row of rows) {
    const value = key(row)
    if (value) groups.set(value, [...(groups.get(value) ?? []), row])
  }
  return [...groups.values()].filter((group) => group.length > 1)
}

/** Problems with one row's own details. `blocking` ones should stop a batch. */
export function rowProblems(row) {
  const problems = []
  const block = (text) => problems.push({ blocking: true, text })
  const note = (text) => problems.push({ blocking: false, text })
  const [width, height] = (row.resolution ?? "").split(/[x×]/).map(Number)

  if (!row.name?.trim()) block("no name")
  if (!row.video_key) block("no video file")
  if (!row.thumb_key) block("no poster")
  if (!width || !height) block("no resolution")
  else if (Math.min(width, height) < 1080) note(`only ${width}x${height}`)
  if (!row.duration_seconds) note("no length (a still, or not measured)")
  if (row.rights_status !== "attested")
    block(`rights are ${row.rights_status ?? "unknown"}, not attested`)
  if (!(row.tags ?? []).some((tag) => tag.trim().toLowerCase() !== "community"))
    note("no tag that says what it shows")
  return problems
}

/** Rows in `batch` that repeat a name anywhere in `all`. */
export function repeatedNames(batch, all) {
  const inBatch = new Set(batch.map((row) => row.id))
  return repeats(all, (row) => plain(row.name ?? "")).filter((group) =>
    group.some((row) => inBatch.has(row.id))
  )
}

/** Pairs whose posters are close to identical, at least one of them in `batch`. */
export function similarPosters(batch, hashes, maxDistance = 16) {
  const pairs = []
  const inBatch = new Set(batch.map((row) => row.id))
  const usable = [...hashes].filter(([, hash]) => !isPlainHash(hash))
  usable.forEach(([a, hashA], index) => {
    for (const [b, hashB] of usable.slice(index + 1)) {
      if (!inBatch.has(a) && !inBatch.has(b)) continue
      const distance = hashDistance(hashA, hashB)
      if (distance <= maxDistance) pairs.push({ a, b, distance })
    }
  })
  return pairs
}
