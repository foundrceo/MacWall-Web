import type { ComponentProps, CSSProperties } from "react"

import { cn } from "@/lib/utils"

/**
 * A native range input in the product look: a 4px track filled in action
 * blue up to the thumb, a white 24px thumb with a soft shadow, a blue focus
 * ring on keyboard focus. Native, so arrows, Page Up/Down and Home/End all
 * work and screen readers announce the value. Give it a label (htmlFor /
 * aria-label) and, when the number alone isn't meaningful, `aria-valuetext`.
 */
export function RangeInput({
  value,
  min,
  max,
  className,
  style,
  ...props
}: Omit<ComponentProps<"input">, "type" | "value" | "min" | "max"> & {
  value: number
  min: number
  max: number
}) {
  const fill = max > min ? ((value - min) / (max - min)) * 100 : 0
  return (
    <input
      type="range"
      value={value}
      min={min}
      max={max}
      style={{ "--fill": `${fill}%`, ...style } as CSSProperties}
      className={cn(
        "h-8 w-full cursor-pointer appearance-none bg-transparent focus-visible:outline-none",
        // WebKit / Blink
        "[&::-webkit-slider-runnable-track]:h-1 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-[linear-gradient(to_right,var(--color-action)_var(--fill),var(--color-paper-sunk)_var(--fill))]",
        "[&::-webkit-slider-thumb]:-mt-[10px] [&::-webkit-slider-thumb]:size-6 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-paper [&::-webkit-slider-thumb]:shadow-[0_0_0_0.5px_rgb(0_0_0/0.14),0_2px_6px_rgb(0_0_0/0.22)]",
        "focus-visible:[&::-webkit-slider-thumb]:outline-2 focus-visible:[&::-webkit-slider-thumb]:outline-offset-2 focus-visible:[&::-webkit-slider-thumb]:outline-action focus-visible:[&::-webkit-slider-thumb]:outline-solid",
        // Firefox
        "[&::-moz-range-track]:h-1 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-[linear-gradient(to_right,var(--color-action)_var(--fill),var(--color-paper-sunk)_var(--fill))]",
        "[&::-moz-range-thumb]:size-6 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-paper [&::-moz-range-thumb]:shadow-[0_0_0_0.5px_rgb(0_0_0/0.14),0_2px_6px_rgb(0_0_0/0.22)]",
        "focus-visible:[&::-moz-range-thumb]:outline-2 focus-visible:[&::-moz-range-thumb]:outline-offset-2 focus-visible:[&::-moz-range-thumb]:outline-action focus-visible:[&::-moz-range-thumb]:outline-solid",
        className
      )}
      {...props}
    />
  )
}
