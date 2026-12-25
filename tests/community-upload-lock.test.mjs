import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import ts from "typescript"
import "./alias-hooks.mjs"
import { loadFunctions } from "./source-harness.mjs"

const rules = await import("../lib/community/submit-validation.ts")
// Node can't strip this file's parameter property, so compile it first.
const { readBoundedJson, RequestBodyError } = await import(
  `data:text/javascript;base64,${Buffer.from(
    ts.transpileModule(fs.readFileSync("lib/http/bounded-json.ts", "utf8"), {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.ES2022,
      },
    }).outputText
  ).toString("base64")}`
)

const ID = "0f8a9d3e-2b4c-4d6e-8f10-123456789abc"
const VIDEO_KEY = `community-pending/${ID}/video.mp4`
const source = fs.readFileSync("lib/community/community-multipart.ts", "utf8")
/** The module's own pattern, so the test can't drift from it. */
const pattern = (name) => {
  const [, body, flags] = source.match(
    new RegExp(`const ${name} =\\s*/(.+)/([a-z]*)\\n`)
  )
  return new RegExp(body, flags)
}

function multipart({ submitted = false } = {}) {
  const calls = []
  const functions = loadFunctions(
    "lib/community/community-multipart.ts",
    [
      "assertCommunityVideoKey",
      "normalizeUploadUuid",
      "communityUploadAlreadySubmitted",
      "assertNotSubmitted",
      "normalizeUploadId",
      "normalizeKey",
      "normalizeSizeBytes",
      "partCountForSize",
      "asyncPool",
      "normalizeParts",
      "createCommunityMultipartUpload",
      "completeCommunityMultipartUpload",
      "abortCommunityMultipartUpload",
    ],
    {
      ...rules,
      UUID_RE: pattern("UUID_RE"),
      COMMUNITY_VIDEO_KEY_RE: pattern("COMMUNITY_VIDEO_KEY_RE"),
      PART_ETAG_RE: pattern("PART_ETAG_RE"),
      MAX_PARTS: 10_000,
      PART_URL_CONCURRENCY: 24,
      PART_PRESIGN_EXPIRES_SECONDS: 7200,
      THUMB_PRESIGN_EXPIRES_SECONDS: 900,
      COMMUNITY_MULTIPART_PART_SIZE_BYTES: 16 * 1024 * 1024,
      r2CreateMultipartUpload: async (key) => {
        calls.push(["create", key])
        return { uploadId: "mpu" }
      },
      r2PresignUploadPartUrl: async (_key, _id, part) => `https://r2.test/${part}`,
      r2PresignPutUrl: async () => "https://r2.test/thumb",
      r2CompleteMultipartUpload: async (...args) => calls.push(["complete", ...args]),
      r2AbortMultipartUpload: async (...args) => calls.push(["abort", ...args]),
      getSupabaseAdmin: () => ({
        from: () => ({
          select: () => ({
            in: (column, keys) => ({
              limit: async () => ({
                data:
                  submitted && column === "video_key" && keys.includes(VIDEO_KEY)
                    ? [{ id: "row" }]
                    : [],
                error: null,
              }),
            }),
          }),
        }),
      }),
    }
  )
  return { ...functions, calls }
}

// What the Mac app sends (CommunityUploadClient+Multipart.swift).
const createBody = { uploadId: ID, videoExtension: "mp4", videoContentType: "video/mp4", sizeBytes: 40 * 1024 * 1024 }
const parts = [
  { partNumber: 1, etag: '"9b2cf535f27731c974343645a3985328"' },
  { partNumber: 2, etag: "9b2cf535f27731c974343645a3985328" },
]

test("a new upload works as before, with quoted, bare or missing etags", async () => {
  const { createCommunityMultipartUpload, completeCommunityMultipartUpload, calls } = multipart()
  const created = await createCommunityMultipartUpload(createBody)
  assert.equal(created.key, VIDEO_KEY)
  assert.equal(created.partUrls.length, 3)
  await completeCommunityMultipartUpload({ key: VIDEO_KEY, uploadId: "mpu", parts })
  await completeCommunityMultipartUpload({ key: VIDEO_KEY, uploadId: "mpu" })
  assert.deepEqual(calls[1], ["complete", VIDEO_KEY, "mpu", parts])
  assert.equal(calls[2][3], undefined)
})

test("a submitted upload gets no new multipart upload and can't complete one", async () => {
  const { createCommunityMultipartUpload, completeCommunityMultipartUpload, abortCommunityMultipartUpload, calls } =
    multipart({ submitted: true })
  // Another extension is the same upload.
  for (const videoExtension of ["mp4", "mov"]) {
    await assert.rejects(createCommunityMultipartUpload({ ...createBody, videoExtension }), /already_submitted/)
  }
  await assert.rejects(
    completeCommunityMultipartUpload({ key: VIDEO_KEY.replace(ID, ID.toUpperCase()), uploadId: "mpu", parts }),
    /already_submitted/
  )
  assert.deepEqual(calls, [])
  await abortCommunityMultipartUpload({ key: VIDEO_KEY, uploadId: "mpu" })
  assert.equal(calls[0][0], "abort")
})

test("an etag can't carry XML, and part numbers stay in range", async () => {
  const { completeCommunityMultipartUpload, calls } = multipart()
  for (const part of [
    { partNumber: 1, etag: "x</ETag></Part><Part>" },
    { partNumber: 1, etag: "a&b" },
    { partNumber: 1, etag: "" },
    { partNumber: 10_001, etag: "abc" },
  ]) {
    await assert.rejects(
      completeCommunityMultipartUpload({ key: VIDEO_KEY, uploadId: "mpu", parts: [part] }),
      /partNumber and etag/
    )
  }
  assert.deepEqual(calls, [])
})

const routeGlobals = {
  NextResponse: { json: (body, init) => Response.json(body, init) },
  readBoundedJson,
  RequestBodyError,
  clientIpFromRequest: () => "192.0.2.1",
  checkRateLimit: () => ({ limited: false }),
  consumePublicQuota: async () => true,
}
const post = (body) =>
  new Request("https://example.test", { method: "POST", body: JSON.stringify(body) })

test("the single-file route refuses new URLs once submitted", async () => {
  for (const [submitted, status] of [[false, 200], [true, 409]]) {
    const signed = []
    const { POST } = loadFunctions("app/api/community/upload/route.ts", ["POST", "bad"], {
      ...routeGlobals,
      ...rules,
      UUID_RE: pattern("UUID_RE"),
      PRESIGN_EXPIRY_SECONDS: 900,
      communityUploadAlreadySubmitted: async (id) => id === ID && submitted,
      r2PresignPutUrl: async (key) => {
        signed.push(key)
        return "https://r2.test/put"
      },
    })
    const response = await POST(post({ uploadId: ID, videoExtension: "mp4" }))
    assert.equal(response.status, status)
    assert.equal(signed.length, submitted ? 0 : 2)
  }
})

test("storage errors reach the log, not the caller", async () => {
  const logged = []
  const complete = (message) =>
    loadFunctions("app/api/community/upload/multipart/route.ts", ["POST", "bad"], {
      ...routeGlobals,
      console: { error: (...args) => logged.push(args.join(" ")) },
      completeCommunityMultipartUpload: async () => {
        throw new Error(message)
      },
    }).POST(post({ action: "complete" }))
  const storage = await complete(`R2 multipart complete failed for ${VIDEO_KEY}: HTTP 400 <Error/>`)
  assert.equal(storage.status, 400)
  assert.deepEqual(await storage.json(), { error: "multipart_failed" })
  assert.match(logged[0], /<Error\/>/)
  assert.deepEqual(await (await complete("already_submitted")).json(), { error: "already_submitted" })
})

test("approving refuses files changed after submission or over the limit", async () => {
  const createdAt = "2026-12-25T12:00:00.000Z"
  const at = (seconds) => Date.parse(createdAt) + seconds * 1000
  const check = (video, thumb) =>
    loadFunctions("lib/admin/uploads.ts", ["assertSubmittedFiles"], {
      SUBMIT_CLOCK_SLACK_MS: 120_000,
      COMMUNITY_MAX_VIDEO_BYTES: rules.COMMUNITY_MAX_VIDEO_BYTES,
      r2ObjectInfo: async (key) => (key === "video" ? video : thumb),
    }).assertSubmittedFiles({ createdAt, videoKey: "video", thumbKey: "thumb" })
  // What the moderator reads: the console shows an unknown error as it is.
  const { describeApiError } = await import(
    "../components/admin/uploads/review-types.ts"
  )
  const shows = (text) => (error) =>
    text.test(describeApiError(error.message, "fallback"))
  const changed = shows(/^The files were replaced .+ ask for a new upload\.$/)
  const tooLarge = shows(/^This video is over the 300 MB limit/)
  assert.equal(rules.COMMUNITY_MAX_VIDEO_BYTES, 300 * 1024 * 1024)
  const file = { sizeBytes: 1000, lastModifiedMs: at(-5) }
  await check(file, file)
  await check({ ...file, lastModifiedMs: at(60) }, file)
  await check({ sizeBytes: null, lastModifiedMs: null }, file)
  const late = { ...file, lastModifiedMs: at(121) }
  await assert.rejects(check(late, file), changed)
  await assert.rejects(check(file, late), changed)
  await assert.rejects(
    check({ ...file, sizeBytes: rules.COMMUNITY_MAX_VIDEO_BYTES + 1 }, file),
    tooLarge
  )
  // Before anything is copied into the catalog.
  const uploads = fs.readFileSync("lib/admin/uploads.ts", "utf8")
  assert.match(uploads, /await assertSubmittedFiles\(upload\)\s+await Promise\.all\(\[\s+r2CopyObject/)
})
