/**
 * The MacWall Discord bot: who it is and where it works. IDs are public
 * (Discord shows them to anyone with Developer Mode), so they live here; the
 * bot token is the only secret (DISCORD_BOT_TOKEN).
 */

/** The MacWall server. */
export const DISCORD_GUILD_ID = "1507354017028640798"
/** #general, where the welcome DM sends people to say hi. */
export const DISCORD_GENERAL_CHANNEL_ID = "1520789104865054771"
/** The channel the "Get my code" panel is posted in (found by name). */
export const DISCORD_DISCOUNT_CHANNEL_NAME = "member-discount"

/** The bot application (Developer Portal › General Information). */
export const DISCORD_APPLICATION_ID_DEFAULT = "1582051222750498858"
/** Ed25519 key Discord signs interactions with (General Information). */
export const DISCORD_PUBLIC_KEY_DEFAULT =
  "3ca0485a359eab7144332165883571b8a884ea40937e4d876b660346213df232"

export function discordApplicationId(): string {
  return (
    process.env.DISCORD_APPLICATION_ID?.trim() || DISCORD_APPLICATION_ID_DEFAULT
  )
}

export function discordPublicKey(): string {
  return process.env.DISCORD_PUBLIC_KEY?.trim() || DISCORD_PUBLIC_KEY_DEFAULT
}

export function discordBotToken(): string | null {
  return process.env.DISCORD_BOT_TOKEN?.trim() || null
}

/** The button on the #member-discount panel. */
export const MEMBER_CODE_BUTTON_ID = "macwall:member-code"
/** The slash command that does the same. */
export const MEMBER_CODE_COMMAND = "discount"

/** The Wallpaper Drops purple the other MacWall posts use. */
export const BOT_ACCENT = 0xaa00ff
