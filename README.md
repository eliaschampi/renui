# RenUI

Svelte 5 components with a design of their own: light instead of lines, air by default and every measure on a whole pixel. **English and Spanish built in.** The browser does what used to take JavaScript, so a page pays only for what it renders.

```bash
pnpm add @renui/svelte
```

```svelte
<script lang="ts">
	import Search from '@lucide/svelte/icons/search';
	import { Button, Card, Input } from '@renui/svelte';
	import '@renui/svelte/styles';
</script>

<Card title="Profile">
	<Input label="Display name" icon={Search} clearable />
	<Button variant="filled" href="/profile">Save</Button>
</Card>
```

## Why RenUI

- **Light by construction.** A `Button` is 2.4 KB gzip with its CSS, a `Tooltip` 1.8 KB and the global stylesheet 5.7 KB. No theme provider at run time, no CSS-in-JS, no positioning engine, no animation library.
- **The platform first.** Menus and lists open in the browser's top layer and hang from their trigger with anchor positioning; `Dialog` is a `<dialog>`, `Collapse` a `<details>`, and CSS alone runs every transition. Real links, crawlable `Pagination`, native date and time inputs, cascade layers so your CSS wins.
- **One grammar.** A page, a section, a person and a row read the same way: a mark, a name, a detail and what can be done with it. An accent resolves to its soft, strong and ink roles by itself, in light and in dark.
- **Bilingual.** English by default; one line switches every built-in label, placeholder and `Intl` format to Spanish (`setRenLocale`). Unused copy never reaches the bundle.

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

| Import                                        | Purpose                                                      |
| --------------------------------------------- | ------------------------------------------------------------ |
| `@renui/svelte`                               | Components, types, locale API, formatters, icon registry API |
| `@renui/svelte/icons`                         | Optional curated `renIcons` map for string icon names        |
| `@renui/svelte/drive`                         | Pure Drive helpers, types and Drive copy                     |
| `@renui/svelte/color-scheme`                  | Optional light/dark/system controller and pre-paint script   |
| `@renui/svelte/styles`                        | Tokens + core (base, layout, utilities), import once         |
| `@renui/svelte/styles/{tokens.base,base}.css` | Minimum for pages that only render components                |
| `@renui/svelte/styles/{layout,utilities}.css` | App shells / composition helpers, when the markup uses them  |

Brand seeds and color scheme: [Guide §3](./docs/GUIDE.md#3-theming-and-color-scheme). Lean loading for public pages: [Guide §1](./docs/GUIDE.md#load-styles-once).

## Browser Support

[Baseline 2026](https://web.dev/baseline): Chrome and Edge 131+, Safari 26+ on macOS and iOS, Firefox 147+. RenUI ships no fallback for older engines.

## Documentation

| Document                                                 | Covers                                                                   |
| -------------------------------------------------------- | ------------------------------------------------------------------------ |
| **[Guide](./docs/GUIDE.md)**                             | Install, styles, icons, language, theming, layouts, CSS, design, release |
| **[Components](./docs/COMPONENTS.md)**                   | Component catalog and selection                                          |
| **[Component authoring](./docs/COMPONENT_AUTHORING.md)** | How to build or change a component                                       |
| **[Consumer reference](./docs/CONSUMER_REFERENCE.md)**   | Compact product integration recipes                                      |
| **[Upgrade](./docs/UPGRADE.md)**                         | Migration guides, up to 3.0 and its codemod                              |
| **[Reviews](./docs/REFACTOR_REVIEW.md)**                 | Release changes and the evidence behind them                             |
| **[AGENTS.md](./AGENTS.md)**                             | Agent rules → [Agent Guide](./docs/AGENT_GUIDE.md)                       |

RenUI was published as Lumi UI (`@lumi-ui/svelte`) until 1.2.1; its [migration guide](./docs/UPGRADE.md#1x--200) goes through 2.x.

## Lightweight Contract

Budgets are release gates: `pnpm run package && pnpm run size` measures every surface and fails over budget. The limits include room for variations between Node and zlib builds. A release documents any increase here. Figures are **bytes gzip**: JavaScript and component CSS, gzipped apart (level 9), from fully minified Vite 8 production ES bundles with Svelte externalized. Both columns were measured **2026-12-23** with Node 26.13.1.

| Surface                                                                                     |  2.3.1 |  3.0.0 |   Budget |
| ------------------------------------------------------------------------------------------- | -----: | -----: | -------: |
| Global CSS `@renui/svelte/styles`                                                           |  7,388 |  5,719 |  ≤ 5,720 |
| Lean CSS `tokens.base.css` + `base.css`                                                     |  4,732 |  4,243 |  ≤ 4,245 |
| `Button`                                                                                    |  2,594 |  2,352 |  ≤ 2,565 |
| `Divider`                                                                                   |    962 |    959 |    ≤ 975 |
| `Tooltip`                                                                                   |  4,032 |  1,841 |  ≤ 1,845 |
| `Dropdown` + `DropdownItem`                                                                 |  5,484 |  4,704 |  ≤ 4,705 |
| `Select`                                                                                    |  8,692 |  7,293 |  ≤ 7,335 |
| `Tabs`                                                                                      |  3,030 |  3,110 |  ≤ 3,125 |
| `SegmentedControl`                                                                          |  2,754 |  2,689 |  ≤ 2,695 |
| `ToggleGroup`                                                                               |  2,851 |  2,827 |  ≤ 2,830 |
| `Skeleton`                                                                                  |  1,013 |    974 |    ≤ 980 |
| `Loading`                                                                                   |  1,352 |  1,350 |  ≤ 1,370 |
| `Calendar`                                                                                  |  5,928 |  4,912 |  ≤ 4,980 |
| `DatePicker` (includes `Calendar`)                                                          | 11,329 |  9,197 |  ≤ 9,275 |
| `TimePicker`                                                                                |  4,629 |  4,319 |  ≤ 4,320 |
| `Message`                                                                                   |  1,570 |  1,507 |  ≤ 1,555 |
| `MessageList`                                                                               |  3,050 |  2,462 |  ≤ 2,470 |
| `AppShell`, `SidebarHeader`, `PageSidebar`                                                  |      — | 10,955 | ≤ 11,235 |
| Form/table: `Switch`, `Radio`, `Textarea`, `Checkbox`, `SegmentedControl`, `Input`, `Table` | 14,847 | 14,839 | ≤ 15,155 |
| Storefront: `Button`, `Card`, `Image`, `Chip`, `Input`, `Icon`, `Divider`                   |  9,451 |  9,335 |  ≤ 9,430 |
| All exports                                                                                 | 78,539 | 74,690 | ≤ 75,565 |

What the browser took over is what shrank: `Tooltip` lost more than half, `DatePicker` and `Select` 19% and 16%, the global stylesheet 23%. `Tabs` grew 3%, and the form and table set weighs the same although `Table` draws totals and details of a cell now. The app shell is new; apps drew most of it by hand before.

These are transfer sizes. The [browser benchmark](./docs/BENCHMARK.md) times both versions at work: 3.0 shows a page of 300 controls 12% sooner and moves its sliders in two thirds of the time, a form with a table of 100 rows costs the same, and the menu of a row opens 2 ms later.

```bash
pnpm run package && pnpm run size
```

```bash
npm pack --dry-run --ignore-scripts --json
```

## Development

```bash
pnpm install --ignore-scripts
pnpm run lint && pnpm run check && pnpm run test && pnpm run test:browser && pnpm run package && pnpm run size
```

Runnable showcase: [`eliaschampi/renweb`](https://github.com/eliaschampi/renweb) ([live site](https://eliaschampi.github.io/renweb/)). Release checklist: [Guide §8](./docs/GUIDE.md#8-release-verification).

MIT licensed.
