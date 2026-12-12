# Admin console UI

The admin (`/admin`) is a light, quiet, Apple-style internal tool: a white
sidebar beside a `paper-alt` (#f5f5f7) canvas, white squircle cards with
hairlines, the Mac system font, 13px UI text, action blue for the one primary
action and colour only where it carries status. It uses the site's product
tokens (`styles/product-theme.css`); there is no admin stylesheet.

## Structure

```
app/admin/layout.tsx                 font, base size, heading reset, providers
app/admin/(protected)/layout.tsx     auth check + <AdminFrame>
app/admin/(protected)/<route>/page.tsx   thin: renders the feature's view
components/admin/frame.tsx           sidebar (rail when collapsed, drawer on phones), main scroll area
components/admin/page.tsx            <AdminPage>: title, description, actions
components/admin/ui.tsx              building blocks (below)
components/admin/<feature>/          one folder per screen
components/ui/*                      shared primitives (button, input, select, dialog, sheet, table…)
```

A route's `page.tsx` only renders `<XView />`. Views are client components
that fetch from `/api/admin/*` (`credentials: "same-origin"`). `lib/admin/*`
and `app/api/admin/*` are the data layer; UI work does not change them.
There is no command palette and no ⌘K shortcut.

## Tokens (Tailwind utilities only, never hex)

| Role | Class |
| --- | --- |
| Canvas (scrolling pages) | `bg-paper-alt` (set by the frame) |
| Card / panel / fill-page background | `bg-paper` |
| Inset well, table footer, hover row | `bg-paper-alt` (`/60`-`/70` on white) |
| Neutral fill (chips, ghost hover, segmented track) | `bg-ink-strong/[0.06]` (hover `/10`) |
| Hairline (cards, dividers, table rows) | `border-line-soft`, `divide-line-soft` |
| Control border (inputs, outline buttons) | `border-line` |
| Text | `text-ink-strong` (primary), `text-ink-soft` (secondary, 4.5:1), `text-ink-faint` (labels, icons, placeholders only) |
| Primary action / focus / selection | `bg-action`, `text-action`, `outline-action`, `ring-action/20` |
| Link | `text-link` |
| Status | `text-tone-{blue,green,amber,red,violet}`, tints `bg-tone-*/10` |
| Chart strokes/fills | `var(--color-series-1)` … `var(--color-series-5)`; gridlines `var(--color-line-soft)`, ticks `var(--color-ink-faint)` |
| Radii | cards `rounded-card squircle` (14px), controls `rounded-control` (10px), chips/buttons `rounded-full`, thumbnails `rounded-[8px]` |
| Motion | `animate-overlay-in/out`, `animate-pop-in/out`, `animate-sheet-in/out`, `animate-shimmer`; always add `motion-reduce:animate-none` |

Tone meaning is fixed: green = good/live/paid, amber = waiting/needs
attention, red = failed/destructive, blue = informational/in progress,
violet = trial/special, neutral = everything else.

Do not use the old shadcn/dark names: `bg-background`, `bg-card`,
`bg-popover`, `bg-muted`, `bg-accent`, `bg-input`, `bg-fill`, `bg-raised`,
`text-foreground`, `text-muted-foreground`, `text-soft`, `text-faint`,
`text-green` (etc.), `border-border`, `border-line-strong`, `ring-ring`,
`var(--ad-*)`, `var(--chart-*)`, `animate-in`/`fade-in-0`, `dark:`.

## Type

System font (inherited), sentence case, no uppercase tracking labels.

| Use | Recipe |
| --- | --- |
| Page title | `text-[28px] leading-[1.14] font-semibold tracking-[-0.025em] text-ink-strong` (via `AdminPage`) |
| Fill-page / dialog / sheet title | `text-[17px] font-semibold tracking-[-0.022em]` |
| Section heading | `text-[17px] font-semibold tracking-[-0.022em]` (via `SectionHeading`) |
| Card title | `text-[14px] font-semibold tracking-[-0.01em]` (via `PanelHeader`) |
| Body / controls / table cells | `text-[13px]` |
| Secondary / hints / table headers | `text-[12px] text-ink-soft` (headers `font-medium`) |
| Smallest (badges, group labels) | `text-[11px] font-semibold` |
| Big numbers | `text-[28px] font-semibold tracking-[-0.025em] tabular-nums` |

Headings always set their own weight (`font-semibold`): the site's base
layer sets headings to 400.

## Building blocks (`@/components/admin/ui`)

| Need | Use |
| --- | --- |
| Card | `Panel`, `PanelHeader`, `PanelBody` |
| Title above a group of cards | `SectionHeading` |
| KPIs | `StatGroup` + `Stat` (value, `delta`, `hint`, `spark`) |
| Status | `Badge` (`tone`, `dot`), `StatusDot`, `Meter`; raw classes `toneText` / `toneTint` / `toneSolid` |
| 2-5 way switch (range, filter, view) | `Segmented` |
| Search box | `SearchInput` |
| Icon-only button | `IconButton` (label = tooltip + accessible name) |
| Copy to clipboard | `CopyButton` |
| Form field | `Field` wrapping `Input` / `Textarea` / `Select` |
| Key/value facts | `DataList` (`rows` for side panels, `grid` for wide ones) |
| People | `Avatar` |
| Loading | `Skeleton` (shaped like the content), `Spinner`, `LoadingState` |
| Nothing to show | `EmptyState` |
| Inline error / warning / info | `Notice` |
| Key hint | `Kbd` |

Buttons, inputs, selects, dialogs, sheets, dropdowns, tables, switches,
tooltips and charts come from `@/components/ui/*` and are already themed;
don't restyle them per call beyond layout (width, margins). Toasts: `toast`
from `sonner`. Icons: `lucide-react`, `size-4` (14px `size-3.5` in dense
spots), icons in grey `text-ink-faint` unless they carry status.

## Recipes

- Page: `<AdminPage title description actions>`; stack sections `space-y-6`
  (`space-y-10` between `SectionHeading` groups). `width="wide"` for big
  tables and grids; `fill` for inboxes/split views/editors (white, panes split
  by `border-line-soft`, each pane scrolls itself with `overflow-y-auto`).
- Filter bar (above a table/grid, outside the card):
  `flex flex-wrap items-center gap-2` → `SearchInput` (`sm:w-72`), `Segmented`
  or `SelectTrigger size="sm"`, then `ml-auto` result count
  `text-[12px] text-ink-soft tabular-nums` and `Button size="sm"` actions.
- Table: `<Panel className="overflow-hidden">` + `Table`. Numbers
  `text-right tabular-nums`; primary column `font-medium text-ink-strong`,
  others `text-ink-soft`; one line per row with `truncate max-w-[…]`; row
  actions `Button variant="ghost" size="icon-sm"` or a `DropdownMenu`;
  clickable rows `cursor-pointer`, selected row `data-[state=selected]`.
- Card list rows: `divide-y divide-line-soft` inside `Panel`, rows
  `flex items-center gap-3 px-4 py-3`, hover `hover:bg-paper-alt/70`.
- Detail pane / side panel: `Sheet side="right"` with `SheetHeader`
  (`SheetTitle`, `SheetDescription`), body `flex-1 overflow-y-auto px-5 pb-5
  space-y-6`, facts in `DataList`, actions in a bottom bar
  `border-t border-line-soft p-4 flex gap-2 justify-end`.
- Empty: `<EmptyState icon title description action />` inside the card.
- Error: `<Notice tone="error" title action={<Button size="sm"
  variant="outline">Retry</Button>}>` above stale content.
- Media thumbnails: `rounded-[8px] bg-paper-sunk object-cover`.

## Rules

1. One primary (`default`, blue) button per view; everything else
   `outline`, `secondary` or `ghost`. Destructive actions use
   `variant="destructive"` and confirm in a `Dialog` when irreversible.
2. No cards inside cards. Split a card with hairlines, not nested boxes.
3. No gradients, glows, dark panels or emoji. Shadows only on things that
   float (menus, dialogs, sheets, toasts).
4. Every async view has: a skeleton matching the final layout, content,
   `EmptyState`, and a `Notice` with retry. Keep stale content while
   refreshing.
5. Motion is short (150-280ms) with `motion-reduce:` fallbacks; nothing
   loops except a live `StatusDot`.
6. Accessibility: real `button`/`a`/`label`, visible focus
   (`focus-visible:outline-2 focus-visible:outline-action`), `aria-label` on
   icon-only controls, status never by colour alone, `text-ink-faint` never
   for sentences.
7. Responsive from 320px: panes stack below `lg`, tables scroll sideways
   inside their card, filter bars and actions wrap. No horizontal page scroll.
