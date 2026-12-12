import { Inter } from "next/font/google"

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
