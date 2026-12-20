import { type NextRequest, NextResponse } from "next/server"

import {
  VERIFY_CALLBACK_PATH,
  VERIFY_COOKIE,
  type VerifyResult,
  appResultUrl,
  callbackUrl,
  readState,
  verifyOrigin,
} from "@/lib/discord/bot/app-verify"
import { giveMemberCode } from "@/lib/discord/bot/give-code"
import {
  discordUserFromCode,
  isGuildMember,
  verifyStateSecret,
} from "@/lib/discord/bot/oauth"
import { appKv } from "@/lib/env/worker-bindings"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const maxDuration = 30

/** Where Discord sends the person back: look them up, answer the app. */
export async function GET(request: NextRequest) {
  const url = new URL(request.url)
  const secret = verifyStateSecret()
  const state = secret
    ? await readState(url.searchParams.get("state"), secret, Date.now())
    : null
  if (!state || request.cookies.get(VERIFY_COOKIE)?.value !== state.nonce) {
    return new NextResponse(
      "This sign-in has expired. Close this window and try again from MacWall.",
      { status: 400, headers: { "Cache-Control": "no-store" } }
    )
  }

  let answer: VerifyResult
  const code = url.searchParams.get("code")
  if (!code) {
    const denied = url.searchParams.get("error") === "access_denied"
    answer = { result: denied ? "cancelled" : "error" }
  } else {
    try {
      answer = await check(code, callbackUrl(verifyOrigin(url)))
    } catch (error) {
      console.error(
        "[discord/verify]",
        error instanceof Error ? error.message : error
      )
      answer = { result: "error" }
    }
  }

  const response = new NextResponse(null, {
    status: 302,
    headers: {
      Location: appResultUrl(state.scheme, state.request, answer),
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
    },
  })
  response.cookies.set(VERIFY_COOKIE, "", { path: VERIFY_CALLBACK_PATH, maxAge: 0 })
  return response
}

async function check(code: string, redirectUri: string): Promise<VerifyResult> {
  const userId = await discordUserFromCode(code, redirectUri)
  if (!(await isGuildMember(userId))) return { result: "not_member" }
  const kv = await appKv()
  if (!kv) throw new Error("KV unavailable")
  const outcome = await giveMemberCode(kv, userId, "app")
  if (outcome.status === "wait")
    return { result: "wait", retryAt: outcome.retryAt }
  if (outcome.status === "error") return { result: "error" }
  return { result: "member", code: outcome.code, expiresAt: outcome.expiresAt }
}
