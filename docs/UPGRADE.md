# Upgrade

Changes for applications upgrading RenUI, including the package rename from Lumi UI 1.x.

## 2.3.0 → 2.3.1

Patch release. No component props, tokens or entry points are removed or renamed; no code changes are required. Install the exact release with `pnpm add --save-exact @renui/svelte@2.3.1`, then run the app's type check and build.

- `Message` clamps its bubble to the content column (`max-inline-size: 100%`), so a long unbreakable child such as a file name inside a button wraps or ellipsises instead of widening the list.
- `Button` lets its label span shrink (`min-inline-size: 0`), so an ellipsis inside a button stays inside the control on narrow screens.
- `DriveFilePreview` accepts a minimal `DriveFilePreviewItem` (`code`, `name`, `type`, `size`, `mime_type`, `updated_at`) instead of requiring the full `DriveFileItem`; `DriveFileItem` still satisfies it. The component is generic over the item type, so `ondownload` keeps the caller's file type. `DriveFilePreviewItem` is exported from `@renui/svelte` and `@renui/svelte/drive`.

## 2.2 → 2.3.0

### TimePicker

`TimePicker` now renders a native time input. It accepts exact times and uses the same field, keyboard focus, hint and error treatment as `Input`. Keep your existing `bind:value`, label and form name. The slot list and its props were removed in 2.3.0. A dependency range of `^2` or `^2.2.0` can resolve this release on the next dependency update, so migrate affected fields before updating.

```svelte
<TimePicker
	label="Start time"
	name="start"
	bind:value={start}
	min="08:00"
	max="17:00"
/>
```

Replace `interval` (minutes) with native `step` (seconds) if the form should validate increments. With `min="08:00"`, `step={900}` validates quarter hours starting at 08:00. The browser also handles overnight bounds, such as `min="22:00" max="02:00"`. Use `Select` with explicit options when the permitted times form a fixed list. Remove list-specific `searchable`, `noDataText`, `onopen`, `onclose` and `hour12` props. Use `label` or `aria-label` in place of a custom `placeholder`, and set the field width through its `class`. The native editor follows the browser and operating system's clock conventions.

### Update a consumer

1. In the directory that contains the app's `package.json`, run `pnpm list @renui/svelte svelte --depth 0`. RenUI 2.3.0 requires Svelte `^5.56.4`. For an app on 2.1, apply the [2.2 migration](#21--220) for `DateRangeFilter` and custom `RenMessages` before continuing.
2. Find direct uses, wrappers and re-exports with `rg -n 'TimePicker|TimePickerProps' src`. Update any slot-list props as described above. `Input type="time"` already uses the native editor.
3. Once 2.3.0 is on npm, use the install and verification commands below. For another app, `pnpm add --save-exact @renui/svelte@2.3.0` installs this exact release. Run that app's type check and production build.
4. Confirm the installed version with `pnpm list @renui/svelte --depth 0`. Test any affected form with a time such as `09:07`, then commit the app's manifest, lockfile and any migrated call sites together.

Coedula, Faztore and Factsur Web lock RenUI at 2.2.0, so all three can go straight to 2.3.0. Their manifests specify pnpm 10.33.2 and Node 22.12 or later. Coedula and Factsur lock Svelte at 5.56.10 and Faztore at 5.56.4. Run the commands from the listed directory with the app's usual development environment.

| App and directory        | Current RenUI range | Update and verify                                                                    |
| ------------------------ | ------------------- | ------------------------------------------------------------------------------------ |
| Coedula, repository root | `^2.2.0`            | `pnpm add '@renui/svelte@^2.3.0'` · `pnpm run check && pnpm run build`               |
| Faztore, repository root | `2.2.0`             | `pnpm add --save-exact @renui/svelte@2.3.0` · `pnpm run typecheck && pnpm run build` |
| Factsur, `web/`          | `^2.2.0`            | `pnpm add '@renui/svelte@^2.3.0'` · `pnpm run check && pnpm run build`               |

- **Coedula.** Attendance and schedule forms already use `Input type="time"`. Check the Drive move dialog and its destination picker in both themes. The theme defines its own medium through extra-large shadows using RenUI's shared rim.
- **Faztore.** The sale composer already uses `Input type="time"`. Check its selectors and the catalog menu in both themes. Faztore supplies its own brand seeds, and the catalog menu consumes the shared overlay shadow.
- **Factsur Web.** There are no `TimePicker` fields to migrate. Check the company switcher and the dropdown inside the sale-result dialog in both themes. Factsur uses the updated default brand seeds over its own warm neutrals.

### Other changes

- Keep both `Card` and `DashboardSection` imports. `DashboardSection` now puts its heading and actions in Card's `.ren-card__header`. Update a custom selector only if it looked for the heading inside `.ren-card__content`. Its heading stays at `h3`, so Factsur's `Card` with `Title level={2}` can keep its existing heading hierarchy.
- `DashboardDonutChart` places its legend beside the ring when space allows. The legend includes small shares, and keyboard exploration highlights the matching entry. The center caption and value are available to assistive technology.
- Drive cards and lists show localized tag names. Cards with a click handler respond to Enter. When a double-click handler is supplied, Enter opens the file. The browser context menu is available on cards without a custom menu.
- `Collapse` uses the field corner radius and a short contact shadow. A disabled toggle leaves the open panel content at full contrast. Sender names and times wrap in `Message`, and a circular `Skeleton` keeps its diameter beside taller rows.
- The default azure and orchid brand colors have been adjusted. Field placeholder text uses the muted text color in both themes. The shared elevation scale gives cards a compact shadow and floating overlays a wider one.

## 2.1 → 2.2.0

Month picking and cross-component bug fixes, plus one **removal** shipped in this minor release by decision: `DateRangeFilter`. An app on a `^2` range receives it on its next update, so migrate the app first.

### Breaking changes

- **Removed `DateRangeFilter`** (and its `DateRangeFilterProps` type) in favor of `<DatePicker range bind:start bind:end>`. Where an explicit Apply button was used, place a `<Button>` next to `<DatePicker range>` (or trigger on `onchange`).
- **Removed unused locale keys** `apply`, `dateFrom`, and `dateTo` from `RenMessages`, `renEn`, and `renEs` (they were only consumed by `DateRangeFilter`).
- **Added locale keys** `monthPlaceholder`, `monthRangePlaceholder`, `calendarPreviousYear`, and `calendarNextYear` to `RenMessages`, `renEn`, and `renEs`. Apps providing a full custom `RenMessages` dictionary must add them and drop the three removed keys.

### New & improved

- **`DatePicker` & `Calendar` `type="month"`**: renders a compact 4×3 month grid with year switcher/stepper and `YYYY-MM` values (single or `range`), supporting `min`, `max`, `isDateDisabled`, keyboard navigation, and Spanish/English formatting. `formatDate('YYYY-MM', options)` now formats month strings zone-free.
- **`DriveFilePreview`**: renders the Download action only when `ondownload` is passed (previously rendered a no-op button).
- **CSP & a11y props**: `ColorSchemeScript` accepts `nonce`; `Navbar` accepts `aria-label`; `Tab` accepts `ariaLabel`; `NotificationColor` widens to `RenColor`; `TagOption.onclick` receives the `MouseEvent`.
- **Exports**: `@renui/svelte` now also exports `CalendarType`, `DropdownTriggerProps`, `RemoteSelectProps`, `RemoteSelectSearchParams`, and `RemoteSelectSearchParamValue`; `@renui/svelte/styles/switcher-group.css` is now listed in `package.json` `exports`.
- **Reliability fixes**: `ColorSchemeController` syncs across browser tabs via `storage` events; `RemoteSelect` keeps existing `?` query params on `endpoint` and cancels in-flight requests on close; `Select` filters when the typed text equals the selected label, leaves `Home`/`End` to the caret in searchable mode, and no longer throws when its options shrink; `Tooltip` opens no empty bubble; `DropdownItem submit` submits the enclosing form although the menu is portaled out of it, and a disabled link item drops `href`; `Table` disables select-all on empty tables and ignores `null`/object values in client search; `DatePicker` no longer submits a malformed value through its required form proxy and keeps `Tab` inside the open dialog; `Calendar` ignores malformed `min`/`max`; `Drive` URL/MIME/dotfile/DEL-char/size helpers hardened.

## 2.0 → 2.1.0

A minor release: no prop, token or entry point is removed or renamed.

- New: `DatePicker` (one date or a `range`), inline `Calendar`, and `TimePicker` (a `Select` of times). Values are `YYYY-MM-DD` / `HH:MM` strings, so native date and time inputs migrate without conversion. `DateRangeFilter` is unchanged.
- `Loading` draws a soft track with an arc that grows, shrinks and turns, instead of a ring around a pulsing dot. Props are unchanged; check screenshots that capture it.
- `Select` opens with its selected option centered in the list.
- `formatDate` returns `''` for an impossible date-only string such as `2026-02-31`; it used to roll over into the next month.
- `DriveFilePreview` frames a PDF only when its stored `mime_type` is `application/pdf` (the `.pdf` name counts only without one) and the browser has a PDF viewer, so phones get a message and Download instead of a blank frame. An image, video or audio file that fails to load shows the same message. PDFs get an "Open in new tab" action, use the `xl` dialog, and load once instead of on every move of the dialog while it opens. A copied preview component can be dropped.
- `Dialog` titles wrap long unbroken words, such as file names, instead of overflowing.
- New locale keys `datePlaceholder`, `dateRangePlaceholder`, `timePlaceholder`, `calendarPrevious`, `calendarNext`, `calendarMonth`, `calendarYear` ship in `renEs`, and `drivePreviewFailed`, `driveOpenInNewTab` in `renDriveEs`. An app with its own complete `RenMessages` or `RenDriveMessages` dictionary must add them.

## 1.x → 2.0.0

RenUI 2.0 is Lumi UI under a new name and a **breaking CSS release**. Component props and entry points are unchanged; names change, and applications that consume removed tokens must migrate. Lumen replaces decorative glass and gradient panels with opaque surfaces, shared tone roles, and a brand-tinted canvas. Its palette derives from CSS relative colors, which raises the [browser baseline](../README.md#browser-support) to Baseline 2024.

Includes the 1.2.1 fixes for narrow table pagination and scroll chaining. The current library targets left-to-right interfaces; RTL is not a supported contract.

### Rename

| Lumi UI 1.x                                                        | RenUI 2.0                                                        |
| ------------------------------------------------------------------ | ---------------------------------------------------------------- |
| `@lumi-ui/svelte` and its subpaths (`/styles`, `/icons`, …)        | `@renui/svelte`, same subpaths                                   |
| `--lumi-*` tokens, `.lumi-*` classes, `lumi.*` cascade layers      | `--ren-*`, `.ren-*`, `ren.*`                                     |
| `Lumi*`, `lumi*`, `LUMI_*` names (`LumiColor`, `useLumiLocale`, …) | `Ren*`, `ren*`, `REN_*` (`RenColor`, `useRenLocale`, `renEn`, …) |
| Default color-scheme storage key `lumi-color-scheme`               | `ren-color-scheme`: default-key preferences reset once           |

### Codemod

Run it from a RenUI checkout. The 1.x codemod rewrites the version to 2.2.0 and preserves the existing range operator. A range such as `^2.2.0` allows 2.3.0. Check the [2.3.0 migration](#22--230) if the app uses `TimePicker`.

```bash
node scripts/migrate-2.0.mjs <app-dir>           # dry run: every change and problem
node scripts/migrate-2.0.mjs <app-dir> --write   # rewrite files and move renamed paths
pnpm install                                     # package.json now asks for @renui/svelte
```

The codemod works on the app's git files, tracked or untracked (lockfiles excluded), and is idempotent:

- stops before any write when a `package.json` pins `@lumi-ui/svelte` older than 1.x: upgrade to 1.2.1 first with the codemods at tag `v1.2.1`;
- renames the package, imports, tokens, classes, layers, TypeScript names, file names and prose, without touching words such as `Illuminate`, `luminous`, `Lumen` or `Lumière`;
- moves renamed files and folders (`git mv` when tracked) and never overwrites: an existing destination is an `error:`;
- rewrites reads of removed tokens that have a one-to-one replacement (table below);
- checks every `--ren-*` token the app reads against RenUI: `error:` marks undefined tokens and `lumi` leftovers, `manual:` marks app overrides of tokens RenUI no longer defines, `info:` lists `ren-*` classes RenUI does not define (app-owned or removed).

It exits 1 until no `error:` or `manual:` line remains. Then run the app's `svelte-check`, build and tests.

### Token migration

The following tokens are removed; replace their uses and remove obsolete overrides. These replacements express the new visual role, not a pixel-identical rendering of 1.2. Names use the 2.0 prefix, as the codemod reports them.

| Removed token(s)                                                                              | Replacement / action                                                                                                       | Codemod   |
| --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | --------- |
| `--ren-control-radius`                                                                        | `--ren-radius-control`                                                                                                     | rewritten |
| `--ren-color-border-glass`                                                                    | `--ren-color-border`                                                                                                       | rewritten |
| `--ren-gradient-app`                                                                          | `--ren-color-background`                                                                                                   | rewritten |
| `--ren-gradient-card`, `--ren-gradient-card-hover`                                            | `--ren-color-surface-card`, `--ren-color-surface-card-hover`                                                               | rewritten |
| `--ren-floating-surface-bg`, `--ren-floating-surface-border`, `--ren-floating-surface-shadow` | `--ren-color-surface-raised`, `--ren-color-border`, `--ren-shadow-md`; custom floating overrides belong on `.ren-floating` | rewritten |
| `--ren-color-surface-glass`, `--ren-color-surface-glass-strong`                               | `--ren-color-surface` or `--ren-color-surface-raised`                                                                      | reported  |
| `--ren-color-primary-50`                                                                      | `--ren-color-primary-bg` for soft semantic containers                                                                      | reported  |
| `--ren-color-gray-400`                                                                        | `--ren-color-text-muted` for secondary content                                                                             | reported  |
| `--ren-gradient-subtle`, `--ren-gradient-glass-sidebar`, `--ren-gradient-sidebar-header`      | Choose the owning `--ren-color-surface-*` role                                                                             | reported  |
| `--ren-state-bg-strength`                                                                     | Semantic `--ren-color-{role}-bg`, or `.ren-tone` with `--ren-tone-soft` / `--ren-tone-strong`                              | reported  |
| `--ren-border-width-accent`                                                                   | Choose a token from the standard thin/base/thick border scale                                                              | reported  |
| `--ren-gradient-card-sheen`, `--ren-card-sheen-opacity`, `--ren-sidebar-header-veil`          | Remove decorative layers                                                                                                   | reported  |
| `--ren-app-background-accent`, `--ren-app-pattern-size`, `--ren-app-pattern-line-color`       | Remove canvas decoration; custom patterns belong to the consumer                                                           | reported  |
| `--ren-blur-sm`, `--ren-surface-saturation`                                                   | Remove default blur/saturation overrides; cards retain the optional `--ren-surface-blur-filter` hook                       | reported  |

Component-internal tokens were removed as well (for example `--ren-shadow`, `--ren-blur-md`, the `--ren-gradient-glass-*` panels, the progress track and stripe tokens, and the unused `--ren-metric-rank-value-color` hook). The codemod reports any the app still reads; choose the role that owns the surface.

### Shared tone roles

Use semantic `color` props as before. For consumer CSS, `.ren-tone` anchors the primary tone, and `.ren-tone--secondary`, `--success`, `--warning`, `--danger` or `--info` selects another role. Apply the base class to every element that changes accent; otherwise derived custom properties inherit the ancestor's resolved tone.

- `--ren-tone-soft`, `--ren-tone-strong`, `--ren-tone-ink`: containers and their text; theme planes are controlled by `--ren-tone-{soft,strong,ink}-lc`.
- `--ren-tone-beam`: directional value fill derived from the solid and the shared `--ren-sun` / `--ren-dusk` seeds.
- `--ren-color-hover`: neutral hover wash; reserve semantic color for meaning and selection.

Theme seeds remain the customization entry point. Tone planes preserve hue while normalizing lightness/chroma; validate custom seeds and plane overrides in both themes.

### Light and dark surface changes

Light borders now mix ink at 7% (standard) and 12% (strong), and `--ren-control-shadow` is `none`. Dark keeps 10% / 16% borders and its inset control shadow. Focus tokens and keyboard outlines are unchanged by this adjustment; do not remove the focus indicator when removing decorative shadows.

### Visual checks for consumers

Review light/dark forms, navigation, status messages, tables and overlays. Switchers now use a recessed track with a raised active pill. Alerts use a soft status surface; notifications use a raised neutral surface with a solid status icon. The `.ren-bg--glass` utility remains available but renders an opaque surface. Progress and Slider share the directional beam; reduced motion and semantic values remain in place.

Check keyboard focus, disabled/loading states and responsive layouts after replacing tokens. Compare production bundles using the same toolchain and fixture; a smaller bundle is not proof of faster rendering.

Migration notes for Lumi UI releases before 1.2.1 remain in the git history at tag `v1.2.1`.
