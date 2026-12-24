import { Inter, League_Gothic } from "next/font/google"

/**
 * The site: Inter (variable, 400–700) backs up the Mac system face (SF Pro)
 * on Windows, Linux and Android, so 600 headings are real weights. Set on
 * <html> by the root layout; `font-system` (styles/product-theme.css) reads it.
 */
export const interVariable = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
})

/**
 * Backs up SF Pro's narrowest width for the Depth Effect headline
 * (`tall-words.client.tsx`) where Apple's font is missing: at its own
 * narrowest it is nearly the same width. Not preloaded, so a Mac that has the
 * real letters never fetches it.
 */
export const tallFallback = League_Gothic({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-tall",
  display: "swap",
  preload: false,
})
