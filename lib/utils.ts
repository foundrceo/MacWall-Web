import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

/**
 * tailwind-merge only knows Tailwind's default scale. Without this, a custom
 * font-size token such as `text-nav` is read as a text colour and dropped when
 * a colour class like `text-ink-strong` follows it. Keep these in sync with
 * the `--text-*`, `--radius-*` and `--animate-*` tokens in
 * styles/product-theme.css.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        "hero",
        "headline",
        "headline-sm",
        "title",
        "eyebrow",
        "intro",
        "stat",
        "lede",
        "fine",
        "nav",
      ],
      radius: ["tile", "tile-sm", "media", "card", "control", "bento"],
      animate: [
        "overlay-in",
        "overlay-out",
        "pop-in",
        "pop-out",
        "sheet-in",
        "sheet-out",
        "shimmer",
        "badge-shine",
      ],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
