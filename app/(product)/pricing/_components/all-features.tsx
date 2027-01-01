import {
  Analytics01Icon,
  BatteryFullIcon,
  AudioWave01Icon,
  BrowserIcon,
  Calendar03Icon,
  CatIcon,
  CheckListIcon,
  ClipboardIcon,
  Coffee01Icon,
  ColorPickerIcon,
  CommandIcon,
  ComputerIcon,
  CpuIcon,
  DashboardCircleIcon,
  DashboardSpeed01Icon,
  FavouriteIcon,
  FlashIcon,
  Folder01Icon,
  FolderVideoIcon,
  FullScreenIcon,
  Globe02Icon,
  HardDriveIcon,
  Image01Icon,
  KeyboardIcon,
  LaptopIcon,
  Layers01Icon,
  LicenseIcon,
  LockComputerIcon,
  MirrorRoundIcon,
  MoneyReceiveCircleIcon,
  Moon02Icon,
  MusicNote03Icon,
  MusicNoteSquare01Icon,
  Note01Icon,
  Notification03Icon,
  PencilEdit02Icon,
  QrCode01Icon,
  RectangularIcon,
  Rocket01Icon,
  ScanIcon,
  Search01Icon,
  Share08Icon,
  ShuffleIcon,
  SlidersHorizontalIcon,
  SnowIcon,
  SquareLock01Icon,
  SubtitleIcon,
  Sun03Icon,
  SunCloud01Icon,
  TextAlignCenterIcon,
  Timer01Icon,
  VolumeHighIcon,
  Vynil02Icon,
  WallpaperIcon,
  WifiOff01Icon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"

import { Container, Section } from "@/components/product/layout"
import {
  macwall,
  macwallCatalog,
  macwallImportFormatsLabel,
  macwallMinimumMacOSVersion,
  macwallPlaybackModes,
} from "@/lib/macwall-site"
import { MACS_PER_KEY, maxExtraSeats } from "@/lib/pricing/mac-seats"
import { LYRIC_STYLE_COUNT } from "@/lib/macwall-pricing-copy"
import { cn } from "@/lib/utils"

import { ShowAllOnPhones } from "./show-all.client"

/**
 * Every feature of MacWall, a card each: an icon, its name and a few words
 * (owner, 2026-12-20, from a screenshot of another Mac app's feature grid).
 * What to know before buying first, then wallpapers, music, the Notch Hub and the rest. Each one is in the
 * released app (lib/ai/macwall-ai-info.ts lists the same set); add a card when
 * a feature ships, not before. Phones show the first 16 and a button.
 */

const system = macwallPlaybackModes.systemWallpaper.minimumMacOS

type Accent = "blue" | "violet" | "orange" | "teal" | "green"

type Feature = {
  icon: IconSvgElement
  name: string
  note: string
  /** A few carry a colour, so the wall isn't one grey. */
  accent?: Accent
}

const FEATURES: readonly Feature[] = [
  // What to know before buying (owner, 2026-12-31: in here, not a block apart)
  {
    icon: LaptopIcon,
    name: "Works on Your Mac",
    note: `${macwallMinimumMacOSVersion}+, Intel too`,
    accent: "teal",
  },
  {
    icon: LockComputerIcon,
    name: "Live Lock Screen",
    note: `Moves on ${system}+`,
    accent: "blue",
  },
  {
    icon: BatteryFullIcon,
    name: "Easy on the Battery",
    note: "Pauses to save power",
    accent: "green",
  },
  {
    icon: WifiOff01Icon,
    name: "Works Offline",
    note: "Download once",
    accent: "violet",
  },
  {
    icon: LicenseIcon,
    name: "One License, Paid Once",
    note: `${MACS_PER_KEY} to ${MACS_PER_KEY + maxExtraSeats(1)} Macs, all updates`,
    accent: "orange",
  },
  {
    icon: MoneyReceiveCircleIcon,
    name: `${macwall.refundWindowDays}-Day Refund`,
    note: "No reason needed",
    accent: "green",
  },
  // Wallpapers
  {
    icon: WallpaperIcon,
    name: `Catalog of ${macwallCatalog.liveCountLabel} Live Wallpaper Entries`,
    note: "Most labeled 4K",
    accent: "blue",
  },
  { icon: Moon02Icon, name: "Live Screen Saver", note: `${system}+` },
  {
    icon: Layers01Icon,
    name: "Depth Effect",
    note: "A clock behind your subject",
  },
  {
    icon: FolderVideoIcon,
    name: "Your Own Videos",
    note: macwallImportFormatsLabel,
    accent: "orange",
  },
  { icon: Image01Icon, name: "Your Own Pictures", note: "JPG, PNG and HEIC" },
  {
    icon: ShuffleIcon,
    name: "Shuffle",
    note: "Every 5 minutes to a week",
    accent: "violet",
  },
  { icon: Sun03Icon, name: "Playlists", note: "Up to 8 changes a day" },
  {
    icon: ComputerIcon,
    name: "Every Display",
    note: "One for all, or one each",
  },
  {
    icon: SquareLock01Icon,
    name: "Lock Screen Only",
    note: "A different one there",
  },
  {
    icon: FavouriteIcon,
    name: "Favorites",
    note: "One click to keep",
    accent: "orange",
  },
  {
    icon: Search01Icon,
    name: "Search and Filters",
    note: "⌘K, 4K, ultrawide, sound",
  },
  { icon: VolumeHighIcon, name: "Wallpaper Sound", note: "On or off for each" },
  { icon: DashboardSpeed01Icon, name: "Playback Speed", note: "0.5× to 2×" },
  { icon: FullScreenIcon, name: "Screen Fit", note: "Fill, or show it all" },
  // Music
  {
    icon: Vynil02Icon,
    name: "Music Scenes",
    note: "8 for your desktop",
    accent: "violet",
  },
  {
    icon: MusicNote03Icon,
    name: "Synced Lyrics",
    note: `${LYRIC_STYLE_COUNT} styles`,
    accent: "blue",
  },
  { icon: BrowserIcon, name: "Floating Lyrics", note: "Over any app" },
  { icon: SubtitleIcon, name: "Menu Bar Lyrics", note: "The line being sung" },
  { icon: PencilEdit02Icon, name: "Lyrics Editor", note: "By line or by word" },
  {
    icon: AudioWave01Icon,
    name: "Edge Glow",
    note: "Light on the beat",
    accent: "teal",
  },
  {
    icon: MusicNoteSquare01Icon,
    name: "Lock Screen Music",
    note: "Your song and its words",
  },
  {
    icon: Analytics01Icon,
    name: "Listening Journal",
    note: "Your music recap",
  },
  // Notch Hub
  {
    icon: DashboardCircleIcon,
    name: "Notch Hub",
    note: "Music at your camera",
    accent: "blue",
  },
  { icon: Folder01Icon, name: "File Shelf", note: "Drop now, use later" },
  { icon: ClipboardIcon, name: "Clipboard", note: "Your last 20 copies" },
  {
    icon: Timer01Icon,
    name: "Timer",
    note: "And Focus rounds",
    accent: "orange",
  },
  { icon: CheckListIcon, name: "To-Do", note: "From Apple Reminders" },
  { icon: Calendar03Icon, name: "Calendar", note: "What’s next today" },
  {
    icon: SunCloud01Icon,
    name: "Weather",
    note: "At a glance",
    accent: "teal",
  },
  {
    icon: TextAlignCenterIcon,
    name: "Prompter",
    note: "Read under the camera",
  },
  { icon: CpuIcon, name: "System Stats", note: "Processor to storage" },
  { icon: ScanIcon, name: "Copy Text", note: "From anywhere on screen" },
  {
    icon: ColorPickerIcon,
    name: "Color Picker",
    note: "Any color you see",
    accent: "violet",
  },
  { icon: MirrorRoundIcon, name: "Mirror", note: "Check before a call" },
  { icon: Note01Icon, name: "Quick Note", note: "Always at hand" },
  { icon: Rocket01Icon, name: "Launcher", note: "Apps, files and folders" },
  {
    icon: Coffee01Icon,
    name: "Keep Awake",
    note: "For as long as you say",
    accent: "orange",
  },
  { icon: HardDriveIcon, name: "Drives", note: "Eject them safely" },
  {
    icon: Notification03Icon,
    name: "Notch Alerts",
    note: "Songs, headphones, charger",
  },
  {
    icon: RectangularIcon,
    name: "Floating Pill",
    note: "For screens with no notch",
  },
  // The rest
  { icon: LaptopIcon, name: "Bend", note: "For Apple silicon MacBooks" },
  {
    icon: SnowIcon,
    name: "Snowfall",
    note: "Over your desktop",
    accent: "teal",
  },
  { icon: KeyboardIcon, name: "Key Clicks", note: "Sound as you type" },
  {
    icon: CatIcon,
    name: "Typing Buddy",
    note: "Types along with you",
    accent: "violet",
  },
  {
    icon: SlidersHorizontalIcon,
    name: "Menu Bar Controls",
    note: "Switches you choose",
  },
  { icon: CommandIcon, name: "Global Shortcuts", note: "Play from any app" },
  { icon: FlashIcon, name: "Busy Mac Pause", note: "Full speed for games" },
  { icon: QrCode01Icon, name: "Share Cards", note: "A link and a QR code" },
  {
    icon: Share08Icon,
    name: "Community Sharing",
    note: "Publish your own",
    accent: "blue",
  },
  { icon: Globe02Icon, name: "Set from the Web", note: "Pick here, set there" },
]

const ACCENT: Record<Accent, string> = {
  blue: "text-accent-blue",
  violet: "text-accent-violet",
  orange: "text-accent-orange",
  teal: "text-accent-teal",
  green: "text-accent-green",
}

export function AllFeatures() {
  return (
    <Section
      tone="light"
      space="none"
      aria-labelledby="features-title"
      id="features"
      className="pb-20 md:pb-28"
    >
      <Container width="wide" className="font-system">
        <h2
          id="features-title"
          className="text-[40px] leading-[1.1] font-semibold text-balance md:text-headline"
        >
          Everything. <span className="text-ink-soft">All of it yours.</span>
        </h2>
        <ShowAllOnPhones
          count={FEATURES.length}
          className="mt-8 grid grid-cols-2 gap-2.5 sm:gap-4 md:mt-12 md:grid-cols-3 lg:grid-cols-4 lg:gap-5"
        >
          {FEATURES.map((feature) => (
            <li
              key={feature.name}
              className="rounded-tile-sm bg-paper-alt p-4.5 squircle sm:rounded-tile sm:p-7"
            >
              <HugeiconsIcon
                icon={feature.icon}
                strokeWidth={2}
                aria-hidden
                className={cn(
                  "size-8 sm:size-10 [&_path]:fill-current [&_path]:[fill-opacity:0.14]",
                  feature.accent && ACCENT[feature.accent]
                )}
              />
              <p className="mt-4 text-[14px] leading-[1.35] font-semibold tracking-[-0.016em] text-pretty sm:mt-5 sm:text-[17px] sm:leading-[1.4] sm:tracking-[-0.022em]">
                {feature.name}
                <span className="block text-ink-soft">{feature.note}</span>
              </p>
            </li>
          ))}
        </ShowAllOnPhones>
      </Container>
    </Section>
  )
}
