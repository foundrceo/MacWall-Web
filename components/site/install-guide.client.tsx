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
      className="relative isolate flex h-36 items-center justify-center overflow-hidden rounded-tile-sm bg-night-alt squircle sm:h-44"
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
    <li className="flex flex-col">
      {scene}
      <p className="mt-5 text-fine font-semibold tracking-normal text-ink-faint uppercase">
        Step {number}
      </p>
      <h3 className="mt-1.5 text-eyebrow text-ink-strong">{title}</h3>
      <p className="mt-2 text-[15px] leading-[1.45] tracking-[-0.016em] text-pretty text-ink-soft">
        {children}
      </p>
    </li>
  )
}

/**
 * The app's first-run paywall ("Pay Once. Yours Forever.") with the small
 * Try Free pill it shows at the top right after a few seconds.
 */
function PaywallScene() {
  return (
    <div className="relative w-[78%] max-w-[200px] rounded-xl bg-night-tile px-3 pt-3 pb-4 shadow-[0_10px_30px_rgb(0_0_0/0.45)] ring-1 ring-night-line">
      <div className="flex items-center justify-between">
        <span className="flex gap-1">
          <span className="size-1.5 rounded-full bg-[#ff5f57]" />
          <span className="size-1.5 rounded-full bg-[#febc2e]" />
          <span className="size-1.5 rounded-full bg-[#28c840]" />
        </span>
        <span className="relative rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-black ring-2 ring-[#0a84ff] ring-offset-1 ring-offset-night-tile motion-safe:animate-pulse">
          Try Free
        </span>
      </div>
      <p className="mt-3 text-[15px] leading-tight font-semibold tracking-[-0.01em] text-night-ink">
        Pay Once.
        <br />
        Yours Forever.
      </p>
      <span className="mt-2 block h-1.5 w-3/4 rounded-full bg-white/10" />
      <span className="mt-1.5 block h-1.5 w-1/2 rounded-full bg-white/10" />
      <Pointer className="top-6 right-2 z-10" />
    </div>
  )
}

/**
 * Opens when a Mac visitor starts the download (`announceDownloadStarted`
 * in lib/install-guide-event fires INSTALL_GUIDE_EVENT) and shows, as four
 * small scenes, what they will actually see: the DMG in Downloads, the drag
 * onto Applications, the app in the Dock, the free-trial button. Most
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
  const closeButton = useRef<HTMLButtonElement>(null)
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    const el = dialog.current
    if (!el) return
    const show = () => {
      document.documentElement.style.overflow = "hidden"
      if (el.open) return
      el.showModal()
      closeButton.current?.focus()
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
        <div className="relative w-full max-w-[880px] rounded-tile bg-paper px-6 pt-12 pb-8 font-system text-ink-strong transition-[opacity,translate] duration-500 ease-apple squircle motion-reduce:transition-none sm:px-10 sm:pt-14 sm:pb-10 starting:translate-y-6 starting:opacity-0">
          <button
            ref={closeButton}
            type="button"
            onClick={close}
            aria-label="Close"
            className="absolute top-4 right-4 flex size-8 items-center justify-center rounded-full bg-paper-sunk text-ink-soft transition-colors duration-200 ease-apple hover:bg-line hover:text-ink-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action motion-reduce:transition-none sm:top-5 sm:right-5"
          >
            <CloseIcon className="size-3.5" />
          </button>

          <header className="max-w-[36rem]">
            <h2
              id={titleId}
              className="text-title text-balance sm:text-headline-sm"
            >
              Your Mac is about to come alive.
            </h2>
            <p
              id={descriptionId}
              className="mt-3 text-lede text-pretty text-ink-soft"
            >
              {macwall.name} is downloading now. If it didn&rsquo;t start,{" "}
              <DownloadAction
                variant="link"
                size="text"
                location="install_guide"
                className="text-lede"
              >
                download it again
              </DownloadAction>
              .
            </p>
          </header>

          <ol className="mt-10 grid grid-cols-1 gap-10 sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-4">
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
              Open {macwall.name}.dmg from your Downloads.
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
              Drag {macwall.name} into your Applications folder.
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
              Open {macwall.name} from Applications and take the short tour.
            </Step>
            <Step
              number={4}
              title="Start free"
              scene={
                <Scene>
                  <PaywallScene />
                </Scene>
              }
            >
              On the &ldquo;Pay Once&rdquo; screen, tap{" "}
              <span className="font-semibold text-ink-strong">Try Free</span> at
              the top right (it shows after a few seconds), then Start Free
              Trial. {macwallTrial.hours} hours of the full catalog, once per
              Mac, no card needed. Starting it needs an internet connection.
            </Step>
          </ol>

          <p className="mt-10 border-t border-line pt-6 text-[14px] leading-[1.43] tracking-[-0.016em] text-ink-soft">
            Stuck, or want to see what others made?{" "}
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
