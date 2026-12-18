# RenUI

Lightweight Svelte 5 components with Lumen: crisp surfaces, consistent semantic tokens and **English + Spanish built in**. SSR-first, accessible, and small enough for SEO-critical storefronts — a page pays only for the components and icons it renders.

```bash
pnpm add @renui/svelte
```

```svelte
<script lang="ts">
	import Search from '@lucide/svelte/icons/search';
	import { Button, Card, Input } from '@renui/svelte';
	import '@renui/svelte/styles';
</script>

<Card title="Profile" spaced>
	<Input label="Display name" icon={Search} clearable />
	<Button variant="filled" href="/profile">Save</Button>
</Card>
```

## Why RenUI

- **Light by construction.** No runtime theme provider, no CSS-in-JS, no icon registry unless you ask for one. A `Button` is 2.6 KB gzip with its CSS, a `Tooltip` 4.0 KB, and the global stylesheet 7.4 KB, which splits further for lean pages. Overlays position themselves with no third-party engine.
- **Bilingual.** English by default; one line switches every built-in label, placeholder and `Intl` format to Spanish (`setRenLocale`). Unused copy never reaches the bundle.
- **Platform first.** Real links (`Button href`, crawlable `Pagination`), `<ul>`/`<hr>` semantics, cascade layers so your CSS wins, container queries, `inert`, native date inputs — less JavaScript, better SEO.
- **One recipe per role.** Fields, switchers, spinners and skeletons share global recipes, so every control looks and behaves like its peers in light and dark mode.

## Language

```svelte
<script lang="ts">
	import { renEs, setRenLocale } from '@renui/svelte';

	setRenLocale({
		locale: 'es-PE',
		currency: 'PEN',
		timeZone: 'America/Lima',
		messages: renEs
	});
</script>
```

Explicit props (`placeholder`, `closeLabel`, …) always win. Details: [Guide §1](./docs/GUIDE.md#language-and-formatting).

## Entry Points

| Import                                        | Purpose                                                                   |
| --------------------------------------------- | ------------------------------------------------------------------------- |
| `@renui/svelte`                               | Components, types, locale API, formatters, icon registry API, `portal`    |
| `@renui/svelte/icons`                         | Optional curated `renIcons` map for string icon names                     |
| `@renui/svelte/drive`                         | Pure Drive helpers, types and Drive copy                                  |
| `@renui/svelte/color-scheme`                  | Optional light/dark/system controller and pre-paint script                |
| `@renui/svelte/styles`                        | Tokens + core (base, layout, utilities), import once                      |
| `@renui/svelte/styles/{tokens.base,base}.css` | Minimum for pages that only render components                             |
| `@renui/svelte/styles/{layout,utilities}.css` | App shells / composition helpers, when the markup uses them               |
| `@renui/svelte/styles/patterns.css`           | Opt-in operative compositions (filter summaries, toolbars, metric lists…) |

Brand seeds and color scheme: [Guide §3](./docs/GUIDE.md#3-theming-and-color-scheme). Lean loading for public pages: [Guide §1](./docs/GUIDE.md#load-styles-once).

## Browser Support

Baseline 2024: Chrome and Edge 125+, Firefox 128+, Safari 18+ on macOS and iOS. Every color derives from CSS relative color syntax (`oklch(from …)`), so older engines are not supported.

## Documentation

| Document                                                 | Covers                                                                   |
| -------------------------------------------------------- | ------------------------------------------------------------------------ |
| **[Guide](./docs/GUIDE.md)**                             | Install, styles, icons, language, theming, layouts, CSS, design, release |
| **[Components](./docs/COMPONENTS.md)**                   | Component catalog and selection                                          |
| **[Component authoring](./docs/COMPONENT_AUTHORING.md)** | How to build or change a component                                       |
| **[Consumer reference](./docs/CONSUMER_REFERENCE.md)**   | Compact product integration recipes                                      |
| **[Upgrade](./docs/UPGRADE.md)**                         | Migration guides from Lumi UI 1.x through RenUI 2.3                      |
| **[Reviews](./docs/REFACTOR_REVIEW.md)**                 | Release changes and the evidence behind them                             |
| **[AGENTS.md](./AGENTS.md)**                             | Agent rules → [Agent Guide](./docs/AGENT_GUIDE.md)                       |

RenUI was published as Lumi UI (`@lumi-ui/svelte`) until 1.2.1. Version 2.0 renames it and removes legacy glass and gradient tokens; the [2.0 migration guide](./docs/UPGRADE.md#1x--200) has a codemod that does both.

## Lightweight Contract

Budgets start from the 1.2.0 baseline on the 16 surfaces measured since then, including all exports, with a few bytes of headroom where gzip output varies across Node/zlib builds. `Loading` caps at its 2.0 size and surfaces added later about 10 B above their first measurement. A release raises a cap only for growth it names below, to about 10 B (0.1% on all exports) above the new measurement. They are release gates: `pnpm run package && pnpm run size` re-measures them and fails over budget. Figures are **bytes gzip**, summing separately gzipped (level 9) JavaScript and component CSS from fully minified Vite 8 production ES bundles (Rolldown + Lightning CSS), with Svelte externalized. Measured **2026-12-18** for 2.3.1 with Node 22.23.3 (zlib 1.3.1).

| Surface                                                                                     | 1.2.0 baseline |  2.1.0 |  2.2.0 |  2.3.0 |  2.3.1 |   Budget |
| ------------------------------------------------------------------------------------------- | -------------: | -----: | -----: | -----: | -----: | -------: |
| Global CSS `@renui/svelte/styles`                                                           |          7,691 |  7,430 |  7,431 |  7,379 |  7,379 |  ≤ 7,691 |
| Lean CSS `tokens.base.css` + `base.css`                                                     |          4,984 |  4,778 |  4,778 |  4,726 |  4,726 |  ≤ 4,984 |
| `Button`                                                                                    |          2,754 |  2,564 |  2,568 |  2,568 |  2,578 |  ≤ 2,754 |
| `Divider`                                                                                   |            966 |    965 |    965 |    965 |    965 |    ≤ 976 |
| `Tooltip`                                                                                   |          4,121 |  4,056 |  4,045 |  4,045 |  4,045 |  ≤ 4,121 |
| `Dropdown` + `DropdownItem`                                                                 |          5,560 |  5,370 |  5,479 |  5,479 |  5,479 |  ≤ 5,560 |
| `Select`                                                                                    |          8,751 |  8,666 |  8,685 |  8,685 |  8,685 |  ≤ 8,751 |
| `Tabs`                                                                                      |          3,197 |  3,007 |  3,025 |  3,025 |  3,025 |  ≤ 3,197 |
| `SegmentedControl`                                                                          |          2,872 |  2,743 |  2,745 |  2,745 |  2,745 |  ≤ 2,872 |
| `ToggleGroup`                                                                               |          3,021 |  2,835 |  2,845 |  2,845 |  2,845 |  ≤ 3,021 |
| `Skeleton`                                                                                  |          1,089 |    999 |    999 |  1,009 |  1,009 |  ≤ 1,089 |
| `Loading` (2.0: 1,372)                                                                      |              — |  1,353 |  1,355 |  1,355 |  1,355 |  ≤ 1,375 |
| `Calendar`                                                                                  |              — |  5,513 |  5,923 |  5,923 |  5,923 |  ≤ 5,935 |
| `DatePicker` (includes `Calendar`)                                                          |              — | 10,734 | 11,343 | 11,343 | 11,343 | ≤ 11,355 |
| `TimePicker`                                                                                |              — |  9,297 |  9,314 |  4,629 |  4,629 |  ≤ 4,650 |
| `Message`                                                                                   |          1,585 |  1,572 |  1,572 |  1,562 |  1,563 |  ≤ 1,585 |
| `MessageList`                                                                               |          3,070 |  3,037 |  3,036 |  3,036 |  3,036 |  ≤ 3,070 |
| Form/table: `Switch`, `Radio`, `Textarea`, `Checkbox`, `SegmentedControl`, `Input`, `Table` |         15,156 | 14,722 | 14,805 | 14,845 | 14,850 | ≤ 15,156 |
| Storefront: `Button`, `Card`, `Image`, `Chip`, `Input`, `Icon`, `Divider`                   |          9,776 |  9,359 |  9,405 |  9,433 |  9,437 |  ≤ 9,776 |
| All exports                                                                                 |         74,124 | 78,365 | 78,958 | 78,587 | 78,594 | ≤ 79,040 |

In 2.3.0 the native time editor saves 4,685 B and its budget drops to 4,650 B. Global CSS saves 52 B and all exports together save 371 B. The other 19 budgets are unchanged. In 2.3.1 the bubble clamp and Button label shrink add 10 B to `Button`, 1 B to `Message`, 5 B to the form/table set, 4 B to the storefront set and 7 B to all exports; every surface stays within its existing budget and no cap changes. `DriveFilePreview`'s narrower item type is type-only and adds no runtime bytes.

Reference output can differ across platforms and Node/zlib builds: a few bytes on one component (`Divider` measures 962–968 B), about 0.1% on all exports. Budgets absorb that variance, not feature growth. What 2.2.0 adds over 2.1.0:

- `Calendar` +410 B and `DatePicker` +609 B (caps raised): `type="month"`, a 4×3 month grid with year paging, `YYYY-MM` values, bounds and placeholders. It replaces `<input type="month">`, which Firefox and desktop Safari render as plain text. `DatePicker` also stops submitting a malformed value through its required form field and keeps `Tab` inside its open dialog.
- `TimePicker` +17 B (cap raised) and `Select` +19 B: `Select` no longer throws on `Enter` after its options shrink, leaves `Home`/`End` to the caret while searching, filters when the typed text equals the selected label, and names its listbox from `aria-label`. `TimePicker` bundles `Select`.
- `Dropdown` +109 B: a portaled `DropdownItem submit` reaches its form, a disabled link item drops `href`, menus contain overscroll, and portals detect `translate`/`rotate`/`scale` containing blocks.
- Form/table +83 B, Storefront +46 B, `Tabs` +18 B, `ToggleGroup` +10 B: `Table` search skips `null` and object cells and an empty table disables select-all; clearing an `Input` fires `change`; a `Chip`'s whole surface is its button; a loading `Button` keeps its width; icon-only tabs take an `ariaLabel`; roving focus stays in range when a list shrinks.
- All exports +593 B (cap raised), net of removing `DateRangeFilter`. `Tooltip` shrinks 11 B; every other surface moves 4 B or less.

An app pays for these only when it imports them. These are transfer-size measurements, not runtime speed claims.

The [browser benchmark](./docs/BENCHMARK.md) exercises 300 components in light and dark themes after incorporating upstream 1.2.1 changes. Median mount/layout time is 11.9 → 11.9 ms in light and 12.1 → 11.9 ms in dark; median slider-update is 5.4 → 5.3 ms in light and unchanged in dark. Unmount medians are unchanged. Dark mount p95 increases by 0.1 ms and dark update p95 by 0.4 ms. These mixed results do not establish a universal runtime speedup; see the methodology and limits.

```bash
pnpm run package && pnpm run size
```

```bash
npm pack --dry-run --ignore-scripts --json
```

## Development

```bash
pnpm install --ignore-scripts
pnpm run lint && pnpm run check && pnpm run test && pnpm run package && pnpm run size
```

Runnable showcase: [`eliaschampi/renweb`](https://github.com/eliaschampi/renweb) ([live site](https://eliaschampi.github.io/renweb/)). Release checklist: [Guide §8](./docs/GUIDE.md#8-release-verification).

MIT licensed.
