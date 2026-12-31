"use client"

import Image from "next/image"
import {
  useEffect,
  useId,
  useRef,
  type MouseEvent,
  type ReactNode,
} from "react"

import { Action } from "@/components/product/action"
import { CloseIcon } from "@/components/product/icons"
import { DownloadAction } from "@/components/product/tracked-action"
import { INSTALL_GUIDE_EVENT } from "@/lib/install-guide-event"
import {
  macwall,
  macwallAppIconSmallPath,
  macwallAppIconRadiusClass,
  macwallTrial,
} from "@/lib/macwall-site"
import { cn } from "@/lib/utils"

/** The macOS arrow pointer, drawn so each scene shows where to click. */
function Pointer({ className }: Readonly<{ className?: string }>) {
  return (
    <svg
      viewBox="0 0 16 22"
      aria-hidden
      className={cn(
        "absolute h-[22px] w-4 drop-shadow-[0_1px_2px_rgb(0_0_0/0.5)] motion-reduce:animate-none",
        className
      )}
    >
      <path
        d="M1 1v17.5l4.2-4.1 2.9 6.6 2.6-1.1-2.9-6.5H14L1 1Z"
        fill="#000"
        stroke="#fff"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function AppIcon({
  size,
  className,
}: Readonly<{ size: number; className?: string }>) {
  return (
    // A plain <img>: the 192 px copy is already small enough to send as is.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={macwallAppIconSmallPath}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      className={cn(
        macwallAppIconRadiusClass,
        "shadow-[0_8px_24px_rgb(0_0_0/0.45)]",
        className
      )}
      style={{ width: size, height: size }}
    />
  )
}

/**
 * Apple's own app icons for the Dock, taken from the macOS app bundles.
 * macOS icons carry ~10% transparent padding, so they are scaled up to
 * match the MacWall icon, which has none.
 */
const DOCK_APPS = {
  finder: "/install/finder.png",
  safari: "/install/safari.png",
  photos: "/install/photos.png",
} as const

function DockApp({ app }: Readonly<{ app: keyof typeof DOCK_APPS }>) {
  return (
    <Image
      src={DOCK_APPS[app]}
      alt=""
      width={64}
      height={64}
      loading="lazy"
      className="size-8 shrink-0 scale-[1.24]"
    />
  )
}

/** A small slice of a Mac desktop: every scene plays out on one. */
function Scene({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div
      aria-hidden
      className="relative isolate flex h-44 items-center justify-center overflow-hidden rounded-[24px] bg-night-alt squircle md:h-48"
    >
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(60%_70%_at_50%_45%,rgb(255_255_255/0.08),transparent_70%)]" />
      {children}
    </div>
  )
}

function Step({
  number,
  title,
  scene,
  children,
}: Readonly<{
  number: number
  title: string
  scene: ReactNode
  children: ReactNode
}>) {
  return (
    <li>
      {scene}
      <h3 className="mt-5 text-[19px] leading-[1.21] font-semibold tracking-[0.012em] text-ink-strong">
        <span className="text-ink-faint">{number}.</span> {title}
      </h3>
      <p className="mt-1.5 text-[15px] leading-[1.4] tracking-[-0.016em] text-balance text-ink-soft">
        {children}
      </p>
    </li>
  )
}

/**
 * Opens when a Mac visitor starts the download (`announceDownloadStarted`
 * in lib/install-guide-event fires INSTALL_GUIDE_EVENT) and shows, as three
 * small scenes, what they will actually see: the DMG in Downloads, the drag
 * onto Applications, the app in the Dock (owner, 2026-12-31: three, not four). Most
 * downloaders never get to a running app; this walks them there.
 *
 * A native <dialog> opened with showModal(): the page goes inert, Esc and a
 * click on the dimmed area close it, and focus returns where it was.
 * `InstallGuideMount` loads it on demand.
 */
export function InstallGuide({
  openOnMount = false,
}: {
  /** The download that loaded this guide has already happened: open at once. */
  openOnMount?: boolean
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    const el = dialog.current
    if (!el) return
    const show = () => {
      document.documentElement.style.overflow = "hidden"
      if (el.open) return
      el.showModal()
      // The title, not Close: a ring on Close was the first thing people saw.
      title.current?.focus()
    }
    const onClose = () => {
      document.documentElement.style.removeProperty("overflow")
    }
    window.addEventListener(INSTALL_GUIDE_EVENT, show)
    el.addEventListener("close", onClose)
    if (openOnMount) show()
    return () => {
      window.removeEventListener(INSTALL_GUIDE_EVENT, show)
      el.removeEventListener("close", onClose)
      if (el.open) document.documentElement.style.removeProperty("overflow")
    }
  }, [openOnMount])

  const close = () => dialog.current?.close()
  // A click on the dimmed area closes the guide; clicks inside the panel
  // land on its children instead.
  const onBackdropClick = (event: MouseEvent<HTMLElement>) => {
    if (event.target === event.currentTarget) close()
  }

  return (
    <dialog
      ref={dialog}
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onClick={onBackdropClick}
      className="m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-transparent p-0 backdrop:bg-black/45 backdrop:backdrop-blur-xl motion-safe:backdrop:transition-opacity motion-safe:backdrop:duration-300 starting:open:backdrop:opacity-0"
    >
      <div
        className="flex min-h-full items-center justify-center p-4 sm:p-8"
        onClick={onBackdropClick}
      >
        <div className="relative w-full max-w-[860px] rounded-[32px] bg-paper px-6 pt-14 pb-8 font-system text-ink-strong transition-[opacity,translate] duration-500 ease-apple squircle motion-reduce:transition-none sm:rounded-tile sm:px-10 sm:pt-14 sm:pb-9 starting:translate-y-6 starting:opacity-0">
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="absolute top-4 right-4 flex size-8 items-center justify-center rounded-full bg-paper-sunk text-ink-soft transition-colors duration-200 ease-apple hover:bg-line hover:text-ink-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action motion-reduce:transition-none sm:top-5 sm:right-5"
          >
            <CloseIcon className="size-3.5" />
          </button>

          <header className="text-center">
            <h2
              ref={title}
              id={titleId}
              tabIndex={-1}
              className="text-title text-balance outline-none sm:text-headline-sm"
            >
              Your Mac is about to come alive.
            </h2>
            <p
              id={descriptionId}
              className="mt-3 text-[17px] leading-[1.47] tracking-[-0.022em] text-balance text-ink-soft"
            >
              {macwall.name} is downloading. Didn&rsquo;t start?{" "}
              <DownloadAction
                variant="link"
                size="text"
                location="install_guide"
                className="text-[17px] tracking-[-0.022em]"
              >
                Download again
              </DownloadAction>
            </p>
          </header>

          <ol className="mt-9 grid grid-cols-1 gap-8 text-center md:grid-cols-3 md:gap-5">
            <Step
              number={1}
              title="Open"
              scene={
                <Scene>
                  <div className="relative flex flex-col items-center">
                    <div className="animate-install-open-icon motion-reduce:animate-none">
                      <AppIcon size={56} />
                    </div>
                    <Pointer className="top-9 left-11 z-10 origin-top-left animate-install-open-pointer" />
                    <span className="mt-3 animate-install-open-label rounded-[5px] bg-[#0a64d8] px-2 py-0.5 text-[13px] font-medium text-white motion-reduce:animate-none">
                      {macwall.name}.dmg
                    </span>
                  </div>
                </Scene>
              }
            >
              Double-click {macwall.name}.dmg in your Downloads.
            </Step>
            <Step
              number={2}
              title="Install"
              scene={
                <Scene>
                  <div className="relative flex items-center gap-10">
                    <div className="relative">
                      <div className="animate-install-drag-origin motion-reduce:animate-none">
                        <AppIcon size={64} />
                      </div>
                      <div className="absolute inset-0 animate-install-drag-ghost opacity-0 motion-reduce:animate-none">
                        <AppIcon size={64} />
                      </div>
                      <Pointer className="top-11 left-12 z-10 animate-install-drag-pointer" />
                    </div>
                    <div className="animate-install-drag-folder motion-reduce:animate-none">
                      <Image
                        src="/install/applications.png"
                        alt=""
                        width={160}
                        height={160}
                        loading="lazy"
                        className="size-[72px] drop-shadow-[0_8px_20px_rgb(0_0_0/0.4)]"
                      />
                    </div>
                  </div>
                </Scene>
              }
            >
              Drag {macwall.name} onto the Applications folder.
            </Step>
            <Step
              number={3}
              title="Launch"
              scene={
                <Scene>
                  {/* None may shrink: four apps fit the narrowest card. */}
                  <div className="relative flex items-end gap-1.5 rounded-2xl bg-white/[0.08] px-2 py-1.5 ring-1 ring-white/10 backdrop-blur">
                    <DockApp app="finder" />
                    <DockApp app="safari" />
                    <div className="relative flex shrink-0 flex-col items-center">
                      <div className="animate-install-dock-bounce motion-reduce:animate-none">
                        <AppIcon size={32} className="shadow-none" />
                      </div>
                      <span className="absolute -bottom-1 size-1 animate-install-dock-dot rounded-full bg-white/80 motion-reduce:animate-none" />
                      <Pointer className="top-4 left-5 z-10 origin-top-left animate-install-dock-click" />
                    </div>
                    <DockApp app="photos" />
                  </div>
                </Scene>
              }
            >
              Open {macwall.name} and click{" "}
              <span className="font-semibold whitespace-nowrap text-ink-strong">
                Try Free
              </span>
              . {macwallTrial.days}&nbsp;days, no&nbsp;card.
            </Step>
          </ol>

          <p className="mt-9 text-center text-[14px] leading-[1.43] tracking-[-0.016em] text-ink-soft">
            Need a hand?{" "}
            <Action
              href={macwall.discordInvite}
              target="_blank"
              rel="noopener noreferrer"
              variant="link"
              size="text"
              chevron
              className="text-[14px] tracking-[-0.016em]"
            >
              Join our Discord
            </Action>
          </p>
        </div>
      </div>
    </dialog>
  )
}
