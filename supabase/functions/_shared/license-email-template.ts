/**
 * The license email a buyer gets the moment Stripe confirms payment.
 *
 * Pure TypeScript with no runtime imports: stripe-license-email sends it and
 * the admin preview in the Next app renders the same function, so the two
 * cannot drift apart. Uses the shared layout in ./email-layout.ts.
 */

import {
  renderEmailHtml,
  renderEmailText,
  type EmailBrand,
  type EmailContent,
} from "./email-layout.ts"

export type LicenseEmailArgs = {
  appName: string
  /** Real sends: the buyer's key, never a sample. */
  licenseKey: string
  maxDevices: number
  /**
   * Set when this key includes the free Mac on a 10-Mac or larger license.
   * `maxDevices` already counts it.
   */
  friendLicense?: boolean
  siteUrl: string
  logoUrl: string
  supportEmail: string
  /**
   * Set on the purchase email only. A $5 coupon the buyer can use on another
   * license or give to a friend. One use, 30 days.
   */
  friendCode?: {
    code: string
    expiresLabel: string
    checkoutHref: string
  } | null
}

export type LicenseEmail = {
  subject: string
  preheader: string
  html: string
  text: string
}

export function licenseEmailSubject(appName = "MacWall"): string {
  return `Your ${appName} Pro license`
}

/**
 * The button uses the https activate page, not the `macwall://` link: Gmail
 * and Outlook drop links with a custom scheme, which left those buyers with a
 * button that did nothing. The page opens the app and falls back to showing
 * the key. The plain-text part carries both links.
 */
function licenseEmailLinks(siteUrl: string, licenseKey: string) {
  const encoded = encodeURIComponent(licenseKey)
  return {
    activateHref: `${siteUrl.replace(/\/+$/, "")}/activate?key=${encoded}`,
    deepLink: `macwall://activate?key=${encoded}`,
  }
}

export function buildLicenseEmail(args: LicenseEmailArgs): LicenseEmail {
  const { appName, licenseKey, maxDevices } = args
  if (!licenseKey.trim()) {
    throw new Error("buildLicenseEmail: licenseKey required")
  }
  const { activateHref, deepLink } = licenseEmailLinks(args.siteUrl, licenseKey)
  const macs = maxDevices === 1 ? "1 Mac" : `up to ${maxDevices} Macs`
  const friendLicense = args.friendLicense === true && maxDevices > 1

  const friend = args.friendCode
  const content: EmailContent = {
    subject: licenseEmailSubject(appName),
    preheader: friend
      ? `Your license key is inside, plus a $5 coupon. Use it yourself or share it with a friend until ${friend.expiresLabel}.`
      : `Your license key is inside. Activate ${appName} Pro on your Mac in one click.`,
    headline: `Your ${appName} Pro license`,
    paragraphs: [
      `Thanks for buying ${appName} Pro. Click the button on your Mac to activate, or paste the key into the app.`,
      ...(friendLicense
        ? [
            "This key includes 1 free Mac for a friend. They can share it with anyone.",
          ]
        : []),
      ...(friend
        ? [
            `You also get a $5 coupon. Use ${friend.code} on another Pro or Pro+ license, or send it to a friend. It works once and expires ${friend.expiresLabel}.`,
          ]
        : []),
    ],
    ...(friend
      ? {
          offer: {
            badge: `Expires ${friend.expiresLabel}`,
            amount: "$5 off",
            caption: "Use it yourself or share it with a friend",
            code: friend.code,
            hint: "One use. They enter it at checkout, or open the link.",
          },
          secondaryLink: {
            label: "Use the coupon",
            href: friend.checkoutHref,
          },
          fineprint:
            "The coupon takes $5 off one Pro or Pro+ license of $6 or more. Use it yourself or share it with a friend. Once, until the date above.",
        }
      : {}),
    info: [
      {
        label: "License key",
        value: licenseKey,
        hint: friendLicense
          ? `Works on ${macs}, including 1 free Mac for a friend`
          : `Works on ${macs}`,
        mono: true,
      },
    ],
    button: { label: `Activate ${appName} Pro`, href: activateHref },
    // Buyers asked to "cancel my subscription": say plainly that it isn't one.
    note: "One-time purchase, no subscription, nothing renews. Keep this email: you'll need the key to activate another Mac.",
    reason: `You got this because you bought ${appName} Pro.`,
  }
  const brand: EmailBrand = {
    appName,
    siteUrl: args.siteUrl,
    logoUrl: args.logoUrl,
    supportEmail: args.supportEmail,
  }

  return {
    subject: content.subject,
    preheader: content.preheader,
    html: renderEmailHtml(content, brand),
    // The app link works when the mail is read as plain text on the Mac.
    text: `${renderEmailText(content, brand)}\nOpen in the app: ${deepLink}`,
  }
}

/** Three days before a friend code expires. */
export function buildFriendCreditReminder(args: {
  appName: string
  siteUrl: string
  logoUrl: string
  supportEmail: string
  code: string
  expiresLabel: string
  checkoutHref: string
  unsubscribeHref?: string | null
}): LicenseEmail {
  const content: EmailContent = {
    subject: `Your $5 coupon expires ${args.expiresLabel}`,
    preheader: `${args.code} still takes $5 off one ${args.appName} license. It expires in 3 days.`,
    headline: "Your $5 coupon expires in 3 days",
    paragraphs: [
      `You still have a $5 coupon for ${args.appName}.`,
      `Use ${args.code} yourself, or send it to a friend. After ${args.expiresLabel} it stops working.`,
    ],
    offer: {
      badge: `Expires ${args.expiresLabel}`,
      amount: "$5 off",
      caption: "Use it yourself or share it with a friend",
      code: args.code,
      hint: "One use, on a license of $6 or more.",
    },
    button: { label: "Use the coupon", href: args.checkoutHref },
    note: "If they've already used it, you can ignore this.",
    reason: `You got this because you bought ${args.appName} and still have a friend code.`,
    unsubscribeHref: args.unsubscribeHref ?? null,
  }
  const brand: EmailBrand = {
    appName: args.appName,
    siteUrl: args.siteUrl,
    logoUrl: args.logoUrl,
    supportEmail: args.supportEmail,
  }
  return {
    subject: content.subject,
    preheader: content.preheader,
    html: renderEmailHtml(content, brand),
    text: renderEmailText(content, brand),
  }
}
