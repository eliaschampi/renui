# Component Catalog

> Every value currently exported from `@renui/svelte`, grouped for selection. Exact props: linked `types.ts` and `.svelte`. Local snippets/callbacks are not always in `types.ts`.

```ts
import { Button, Card } from '@renui/svelte';
import type { ButtonProps } from '@renui/svelte';
```

`ColorSchemeScript` lives on optional `/color-scheme` — see [Guide §3](./GUIDE.md#3-theming-and-color-scheme). Shared semantic scales: [`config.ts`](../src/lib/components/config.ts).

## Choose Between Similar Components

| Need                                                    | Choose                                                                  |
| ------------------------------------------------------- | ----------------------------------------------------------------------- |
| Text, numeric, or multiline input                       | `Input`, `NumberInput`, or `Textarea`                                   |
| Few visible exclusive choices                           | `SegmentedControl`; `Radio` when each choice needs label/description    |
| Several independent toggles or filters                  | `ToggleGroup`; one standalone toggle → `Button pressed`                 |
| Longer or space-constrained choice                      | `Select`; `RemoteSelect` for server-backed search                       |
| Date, month, range, or time of day                      | `DatePicker` (`type="month"`, `range`), inline `Calendar`, `TimePicker` |
| Submitted boolean vs immediate setting                  | `Checkbox` vs `Switch`                                                  |
| Persistent vs transient feedback                        | `Alert` vs `Notification` (queued through `Toaster`)                    |
| Page or section name vs a titled surface                | `Heading` vs `Card title`; `Card lit` for what the page is about        |
| A name and its value vs a person                        | `Fact` inside `Facts` vs `Person`                                       |
| Structured records vs short content rows                | `Table` vs `List` / `ListItem`                                          |
| Anchored / pointer / interruptive / explanatory overlay | `Dropdown`, `Context`, `Dialog`, or `Tooltip`                           |
| No data / failure / pending                             | `EmptyState`, `ErrorState`, `Skeleton` (known layout) or `Loading`      |
| Navigate vs act                                         | `Button href` (crawlable `<a>`) vs `Button onclick`                     |
| The frame of an app with pages vs of a tool that edits  | `AppShell` vs `Workspace` with its `WorkspacePanel`s and `Toolbar`s     |
| Page through results                                    | `Pagination` (`href` for crawlable links); `Table` embeds it            |
| Conversation                                            | `MessageList` of `Message` rows                                         |

## Identity and Foundations

| Export            | Use                                                                | Contract                                                                     |
| ----------------- | ------------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| `Icon`            | Lucide registry or compatible direct icon                          | [`Icon/types.ts`](../src/lib/components/Icon/types.ts)                       |
| `Avatar`          | Image, initials, or icon identity                                  | [`Avatar/types.ts`](../src/lib/components/Avatar/types.ts)                   |
| `AvatarGroup`     | Bounded overlapping identities                                     | [`AvatarGroup/types.ts`](../src/lib/components/AvatarGroup/types.ts)         |
| `AvatarPicker`    | Choose one avatar option                                           | [`AvatarPicker/types.ts`](../src/lib/components/AvatarPicker/types.ts)       |
| `Image`           | Responsive image with loading/error states                         | [`Image/types.ts`](../src/lib/components/Image/types.ts)                     |
| `IconTile`        | An icon on a round light of its tone                               | [`IconTile/types.ts`](../src/lib/components/IconTile/types.ts)               |
| `StatusIndicator` | A state as a bead of light, hollow when it is off; pulse, tooltip  | [`StatusIndicator/types.ts`](../src/lib/components/StatusIndicator/types.ts) |
| `Heading`         | Name of a page (`level={1}`) or a section, with detail and actions | [`Heading/types.ts`](../src/lib/components/Heading/types.ts)                 |
| `Person`          | Someone: avatar, name, detail, link                                | [`Person/types.ts`](../src/lib/components/Person/types.ts)                   |

## Actions and Forms

| Export             | Use                                                  | Contract                                                                                                                              |
| ------------------ | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`           | Action, icon action, or submit                       | [`types`](../src/lib/components/Button/types.ts), [`.svelte`](../src/lib/components/Button/Button.svelte)                             |
| `Input`            | Text and native input types                          | [`Input/types.ts`](../src/lib/components/Input/types.ts)                                                                              |
| `NumberInput`      | Constrained numeric input                            | [`NumberInput/types.ts`](../src/lib/components/NumberInput/types.ts)                                                                  |
| `Textarea`         | Multiline with hint/error/count                      | [`Textarea/types.ts`](../src/lib/components/Textarea/types.ts)                                                                        |
| `Checkbox`         | Independent boolean form choice                      | [`Checkbox/types.ts`](../src/lib/components/Checkbox/types.ts)                                                                        |
| `Radio`            | One labeled choice in a group                        | [`Radio/types.ts`](../src/lib/components/Radio/types.ts)                                                                              |
| `Switch`           | Immediate on/off preference                          | [`Switch/types.ts`](../src/lib/components/Switch/types.ts)                                                                            |
| `Slider`           | Numeric range selection                              | [`Slider/types.ts`](../src/lib/components/Slider/types.ts)                                                                            |
| `Select`           | Single choice; optional client/server search mode    | [`Select/types.ts`](../src/lib/components/Select/types.ts)                                                                            |
| `RemoteSelect`     | Debounced, cancellable endpoint search with mappers  | [`Select/types.ts`](../src/lib/components/Select/types.ts), [`RemoteSelect.svelte`](../src/lib/components/Select/RemoteSelect.svelte) |
| `SegmentedControl` | Short visible exclusive choice                       | [`SegmentedControl/types.ts`](../src/lib/components/SegmentedControl/types.ts)                                                        |
| `ToggleGroup`      | Several independent pressed toggles                  | [`ToggleGroup/types.ts`](../src/lib/components/ToggleGroup/types.ts)                                                                  |
| `FileUpload`       | Selection, validation, queue, removal                | [`FileUpload/types.ts`](../src/lib/components/FileUpload/types.ts)                                                                    |
| `DatePicker`       | Field + calendar popover; date/month or `range`      | [`DatePicker/types.ts`](../src/lib/components/DatePicker/types.ts)                                                                    |
| `Calendar`         | Inline day or month grid; single value or `range`    | [`Calendar/types.ts`](../src/lib/components/Calendar/types.ts)                                                                        |
| `TimePicker`       | Native time field with a clock of the times it takes | [`TimePicker/types.ts`](../src/lib/components/TimePicker/types.ts)                                                                    |
| `Fieldset`         | Semantic grouping for related controls               | [`Fieldset/types.ts`](../src/lib/components/Fieldset/types.ts)                                                                        |
| `TagOption`        | Compact semantic tag choice                          | [`TagOption/types.ts`](../src/lib/components/TagOption/types.ts)                                                                      |

## Surfaces and Feedback

| Export         | Use                                                     | Contract                                                                                                                               |
| -------------- | ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `Card`         | Surface: title, actions, media, link; `lit` by its tone | [`types`](../src/lib/components/Card/types.ts), [`.svelte`](../src/lib/components/Card/Card.svelte)                                    |
| `Alert`        | Persistent inline semantic message                      | [`Alert/types.ts`](../src/lib/components/Alert/types.ts)                                                                               |
| `Chip`         | Compact label, status, or removable token               | [`Chip/types.ts`](../src/lib/components/Chip/types.ts)                                                                                 |
| `Collapse`     | Expandable disclosure                                   | [`Collapse/types.ts`](../src/lib/components/Collapse/types.ts)                                                                         |
| `Divider`      | Visual or labeled separator                             | [`Divider/types.ts`](../src/lib/components/Divider/types.ts)                                                                           |
| `EmptyState`   | No-content guidance                                     | [`EmptyState/types.ts`](../src/lib/components/EmptyState/types.ts)                                                                     |
| `ErrorState`   | Recovery surface for error statuses                     | [`ErrorState/types.ts`](../src/lib/components/ErrorState/types.ts)                                                                     |
| `Loading`      | Local pending indicator                                 | [`Loading/types.ts`](../src/lib/components/Loading/types.ts)                                                                           |
| `Skeleton`     | Placeholder for content whose layout is known           | [`Skeleton/types.ts`](../src/lib/components/Skeleton/types.ts)                                                                         |
| `Notification` | Transient feedback where the consumer places it         | [`types`](../src/lib/components/Notification/types.ts), [`.svelte`](../src/lib/components/Notification/Notification.svelte)            |
| `Toaster`      | Toast stack in the top layer, fed by `createToaster()`  | [`Toaster/types.ts`](../src/lib/components/Toaster/types.ts), [`createToaster`](../src/lib/components/Toaster/createToaster.svelte.ts) |
| `Progress`     | Determinate or indeterminate progress                   | [`Progress/types.ts`](../src/lib/components/Progress/types.ts)                                                                         |
| `Tooltip`      | Supplemental description beside what it explains        | [`types`](../src/lib/components/Tooltip/types.ts), [`.svelte`](../src/lib/components/Tooltip/Tooltip.svelte)                           |

## Data and Dashboard Content

| Export                           | Use                                                        | Contract                                                                                               |
| -------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `Table`                          | Typed records, search, selection, pagination, row snippets | [`types`](../src/lib/components/Table/types.ts), [`.svelte`](../src/lib/components/Table/Table.svelte) |
| `List`, `ListHeader`, `ListItem` | Short collection; section/actions; interactive rows        | [`List/types.ts`](../src/lib/components/List/types.ts)                                                 |
| `Pagination`                     | Page navigation: buttons or crawlable links                | [`Pagination/types.ts`](../src/lib/components/Pagination/types.ts)                                     |
| `Message`, `MessageList`         | Chat rows with bubbles; live transcript scroller           | [`Message/types.ts`](../src/lib/components/Message/types.ts)                                           |
| `Facts`, `Fact`                  | Names and their values, as a `<dl>`                        | [`Facts/types.ts`](../src/lib/components/Facts/types.ts)                                               |
| `DashboardChart`                 | One or multiple typed chart series                         | [`DashboardChart/types.ts`](../src/lib/components/DashboardChart/types.ts)                             |
| `DashboardBarChart`              | Focused single-series bar chart                            | [`DashboardBarChart/types.ts`](../src/lib/components/DashboardBarChart/types.ts)                       |
| `DashboardDonutChart`            | Ring chart with responsive legend and center caption       | [`DashboardDonutChart/types.ts`](../src/lib/components/DashboardDonutChart/types.ts)                   |
| `StatCard`                       | Linked or static metric                                    | [`StatCard/types.ts`](../src/lib/components/StatCard/types.ts)                                         |

## Navigation and Layout

| Export                        | Use                                                                       | Contract                                                                                            |
| ----------------------------- | ------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `AppShell`                    | Navigation, rail, drawer, bar and `<main>` from your data                 | [`AppShell/types.ts`](../src/lib/components/AppShell/types.ts)                                      |
| `SidebarHeader`               | Who the app is open as; the button of a switcher                          | [`AppShell/types.ts`](../src/lib/components/AppShell/types.ts)                                      |
| `PageSidebar`                 | A page with a side column; a drawer on a phone                            | [`PageSidebar/types.ts`](../src/lib/components/PageSidebar/types.ts)                                |
| `Tabs`                        | Tablist for related panels                                                | [`types`](../src/lib/components/Tabs/types.ts), [`.svelte`](../src/lib/components/Tabs/Tabs.svelte) |
| `Workspace`, `WorkspacePanel` | A tool that edits: its stage, and the panels around it to resize and hide | [`Workspace/types.ts`](../src/lib/components/Workspace/types.ts)                                    |
| `Toolbar`                     | A strip of tools under one tab stop, with a name if it needs one          | [`Toolbar/types.ts`](../src/lib/components/Toolbar/types.ts)                                        |

Shell recipes: [Guide §4](./GUIDE.md#4-layouts-and-composition). CSS families: [Guide §5](./GUIDE.md#5-core-css-reference).

## Overlays and Menus

| Export                     | Use                                     | Contract                                                                                                  |
| -------------------------- | --------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `Dialog`                   | Interruptive modal with focus ownership | [`types`](../src/lib/components/Dialog/types.ts), [`.svelte`](../src/lib/components/Dialog/Dialog.svelte) |
| `Dropdown`, `DropdownItem` | Anchored action menu and entries        | [`Dropdown/types.ts`](../src/lib/components/Dropdown/types.ts)                                            |
| `Context`, `ContextItem`   | Pointer/row context menu and entries    | [`Context/types.ts`](../src/lib/components/Context/types.ts)                                              |

`Dropdown` and `Context` are menus, not generic popovers. Keep menu roles and keyboard behavior; use a neutral composition for mixed form controls.

## Drive Workspace

| Export                                                                                                     | Use                                                                  | Contract                                                                                        |
| ---------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `DriveFileCard`, `DriveFileGrid`, `DriveFileList`, `DriveFilePreview`, `DriveFileUploader`, `DriveSidebar` | Opinionated file-workspace UI; persistence/endpoints stay in the app | [`Drive/types.ts`](../src/lib/components/Drive/types.ts), [source](../src/lib/components/Drive) |

These six are root exports. Pure helpers/types: `@renui/svelte/drive` — [Guide §1 entry points](./GUIDE.md#public-entry-points).

## Shared Config, Helpers, and Types

Non-component root exports from `@renui/svelte`. Use these to compose custom UI and keep product code type-safe against the same semantic scales components use.

| Export                                                                             | Kind      | Use                                                                                                |
| ---------------------------------------------------------------------------------- | --------- | -------------------------------------------------------------------------------------------------- |
| `registerIcons(map)`, `getIcon(name)`, `hasIcon(name)`                             | functions | Opt-in string icon registry (empty by default); curated map: `renIcons` from `@renui/svelte/icons` |
| `setRenLocale(options)`, `renEn`, `renEs`                                          | i18n      | Built-in copy and `Intl` locale/currency/time zone through context (English default)               |
| `formatNumber`, `formatDate`, `getInitials`                                        | functions | Cached, pure formatters and initials helper used by components                                     |
| `createToaster(options)`                                                           | factory   | Explicit toast queue for `Toaster`                                                                 |
| `RenColor`, `RenChoiceOption`                                                      | type      | `'primary' \| 'secondary' \| 'success' \| 'warning' \| 'danger' \| 'info'`                         |
| `RenSize`, `RenCompactSize`, `RenControlSize`, `RenDisplaySize`, `RenExtendedSize` | types     | Semantic size unions consumed by component `size` props                                            |
| `ChartColor`, `ChartSeriesPoint`, `ChartValueFormat`                               | types     | Chart data contracts shared with `DashboardChart`                                                  |
| `FieldError`                                                                       | type      | `error` prop of `Input`, `Textarea`, `Select`, `NumberInput`: `true` or a message                  |

Contracts: [`config.ts`](../src/lib/components/config.ts), [`icons.ts`](../src/lib/utils/icons.ts), [`i18n`](../src/lib/i18n/index.ts), [`format.ts`](../src/lib/utils/format.ts), [`charts.ts`](../src/lib/types/charts.ts).

Icons cost only what a page renders: pass deep-imported Lucide components (`@lucide/svelte/icons/search`). String names resolve through a registry that is empty until `registerIcons()` runs — register `renIcons` only in layouts that render icon names from data, never on SEO-sensitive pages.

## Behavioral Checks

- Read `.svelte` when snippets/callbacks matter; several are local, not in exported `*Props`.
- `Button.variant` sets the visual treatment and `Button.type` the native semantics. `href` renders an `<a>` with the same styles (disabled/loading links drop `href` and expose `aria-disabled`); `pressed` adds `aria-pressed` for a standalone toggle. `summary` renders the `<summary>` of a native `<details>` — a disclosure toggle that works without JavaScript (storefront menus, filter panels) and reads as pressed while open. `filled` consumes `solid + foreground`; `gradient` is `filled` with a light across it, and its word never reads worse than on the solid. The label span shrinks (`min-inline-size: 0`) so ellipsis content inside a button fits narrow layouts.
- A `Card` with `href` or `onclick` is pressed anywhere: its title is the link, stretched over the surface, and its `actions` stay outside of it.
- `AppShell` takes `items` (links, or groups of links) and lets the document scroll. `--ren-sticky-top` is where its bar ends, for what sticks below. `SidebarHeader` becomes a button with `onclick`, or as the trigger of a `Dropdown`.
- `PageSidebar` draws the button that opens its side on a phone. With an `id`, a `Button popovertarget` with the class `ren-page-sidebar__open` takes its place wherever you put it.
- `Workspace` takes the whole window. Its `header` and `status` share out up to three children: start, middle and end. What is not a `WorkspacePanel` among its children is the stage, and a `Toolbar` floats at the foot of it. `bleed` runs the stage under everything.
- `WorkspacePanel` stands at a `side`, one for each. Bind `open` for a button of yours and `size` (in pixels) to save it. On a small screen the panels start closed, one shows at a time and what was open comes back with the room for it.
- `Toolbar` takes `Button`, `SegmentedControl`, `ToggleGroup`, `Dropdown` and `Select`, with a `Divider` between groups. Give it a `title` or an `aria-label`. Passing over a choice with the arrows does not make it.
- `Dialog persistent` keeps a draft: only its buttons close it. `busy` lets nothing close it until the work is done.
- A custom `Dropdown` trigger has to put its props on a native `<button>`: `popovertarget` opens the menu.
- Form peers share one field shell (`Field/field.css`, layer `ren.components`): `Input`, `NumberInput`, `Select`, `DatePicker` and `Textarea` render `.ren-field`: one well with the name inside, the same heights, invalid state, autofill and focus. A field with a name is 12px taller than a control of its size. `error` (`true` or a message) and `hint` work the same on all five.
- Dates (`YYYY-MM-DD`), months (`YYYY-MM`), and times (`HH:MM`) are zone-free strings, matching native inputs so SSR and every browser render the same civil date or month (`formatDate` also handles `YYYY-MM` zone-free). `Calendar`/`DatePicker` default to `type="date"` and accept `type="month"` for a compact 4×3 month grid with year navigation; both support `min`, `max`, `isDateDisabled`, and `range` (`start`/`end` written together once both ends are picked; `name` submits `start/end`). Month and year menus are native selects, so long year lists use the platform picker.
- `TimePicker` is a native time field and binds a zone-free string, such as `09:07`. Its clock offers only the times that `min`, `max` and `step` take: its button, Space, F4 or Alt + Down open it, the arrows choose and walk its columns, and Enter goes back to the field. Under a finger the button opens the picker of the platform. The browser checks `min`, `max`, `required` and `step` on form submission. Use `Select` for a predefined list of times.
- `DriveFilePreview` frames a PDF when the stored `mime_type` is `application/pdf` (the `.pdf` name counts only without one) and the browser has a PDF viewer; otherwise, or when an image, video or audio file fails to load, it says so and keeps Download (shown when `ondownload` is passed). PDFs also get "Open in new tab", the recovery when framing is blocked. The serve endpoint must answer with that `Content-Type`, `Content-Disposition: inline`, and no `X-Frame-Options: DENY` or `frame-ancestors 'none'`. Its `file` prop only needs a `DriveFilePreviewItem` (`code`, `name`, `type`, `size`, `mime_type`, `updated_at`); `DriveFileItem` still satisfies it, and the component is generic over the item type so `ondownload` receives it unchanged.
- `Fact` is the read-only twin of a field: a label and a value on a ground of their own, with an optional icon. Pass `onclick` to make the whole tile open details. Give repeated actions distinct `aria-label` values containing their visible labels. Keep interactive controls outside clickable facts.
- Horizontal `Tabs` take the width they are given and share it evenly; `SegmentedControl` and `ToggleGroup` do with `fullWidth`, or when a layout stretches them. Where the labels need more, the track scrolls and fades at the edge where more of them wait; `Tabs` and `SegmentedControl` keep what is chosen in the middle. With no panel snippets or children the component renders only the tab list.
- `Tabs`, `SegmentedControl` and `ToggleGroup` share the `.ren-switcher` recipe (a groove + a lit key with tone ink, `styles/switcher.css`, imported by those components), not the field well. SegmentedControl is one exclusive choice (radio semantics); ToggleGroup is any number of pressed options (`aria-pressed`, roving tabindex, `value` is an array).
- `Tab.content` enables managed panels: every panel stays mounted while inactive panels are hidden, preserving local state and successful form controls.
- Radios bound to the same `group` must also share a non-empty `name`. `busy` temporarily disables interaction. `option` gives each one a row with a ground of its own; a `ren-radio-option-list` around them spaces the rows.
- `List` renders `<ul>`/`<li>`. A `ListItem` with `href` or `onclick` is interactive through a stretched target, so `trailing` actions stay siblings, never nested controls. Up, Down, Home and End walk the rows that lead somewhere, beside Tab. `selected` marks selection; `current` in the `items` of `AppShell` marks navigation.
- `Divider` renders `<hr>` when plain and a labeled `role="separator"` otherwise.
- `Person` renders no heading; `size="sm"` in a table. At the top of a `Dropdown` it says whose menu it is.
- In a cell of `Table`, `<small>` after the text is its detail, on a line of its own; so it is in a `DropdownItem`. What a cell says wraps before the table scrolls, and the `Button`s of the last cell stay in view when it does.
- `Image` is never hidden while loading, so server-rendered pixels paint before hydration, and its frame waits as a still pane; set `width`/`height` or `ratio` to avoid layout shift and `fetchpriority="high"` on the LCP image. `fit` chooses `cover` or `contain`.
- `Skeleton` is decorative (`aria-hidden`); put `aria-busy="true"` on the region being loaded. `Table` loading renders skeleton rows under its header.
- `Pagination` with `href` renders crawlable `<a rel="prev|next">` links (modified clicks open new tabs normally); without it, buttons call `onpagechange`.
- `Message` clamps its bubble to the content column (`max-inline-size: 100%`) and breaks long content, so long unbreakable children such as file names inside a button cannot widen the list.
- `MessageList` needs a height (or a flex/grid track). It stays pinned to the newest message while the reader is at the end, offers a localized “jump to latest” button otherwise, calls `onloadmore` near the top and keeps the reader's place when history is prepended. Pass `busy` while a reply streams.
- `createToaster()` is an explicit queue: create it in client code (or per request), call `show()` from event handlers, and render one `<Toaster toaster={…}>` in the layout.
- `Alert.color` and `Notification.color` take semantic colors; `onclose()` fires after the exit transition. `closeLabel` overrides the localized dismiss name.
- `Checkbox`, `Radio` and `Switch` take the same form props: `id`, `name`, `value`, `required`, `disabled`, `aria-label`.
- Supply `Table.rowKey` when records lack stable `id` or `key`. `Table` suppresses row click/double-click/context actions when the pointer originates from a nested interactive control.
- All `Dashboard*` charts consume the shared `.ren-chart-*` primitives from `styles/charts.css`, which they import themselves.
- Icon-only controls need an accessible name; decorative nested icons do not.
- `Tooltip` anchors to its child when it wraps a single element, and to its wrapper otherwise.
- Preserve focus, dismissal, and roles when composing overlays.
