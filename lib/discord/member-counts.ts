import { macwall } from "@/lib/macwall-site"

export type DiscordMemberCounts = { members: number; online: number }

/** Reads Discord's public invite answer; null when it holds no usable counts. */
export function parseInviteCounts(body: unknown): DiscordMemberCounts | null {
  if (typeof body !== "object" || body === null) return null
  const invite = body as Record<string, unknown>
  const members = invite.approximate_member_count
  const online = invite.approximate_presence_count
  if (!Number.isInteger(members) || !Number.isInteger(online)) return null
  if ((members as number) <= 0 || (online as number) < 0) return null
  return { members: members as number, online: online as number }
}

/** Discord's public invite endpoint: no token, and nothing about the visitor. */
export function inviteCountsUrl(): string {
  const code = macwall.discordInvite.split("/").pop()
  return `https://discord.com/api/v10/invites/${code}?with_counts=true`
}
