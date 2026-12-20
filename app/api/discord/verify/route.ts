import { NextResponse } from "next/server"

import {
  VERIFY_CALLBACK_PATH,
  VERIFY_COOKIE,
  VERIFY_TTL_MS,
  appScheme,
  authorizeUrl,
  isRequestId,
  signState,
  verifyOrigin,
} from "@/lib/discord/bot/app-verify"
import { discordBotToken } from "@/lib/discord/bot/config"
import { discordClientSecret, verifyStateSecret } from "@/lib/discord/bot/oauth"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

/**
 * Starts the Mac app's "I've joined" check (lib/discord/bot/app-verify.ts).
 * - `?ready`: says whether the check works here, so the app never opens a
 *   sign-in window that can't lead anywhere.
 * - `?app=macwall&request=…`: on to Discord's consent page.
 */
export async function GET(request: Request) {
  const url = new URL(request.url)
  const noStore = { "Cache-Control": "no-store" }
  const secret = verifyStateSecret()
  const isReady = !!secret && !!discordClientSecret() && !!discordBotToken()
  if (url.searchParams.has("ready")) {
    return NextResponse.json(
      { ready: isReady },
      { status: isReady ? 200 : 503, headers: noStore }
    )
  }

  const scheme = appScheme(url.searchParams.get("app"))
  const requestId = url.searchParams.get("request")
  if (!scheme || !isRequestId(requestId)) {
    return new NextResponse("Open this from MacWall.", { status: 400, headers: noStore })
  }
  if (!isReady || !secret) {
    return new NextResponse("This check isn't available right now.", { status: 503, headers: noStore })
  }

  const nonce = crypto.randomUUID()
  const state = await signState(
    { scheme, request: requestId, nonce, expiresAt: Date.now() + VERIFY_TTL_MS },
    secret
  )
  const response = NextResponse.redirect(authorizeUrl(verifyOrigin(url), state), {
    status: 302,
    headers: noStore,
  })
  response.cookies.set(VERIFY_COOKIE, nonce, {
    httpOnly: true,
    secure: url.protocol === "https:",
    // Lax: Discord's redirect back is a top-level navigation.
    sameSite: "lax",
    path: VERIFY_CALLBACK_PATH,
    maxAge: VERIFY_TTL_MS / 1000,
  })
  return response
}
