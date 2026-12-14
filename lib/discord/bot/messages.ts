import {
  BOT_ACCENT,
  DISCORD_GENERAL_CHANNEL_ID,
  DISCORD_GUILD_ID,
  MEMBER_CODE_BUTTON_ID,
} from "@/lib/discord/bot/config"
import { MEMBER_CODE_PERCENT_OFF } from "@/lib/discord/bot/member-code"

const PRICING_URL = "https://macwall.app/pricing"
const GENERAL_URL = `https://discord.com/channels/${DISCORD_GUILD_ID}/${DISCORD_GENERAL_CHANNEL_ID}`

/** Discord's "Components V2" message flag; EPHEMERAL is "only you can see this". */
export const IS_COMPONENTS_V2 = 1 << 15
export const EPHEMERAL = 1 << 6

type Button = {
  type: 2
  style: 1 | 5
  label: string
  emoji?: { name: string }
  url?: string
  custom_id?: string
}

function linkButton(label: string, url: string, emoji?: string): Button {
  return { type: 2, style: 5, label, url, ...(emoji ? { emoji: { name: emoji } } : {}) }
}

/** The link that opens pricing with the code already applied. */
export function redeemUrl(code: string): string {
  return `${PRICING_URL}?promo=${encodeURIComponent(code)}&utm_source=discord&utm_medium=bot&utm_campaign=member_code`
}

/** Discord renders `<t:…>` in each reader's own time zone. */
function expiryLine(expiresAt: number): string {
  const seconds = Math.floor(expiresAt / 1000)
  return `-# Valid until <t:${seconds}:f> (<t:${seconds}:R>) · one use · Pro and Pro+`
}

/**
 * The DM with a member's personal code: a welcome when they just joined,
 * otherwise a plain "here's your code". One card: headline, the code in a
 * copyable block, when it ends, then Redeem and #general buttons.
 */
export function memberCodeDm(options: {
  code: string
  expiresAt: number
  welcome: boolean
}) {
  const { code, expiresAt, welcome } = options
  const intro = welcome
    ? `## Welcome to MacWall ✨\nThanks for joining the community! Here's your personal **${MEMBER_CODE_PERCENT_OFF}% off** code:`
    : `## Your MacWall member code 🎁\nHere's your personal **${MEMBER_CODE_PERCENT_OFF}% off** code:`
  return {
    flags: IS_COMPONENTS_V2,
    allowed_mentions: { parse: [] },
    components: [
      {
        type: 17,
        accent_color: BOT_ACCENT,
        components: [
          { type: 10, content: intro },
          { type: 10, content: "```\n" + code + "\n```" },
          { type: 10, content: expiryLine(expiresAt) },
          { type: 14, divider: true, spacing: 1 },
          {
            type: 1,
            components: [
              linkButton(`Redeem ${MEMBER_CODE_PERCENT_OFF}% off`, redeemUrl(code), "🎁"),
              linkButton("Say hi in #general", GENERAL_URL, "👋"),
            ],
          },
        ],
      },
    ],
  }
}

/** The pinned panel in #member-discount. */
export function memberCodePanel() {
  return {
    flags: IS_COMPONENTS_V2,
    allowed_mentions: { parse: [] },
    components: [
      {
        type: 17,
        accent_color: BOT_ACCENT,
        components: [
          {
            type: 10,
            content: [
              "## 🎁 Member discount",
              `Every member gets a personal **${MEMBER_CODE_PERCENT_OFF}% off** code for MacWall Pro and Pro+, sent to your DMs.`,
              "-# One code per member · valid 24 hours · one use · or type /discount anywhere",
            ].join("\n"),
          },
          {
            type: 1,
            components: [
              {
                type: 2,
                style: 1,
                label: "Get my code",
                emoji: { name: "🎁" },
                custom_id: MEMBER_CODE_BUTTON_ID,
              },
              linkButton("See pricing", PRICING_URL),
            ],
          },
        ],
      },
    ],
  }
}

/** The outcome of asking for a code, as the asker sees it. */
export type MemberCodeOutcome =
  | { status: "sent"; code: string; expiresAt: number }
  | { status: "dm_closed"; code: string; expiresAt: number }
  | { status: "wait"; retryAt: number }
  | { status: "error" }

/**
 * The private ("only you can see this") reply to the button or /discount.
 * Plain content + a link button, so it can fill in a deferred reply.
 */
export function memberCodeReply(outcome: MemberCodeOutcome) {
  if (outcome.status === "wait") {
    const at = Math.floor(outcome.retryAt / 1000)
    return {
      content: `You've already had your member code. A new one unlocks <t:${at}:D> (<t:${at}:R>).\n-# Questions? Ask in #help.`,
      components: [],
      allowed_mentions: { parse: [] },
    }
  }
  if (outcome.status === "error") {
    return {
      content: "Something went wrong on our side. Please try again in a minute.",
      components: [],
      allowed_mentions: { parse: [] },
    }
  }
  const lead =
    outcome.status === "sent"
      ? "🎁 **Sent to your DMs.** Here it is too:"
      : "🎁 Your DMs are closed, so here it is:"
  return {
    content: [lead, "```\n" + outcome.code + "\n```", expiryLine(outcome.expiresAt)].join("\n"),
    components: [
      {
        type: 1,
        components: [
          linkButton(`Redeem ${MEMBER_CODE_PERCENT_OFF}% off`, redeemUrl(outcome.code), "🎁"),
        ],
      },
    ],
    allowed_mentions: { parse: [] },
  }
}
