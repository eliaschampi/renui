# Reviews

## 5.0.1 review — 2027-01-01

Patch release: what five apps showed in the first day of 5.0. [What changes](./UPGRADE.md#500--501).

- **Three apps and the public site, screen by screen.** Coedula, Aeduca, FactSur and renweb were moved to 5.0 and walked with data, by day and by night, at 1280 and 390 px, with a program that opens menus and dialogs and measures what is cut: more than 4,000 views. Faztore was the first and runs it in production.
- **Three defects of RenUI, all older than 5.0.** A menu that hid its last action, a row whose actions did not fit a phone, and a name of CSS that browsers changed. The first two have a check that fails without the fix.
- **From 2.3 to 5.0 in one step.** FactSur did it with the codemod and by hand: `AppShell`, `Card` and `PageSidebar` took the place of its own, and the app has 270 lines fewer.
- **A check that raced.** The one of the fade of a `Dialog` looked at it a frame too early, and failed in Safari now and then.

**Verification.** Lint, type check, 539 unit tests, 537 of the pages on Bun, 24 weight budgets, and the browser checks in Chromium, Firefox and WebKit. With everything in it the package grows 26 bytes. Not tried: Safari itself and a real phone.

## 5.0.0 review — 2026-12-31

A major release with two halves. The CSS leaves Svelte, which changes who decides how a component looks and leaves the look alone. And a page can be drawn on Bun without a framework, by the same components. [Migration guide](./UPGRADE.md#4x--500) · [Weight](../README.md#lightweight-contract) · [Speed](./BENCHMARK.md#500).

- **Plain CSS.** Svelte scoped the CSS of each component with a hash. So nothing else could wear it, an app had to outweigh it, and two components that changed each other obeyed the one that the bundler loaded last. Each component has now a stylesheet beside it, written with classes of its own, and `styles/all.css` holds them all in one file.
- **One order.** Six cascade layers, the same line in every sheet. The CSS of the app always wins, a utility wins over a component, and no two sheets tie, so it does not matter which one loads first.
- **Pages on Bun.** [`@renui/svelte/bun`](./BUN.md) turns a component into a function that returns HTML. A page has one stylesheet and no script, and what moves is an island that Svelte takes up again. A page that could not keep what it promises does not build, and the message says where and what to write.
- **Bun for all but the types.** Bun 1.5 installs, formats, lints, runs the tests and publishes, and pnpm, Prettier and oxlint are gone. Node stays for `check` and `package`: both ask TypeScript 7 for the types of a `.svelte` file, through a part of it that Bun cannot run.
- **TypeScript 7.** The compiler is a native program now. The package is the same, file by file, with its code in `dist/src` and its types in `dist/types`; TypeScript 5.9, 6 and 7 read them.
- **Three engines.** The checks ran in Chromium alone. Now Firefox and WebKit run on every push all of those that do not need the tools of Chromium, and they found two defects: a `WorkspacePanel` that grew with its content in Safari, and a `Dialog` that started on its close button in Safari and Firefox.
- **Defects of 4.0 that are gone.** The [migration guide](./UPGRADE.md#what-looks-different) lists them.

**Gates.** Each of the six failures that an audit slipped into the first draft of this release, with every check green, turns one red now:

| What was broken                                  | What notices                                            |
| ------------------------------------------------ | ------------------------------------------------------- |
| `Button.css` styles a button inside a card       | `tests/css.test.ts`: a sheet leads with its own classes |
| `field.css` styles any `input` it is given       | The same: it never reaches into what it is given        |
| `Card.css` and `StatCard.css` tie on one element | The same: no ties between two stylesheets               |
| `--ren-space-md` grows a quarter                 | The look of 120 of 232 pictures                         |
| `Button` is `sm` by default                      | The look of 34 of 232                                   |
| `Chip.css` is empty                              | The look of the 4 of `Chip`                             |

**Verification.** Lint, type check, the unit tests, those of the compiler and 24 weight budgets pass, and so do the browser checks in the three engines of Playwright 1.66.1. Among them, 58 pages hold every component: Chromium compares their pictures, by day and by night, at 1280 and 390 px, with the fingerprints kept in the repository; and what a page of Bun shows is compared in the three engines with what Svelte shows. The HTML of both is the same in those pages and in 393 small cases. The public store of Faztore, 177 addresses with invented data, answers with the same status and the same elements as in SvelteKit.

The look moved in two steps. First the CSS left Svelte: the same 58 pages were drawn with the components and the styles of 4.0.0, with its muted text one point firmer, and 57 of them gave the very same pictures; the other is `Calendar`, which marks the day of the test. Then the look was refined on purpose, with lower controls, a quieter key at night and a line under the `border` button, and that changed 124 of the 232 pictures, in 33 of the 58 pages. The other 25 pages still look as in 4.0.0. That is each component at rest. The first draft compared states and overlays too, with a program that is not in the repository, so that part cannot be repeated.

In Safari a toast fades in again when a dialog opens or closes: it has no way to move an element without starting it over. What nobody has tried yet: Safari itself, a real phone, and a server under real visits.

## 4.0.0 review — 2026-12-23

A major release that breaks one thing: the look. People who use the apps said that 3.x read as Material Design, white cards on gray, and asked for glass. No prop, event or export goes away. [Migration guide](./UPGRADE.md#3x--400) · [Weight](../README.md#lightweight-contract) · [Speed](./BENCHMARK.md).

- **Glass that costs nothing.** A blur is paid again in every frame that moves. The light behind the panes is soft already, so a pane is a translucent color. A shop of 160 cards scrolls without losing a frame, also without a graphics card, where a real blur lost 70 of 123.
- **Every place tells what it is for.** In 3.x a fact to read and a field to write in were the same well. Now a pane holds, a tile is read, a key is pressed and a well takes a value.
- **One bead.** `Radio`, `Slider`, `StatusIndicator`, `TagOption` and the points of a chart share one mark. `Loading` and the spinner of a button are one drawing too.
- **One row.** `ListItem` and the navigation of `AppShell` had a recipe each. They share `styles/row.css` and its arrow keys. A list of 400 rows lays out the ones in sight: 60 frames of its scroll came late, and now one does.
- **Charts hold still.** All the bars are one shape. With 5,000 of them the drawing went from 5,125 nodes to 117, and a move of the pointer from 144 ms to 4.
- **The frame of an editor.** `Workspace`, `WorkspacePanel` and `Toolbar`. The grid shares out the room, and the edge of a panel follows the hand through one style, with 0.2 ms of script for each move.
- **The platform before JavaScript.** The fades of what scrolls, the cover of the column of actions and the room of the panels are CSS. The script that is left does what the browsers of the [floor](../README.md#browser-support) do not do alone: the search of `Select`, the arrows of `NumberInput` in Firefox, the room that the keyboard of a phone leaves, the long press of Drive on iOS, the place of the reader in `MessageList`, a press on the backdrop of a dialog, the delay of `Tooltip` and the labels of a chart.
- **Defects of 3.x that are gone.** A long form in a dialog gave the focus to what scrolls instead of its first field. In forced colors nothing told a pressed button, a chosen day or a chosen option from the rest. Paper got the navigation. A month did not fit a card on the narrowest phone. Every picture still to load kept the main thread painting.

**Verification.** Lint, type check, 175 unit tests, 75 checks in Chromium and 23 weight budgets pass, and the new checks fail without their feature. Text is measured against the pixels behind it, in both themes and with several brands. A copy of Aeduca passes its type check (814 files) and its build with this version and no change of its own. Safari and Firefox are still to be checked, and so is the look of each app on a real screen.

## 3.1.0 review — 2026-12-23

Minor release: `Button variant="gradient"` returns. 3.0 had replaced it with `filled`, and the actions that an app had singled out no longer stood out.

- It is `filled` in everything but its ground: ink, shadow, hover, press and disabled are the same rules.
- The light is on the top corner, as in a `lit` card. The other corner goes away from the ink, so the contrast is never less than that of the solid. In 2.3 a fixed violet and a fixed yellow were mixed in, whatever the brand.
- The codemod for 2.3 leaves the variant as it is.

**Verification.** Lint, type check, 169 unit tests, 48 checks in Chromium and 21 weight budgets pass. The new check measures both ends of the gradient in the six tones, by day and by night, with three brands. Safari and Firefox are still to be checked.

## 3.0.1 review — 2026-12-23

Patch release: no prop, token or entry point changes. Moving Aeduca to 3.0 showed where a ground had gone with its border.

- `List`, `Fieldset` and an unchosen `TagOption` are wells again. On a card they had the ground of the card, against the second principle of the [guide](./GUIDE.md#6-design-language).
- `PageSidebar` has no scroll bar of its own. It still follows the page, and one taller than the window goes up until its end is in view.
- `List maxHeight` scrolls its rows at their own height. A row whose text wrapped was squeezed onto the next one.
- A neutral `Message` that is `filled` takes `--ren-key-bg` from what holds it. It overwrote the token first, so at night it blended into a well.
- The column of actions of a `Table` takes the ground of the well or the dialog that holds it, not always that of a card.

**Verification.** Lint, type check, 169 unit tests, 47 checks in Chromium and 21 weight budgets pass. The four new checks in Chromium fail on the 3.0.0 sources. Aeduca was built with this version and read by day, by night and at 390 px. Safari and Firefox are still to be checked.

## 3.0.0 review — 2026-12-23

A breaking release. The gap was neither components nor weight: the design language had matured elsewhere and never came back, so each app finished the library by hand. In the four apps on 2.3 a reading of their pages counted 31 page summaries, 17 section headers, about 85 pairs of a name and its detail drawn with classes of their own, and about 279 overrides of a margin. [Migration guide](./UPGRADE.md#23--300) · [Weight](../README.md#lightweight-contract) · [Speed](./BENCHMARK.md).

- **Light instead of lines.** By day nothing has an outline: paper, wells and what is lit are told apart by their own brightness, in both themes and on every ground. Night, a reader who asks for more contrast and forced colors bring the edge back.
- **What 2.3.1 did well stays.** A first draft had left the page heading, the bar and the navigation on the bare canvas, let the actions of a table scroll away and taken the ground of a fact. Side by side with 2.3.1 that read worse, so all of it is back, without its borders.
- **One grammar.** `Heading`, `Person`, `Card` and `ListItem` share one type scale; a field and a fact are the same shape, one to write in and one to read; `Tabs`, `SegmentedControl` and `ToggleGroup` are one switcher.
- **The platform before JavaScript.** Popovers, dialogs and anchor positioning replace the portal and the placement code. `AppShell` owns the frame, and the document scrolls.
- **Any brand.** Accents, solids and the ink on them are computed from the seeds. The default identity and the two of the [guide](./GUIDE.md#3-theming-and-color-scheme) are tested for contrast and for readers who confuse red and green.

**Verification.** Lint, type check, 167 unit tests, 43 checks in Chromium and 21 weight budgets pass. The codemod ran on clean copies of the four apps and changed 67 files in Faztore, 47 in Coedula, 75 in FactSur Web and 77 in Aeduca; the type check then leaves 8, 12, 4 and 13 errors, each with its recipe in the guide. The copy of FactSur Web was finished by hand: its checks, its tests and its build pass, and its pages were read beside 2.3.1 at 1280 and 390 px, by day and by night. Safari, Firefox and the other three apps in use are still to be checked.

## 2.3.1 review — 2026-12-18

Patch release: no prop, token or entry point is removed. `DriveFilePreview` now accepts a minimal `DriveFilePreviewItem` and stays generic over it, so `DriveFileItem` callers are unchanged and other apps can preview their own file records.

- `Message` clamps its bubble to `max-inline-size: 100%` of the content column. In Chromium at 320, 375 and 1440 px, a 120-character attachment name inside the bubble stayed within the 80% bubble (232 px at 320 px; 826 px without the rule), ellipsised, and left no horizontal scroll.
- `Button` gives `.ren-button__text` `min-inline-size: 0`. Without it the same attachment button widened the message-list scroll area to 575 px at 320 px while its own box stayed 209 px. The unproven `Button` min/max width, bubble `min-inline-size` and `MessageList` content `min-inline-size` rules were removed after measuring no layout change.
- Verification: `pnpm run lint`, `pnpm run check`, `pnpm run test` (118 tests in jsdom), `pnpm run package`, `pnpm run size` (20/20 within budget) and `git diff --check`; Chromium layout checks at 320, 375 and 1440 px.

## 2.3.0 review — 2026-12-04

`TimePicker` now uses the native time editor through `Input`. The slot list and its public props were removed in this minor release. Apps on a `^2` range can receive the change on the next dependency update. The field accepts exact minutes, supports native form validation and reset, and weighs 4,629 B gzip, down from 9,314 B. [Migration guide](./UPGRADE.md#22--230) · [All 20 size measurements](../README.md#lightweight-contract)

- The donut draws normalized SVG circles without measuring its container. Its legend shows tiny shares, follows keyboard focus and moves below the ring when space is limited. A browser regression check covered clearing the data while the ring had focus.
- Drive cards and rows display tag names in the active language. Long sender names wrap inside message lists. A circular skeleton rendered at 35 × 35 px next to a taller stack of text, where 2.2.0 stretched it to 35 × 77 px.
- DashboardSection delegates its heading, body and footer to Card. Existing section imports retain their heading level and actions.
- Collapse uses the field radius and a compact two-layer shadow in both states. In the default theme, placeholder contrast against its field rose from 3.09:1 to 5.80:1 in light mode and measured 8.58:1 in dark mode.
- The library passed 116 tests. Chromium exercised the components at viewport widths from 320 to 1,280 px. Isolated copies of Coedula, Faztore and Factsur passed type checks and production builds against the packaged candidate.
- The legacy 1.x codemod rewrites the version to 2.2.0 and preserves the range operator. For example, `^2.2.0` allows 2.3.0. Its dry run flags a sentence in Faztore's architecture guide that names an absent token. The external renweb showcase still documents the 2.2 time slots and needs its example and prop reference updated when adopting 2.3.0.

## 2.2.0 review — 2026-12-01

A refactor pass added `type="month"` to `Calendar` and `DatePicker`, removed `DateRangeFilter` and fixed defects across components. An audit then reverted every change that neither fixed a reproduced defect nor served a consumer need, so each byte the release adds has a named cause in the [Lightweight Contract](../README.md#lightweight-contract).

| Area            | Change                                                                                                                                                                                                                                                                                                                                                                                                                      | Evidence                                                                                                                                                        |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Month selection | `Calendar` and `DatePicker` `type="month"`: 4×3 grid, year navigation, `YYYY-MM` values, `range`, `min`/`max`, `isDateDisabled`; zone-free `YYYY-MM` parsing in `utils/date.ts` and `formatDate`                                                                                                                                                                                                                            | Consumer apps use `<input type="month">` six times; Firefox and desktop Safari render it as plain text                                                          |
| Removal         | `DateRangeFilter` and its keys `apply`, `dateFrom`, `dateTo`                                                                                                                                                                                                                                                                                                                                                                | Superseded by `<DatePicker range>`; shipped in a minor by decision, so apps on `^2` migrate before updating                                                     |
| Correctness     | Fixes in `Calendar`, `DatePicker`, `Select`, `RemoteSelect`, `Tooltip`, `DropdownItem`, `Context`, `Table`, `Button`, `Chip`, `ListItem`, `Dialog`, `Tabs`, `NumberInput`, `Progress`, `Pagination`, `FileUpload`, `StatusSurface`, `DriveFileCard`, `DriveFilePreview`, `DashboardChart`, `DashboardDonutChart`, `Input`, `portal`, `modal`, `roving`, `chartLayout`, `file`, `drive`, `format`, `i18n` and `color-scheme` | Shared test helpers in `tests/helpers.ts`; wall-clock `Date` pinned in `tests/date.svelte.test.ts` (two tests failed after November 2026); suite 88 → 104 tests |
| CSS             | Removed dead `--ren-radius-pill` and the unused `ren-sidebar-header--custom-cover` class, merged a duplicate `.ren-filter-summary__title-row`, `.ren-border--light` uses the light border token, `charts.css` moved to `@layer ren.components`, `floating.css` uses `--ren-color-surface-overlay` / `--ren-shadow-lg`, `Toaster` respects safe-area insets                                                                  | Global CSS 7,431 B (2.1.0: 7,430), Lean CSS 4,778 B (unchanged)                                                                                                 |

**Weight audit.** Reverted for lack of a reproduced defect or a consumer need: `Image` load detection after hydration (only a strict CSP blocks Svelte's replay of early `load` events, and no consumer sets one; the pass's version also failed images without a natural width), the `Tooltip` focus wrapper for disabled triggers (it left a second tab stop once the trigger was enabled), its description cleanup and touch handling, `Table` `clearable` search and row `aria-selected`, hiding the empty `Tabs` panel, the `TimePicker` `interval` guard, `Calendar` `Escape` cancel and external-reset effect, reversed-range normalization, `today()` and `toTime` guards, formatter-cache eviction, the `Dropdown` open-state effect, and restyles of `Slider`, `UserInfo`, `Card`, switchers, field buttons and ambient cards. A new test covers the `DropdownItem submit` fix; it fails on 2.1.0, where a portaled submit item never reached its form. Caps rise only for `Calendar`, `DatePicker`, `TimePicker` and all exports; `Tooltip` returns to its 2.1.0 cap.

**Verification.** `pnpm run lint`, `pnpm run check` (0 errors, 0 warnings), `pnpm run test` (104/104 in jsdom), `pnpm run package`, `pnpm run size` (20/20 within budget on Node 22.23.3 / zlib 1.3.1) and `git diff --check`. Rendered in headless Chromium, light and dark, against 2.1.0: month and date-range `Calendar`, open `DatePicker type="month"`, open `Dropdown`, `Dialog`, switchers, `Slider`, chips, loading buttons and fields show no regression.

## 2.1 review — 2026-11-19

The hygiene audit found no dead code, commented-out code, raw colors or TODOs to remove. No refactor reached the bar of near-certain need, so none was made beyond what the new components required.

| Area    | Change                                                                                                                                                     | Evidence                                                                                                                                                                         |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| New     | `Calendar`, `DatePicker` (`range` in the same field), `TimePicker`. Date math lives in `utils/date.ts` on zone-free `YYYY-MM-DD` strings that sort as text | Reverses the 1.0 decision below on request. Weight was the gate: `TimePicker` reuses `Select` (+631 B over it), `DatePicker` reuses the field shell, `createFloating` and portal |
| Loading | SVG track + breathing arc replaces the ring and pulsing dot                                                                                                | 1,372 → 1,353 B; reduced motion leaves a still arc instead of freezing on a dot                                                                                                  |
| Select  | Opens centered on its selection once placed; scrolls only the listbox                                                                                      | A 48-slot time list opened on 12:00 AM with 9:30 AM selected. +65 B                                                                                                              |
| Reuse   | `formatDate` uses `parseDate`; `focusable` is exported from `utils/modal.ts` for the date dialog's Tab cycle                                               | One `YYYY-MM-DD` pattern instead of two; impossible days (`2026-02-31`) now format as `''` instead of rolling into March                                                         |
| Drive   | `DriveFilePreview` frames a PDF by stored MIME and only with a browser PDF viewer, falls back on media load errors, and offers PDFs in a new tab           | Aeduca had copied the component after PDFs stayed blank in the dialog. The frame was connected three times while the dialog opened; it now navigates once. 10,544 → 10,882 B     |

**Verification.** In Chromium, light and dark, English and Spanish (`es-PE`): single and range picking by pointer and keyboard (arrows, Enter, Escape back to the field), range hover preview, `min`/`max` and disabled weekends, time list centered on its value, and `Loading` mid-animation. 33 new tests (88 total) cover date math, `formatDate`, Calendar selection, bounds, keys and range focus, DatePicker formatting, form value and clearing, TimePicker slots, and the Drive preview's single frame load, MIME rule and fallbacks. All exports grows 5,584 B for the three components and the preview fallbacks. Sizes are in the [Lightweight Contract](../README.md#lightweight-contract).

**Pre-release review — 2026-11-26.** Completing a range sent the Calendar's roving day and month back to the range start: writing the bound `start` re-derived them, so keyboard focus sat on a day outside the tab order and a range ending next month showed the previous one. A move now records the selection it was made under; the user's own pick keeps the view, and a selection changed from outside still resets it (+56 B on `Calendar`). Sizes were re-measured with Node 22.23.3 (zlib 1.3.1), the build that reproduces the 2.0.0 figures byte for byte; the first 2.1.0 figures came from another build and left all exports 61 B over its cap here, so new caps sit about 10 B (components) and 0.1% (all exports) above this measurement.

Not done on purpose: typed date entry (it needs locale-aware parsing; `Input type="date"` covers it), a year or decade grid view (the native year menu already jumps), and folding `DateRangeFilter` into `DatePicker`, which would change its two labelled fields and its apply action.

## 2.0 review — 2026-11-13

Lumen unifies tone roles and removes default panel gradients and backdrop blur. The change is a major version because it removes legacy CSS tokens; see [Upgrade 1.x → 2.0.0](./UPGRADE.md#1x--200).

| Area          | Result                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Color         | Shared soft/strong/ink planes derive from semantic hue; Progress, Slider and gradient Buttons share the beam recipe.                                                                                                                                                                                                                                                                                                                               |
| Surfaces      | Brand-tinted canvas, opaque panels and floating surfaces, neutral hover, consistent elevation.                                                                                                                                                                                                                                                                                                                                                     |
| Components    | Existing semantic props and entry points remain; tone classes replace repeated inline accent mappings.                                                                                                                                                                                                                                                                                                                                             |
| Compatibility | 25 legacy theme tokens removed. Consumer CSS must migrate; component API continuity does not imply CSS compatibility.                                                                                                                                                                                                                                                                                                                              |
| Verification  | 52 tests pass. [Size comparison](../README.md#lightweight-contract): every measured surface is equal or smaller than the 1.2.0 baseline; global CSS 7,691 → 7,430 B, lean CSS 4,984 → 4,778 B, all exports 74,124 → 72,749 B. [Browser benchmark](./BENCHMARK.md): mount median unchanged in light and 0.2 ms lower in dark; light update median 0.1 ms lower. Dark mount/update p95 rise by 0.1/0.4 ms. No universal runtime speedup established. |

## 1.2 review — 2026-11-04

A refactor for uniform behavior and load, with no breaking change.

| Area      | Change                                                                                                                                                                                                  | Evidence                                                                                                                                                            |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Load      | `@floating-ui/dom` replaced by a pure `place()` (`utils/position.ts`) under the same `createFloating`; while open it compares the anchor's geometry each frame, so nothing that moves it goes unnoticed | About 6 KB gzip of every overlay was the engine: `Tooltip` 9,748 → 4,121 B, `Dropdown` 11,091 → 5,560 B, `Select` 14,256 → 8,751 B. Three packages left the install |
| Load      | Switcher and skeleton recipes moved to `styles/switcher.css` and `styles/skeleton.css`; dead `::-webkit-scrollbar` rules dropped; one-owner keyframes moved to their owner                              | Global CSS 8,486 → 7,691 B, lean CSS 5,901 → 4,984 B. Tabs, SegmentedControl and ToggleGroup also share `--full`, `--sm`, `--disabled` and `__label` now            |
| Focus     | One selector resolves the focus recipes on the focused element, replacing two lists of 35 component classes                                                                                             | The lists had drifted: toasts missed them, so a danger toast showed a primary ring. Checked in Chromium with primary, success and danger across ten control kinds   |
| Focus     | Standalone indicators raised to 80% accent                                                                                                                                                              | At 35% they reached 1.6–1.9:1, under the ≥ 3:1 that [authoring](./COMPONENT_AUTHORING.md#5-css-authoring) requires. At 80% the worst role and theme reaches 3.32:1  |
| Disabled  | One recipe, `opacity` + `pointer-events: none`, in every control                                                                                                                                        | Ten `not-allowed` declarations contradicted the recipe the guide states, and six components carried `:not(--disabled)` guards because of them                       |
| Dismissal | `createFloating` owns outside press and outside scroll for `Select`, `Dropdown` and `Context`                                                                                                           | Three copies of the same effect. `Context` also closed when its own list scrolled                                                                                   |
| Keyboard  | `rovingIndex` (`utils/roving.ts`) serves `Tabs`, `ToggleGroup`, menus and `Select`                                                                                                                      | Four implementations; ArrowUp from a menu surface landed on the second to last item                                                                                 |
| Tints     | `--ren-state-hover-strength` joins `--ren-state-bg-strength`                                                                                                                                            | Rows and options used 4, 5, 6, 8, 9 and 10% for hover and 8, 9, 11 and 12% for selected                                                                             |
| Glass     | `.ren-floating` adds the blur the design language describes                                                                                                                                             | Text behind an open menu read through its options, most visibly in dark mode                                                                                        |
| API       | Missing peer props added (see Upgrade); `solidAccent` writes no inline style for primary                                                                                                                | A hundred-row selectable table repeated 130 bytes of inline style per row                                                                                           |

**Verification.** `place()` was compared against `computePosition` in a real browser before Floating UI left the tree: 13,824 scenarios crossing 12 placements, 72 anchors, 4 surface sizes, 2 offset and padding pairs, arrows, and LTR and RTL (right-to-left support was removed afterwards). All agreed on `x`, `y`, placement, `maxHeight` and arrow position within a pixel. Browser testing of the keyboard path also caught what jsdom could not: a synchronous position let focus reach a menu before its `visibility` reached the DOM, so a hidden surface refused it. A regression test now asserts the order, and fails on the earlier code.

A second pass measured overlays inside a `Dialog` against 1.1.1 and found two more problems. The first version tracked anchors through scroll, resize and `ResizeObserver` events, which lost what Floating UI's layout-shift detection covered: a tooltip opened during a Dialog's entrance froze 7 px from its place, because a transform raises no event. Comparing geometry each frame restores the 1.1.1 behavior with less code, and a test moves an anchor without any event. The pass also confirmed a bug older than this release: a `Tooltip` in a grid or flex column has a stretched wrapper, so its bubble centered on empty space, 149 px from the control in the measured Dialog. It now anchors to a lone child.

A final review of the whole diff fixed what the refactor had introduced: a disabled `Collapse` blocked its open panel, links stopped working in disabled labels, hover faded a checked `Radio`, and the global focus rule carried an unscoped `:has()` for one consumer. Every export was then measured against 1.1.1 as a real page, with CSS merged and in separate files. That caught `Tabs` 81 B over, because it paid for rules only its peers use; they moved to `styles/switcher-group.css`, and all 76 surfaces now come out lighter.

`pnpm run size` makes the budgets reproducible; lint, check, 42 tests and package pass, and the packaged build type-checks and builds in a copy of `renweb`.

Not done on purpose: a `:root` default for `--ren-control-accent` (`ListHeader` and menu icons read an unset accent as neutral), a `FieldShell` wrapper (four fields would trade duplicated lines for a component boundary and a snippet API), and a move to the native `<dialog>` (it would retire most of `utils/modal.ts`, but top-layer stacking of toasts and portaled overlays needs its own review).

Still open: a CSS `zoom` on an ancestor of the portal target offsets fixed surfaces, because rects and `top`/`left` scale differently; browser zoom is unaffected. A stretched `Tooltip` wrapper also still counts as hover area, so the bubble can open with the pointer beside the control. Hugging the child would shrink children that rely on `width: 100%`. `Tooltip` counts elements, not text, so `Total <b>12</b>` anchors to the `<b>`. Fixed surfaces assume no transform or filter on `<body>`, which Floating UI compensated for and none of the three apps use.

## 1.0 review — 2026-10-17

Version 1.0 was built by separate builders for foundation, forms/data, display/overlays and new components, each followed by an independent adversarial review and a fix round, and closed by a verification pass. Consumer evidence came from a usage audit of Faztore, Coedula and Aeduca.

### What changed and why

| Area           | Change                                                                                                                                                                                | Evidence                                                                                      |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Icons          | String registry empty by default; library internals deep-import Lucide; `registerIcons` + optional `@renui/svelte/icons`                                                              | Every component rendering `Icon` paid ~8.4 KB gzip for 103 icons; Faztore's storefront used 8 |
| i18n           | `setRenLocale` context, per-key English exports (tree-shaken), `renEs`, Drive dictionaries                                                                                            | Library mixed Spanish and English defaults; apps passed the same Spanish props ~100 times     |
| CSS            | `core.css` → `base` + `layout` + `utilities`, cascade layers, `patterns.css` and `charts.css` opt-in, 122 unused classes removed, symmetric spacing ladders                           | 105/320 core and 29/97 pattern classes were unused by RenUI and all three apps                |
| Shared recipes | `.ren-spinner`, `.ren-skeleton`, `.ren-switcher`, `.ren-sr-only`, `.ren-icon`, `Field/field.css`, internal `CloseButton`, `MenuSurface`, `StatusSurface`                              | Four spinner copies, four field shells, duplicated menu and status surfaces                   |
| Semantics      | `Button href`/`pressed`, `<ul>`/`<li>` lists with stretched targets, `<hr>` dividers, menus/tooltips that keep focus and Escape inside dialogs, overlays portaled into the open modal | 110 buttons navigated through JavaScript; fake toggles had no `aria-pressed`                  |
| New            | `ToggleGroup`, `Skeleton`, `Message`, `MessageList`, `Pagination` (crawlable links), `Toaster` + `createToaster`                                                                      | Hand-rolled pagination ×5, toast queues ×2, no skeletons, a chat thread in Aeduca             |
| API            | One name per concept (`selected`, `current`, `placement`, `color`, `description`, lowercase callbacks), unused props removed                                                          | The 1.0 codemod rewrote or reported every rename                                              |

Deliberately not added: a custom date picker (the apps use 39 native date/time inputs and no calendars), a generic popover, and app-level patterns such as a confirm dialog (candidate for a future `src/lib/patterns/`).

### Verification evidence

- Library: `pnpm run lint`, `pnpm run check` (0 errors, 0 warnings), `pnpm run test`, `pnpm run package` and `git diff --check` pass. SSR renders of every changed component in English and Spanish were inspected for roles, names, ids and nesting.
- Sizes (fully minified Vite 8 bundles, gzip 9, Svelte external; 0.6.0 re-measured the same way): Button 10,880 → 2,646 B, Divider 9,650 → 977 B, form/table contract set 22,424 → 14,480 B, storefront set 17,249 → 9,342 B, global CSS 11,661 → 8,396 B. All exports 83,450 → 79,631 B while adding six components.
- Consumers: the codemod migrated 334 (Faztore), 449 (Coedula) and 506 (Aeduca) tags. `svelte-check` went from 0 errors on 0.x to 2 / 2 / 3 errors on 1.0, all in app-owned code: a local Drive menu type, an app toast type using `'error'`, and `{#if}` narrowing that does not reach a snippet.
- Faztore production build: public pages shrink by 8–9 KB gzip (home 100.2 → 91.6 KB) and render-blocking CSS by 12–16% with lean style imports.

- An external pre-merge review found four defects, each now covered by a regression test in `tests/` that fails on the earlier code: toasts stranded when a Dialog unmounted while open (toast regions are now tracked by the modal stack instead of queried), Tabs without a tab stop for an unknown `value`, an emptied required `NumberInput` committing `min`, and `Select` `required` never blocking submission (hidden inputs cannot be validated; a visually hidden proxy now does).

- A post-merge review caught that `Field/index.ts` imported `field.css`: under `sideEffects: ["**/*.css"]` bundlers skip a re-export-only module together with its CSS, so field controls shipped unstyled in production builds (earlier size figures also missed that CSS). Stylesheets are now imported by the `.svelte` components that need them, and a test forbids CSS imports from `.ts` modules.

### Remaining considerations

1. Tooltip descriptions attach to a consumer's own focusable child only after hydration; the server output carries the description as screen-reader text.
2. Overlay positioning inside dialogs and the new `MessageList` scrolling were verified by review and SSR, not by an automated browser suite. Check them by hand in light/dark mode before publishing.
3. `Select.clearable` defaults to `true`, unlike `Input`; a documented, unchanged contract.
