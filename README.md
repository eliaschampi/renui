# RenUI

Svelte 5 components with a design of their own: glass and light, air by default and every measure on a whole pixel. **English and Spanish built in.** The browser does what used to take JavaScript, so a page pays only for what it renders.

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

- **Light by construction.** A `Button` is 2.5 KB gzip with its CSS, a `Tooltip` 1.8 KB and the global stylesheet 6.2 KB. No theme provider at run time, no CSS-in-JS, no positioning engine, no animation library.
- **Glass without the blur.** Surfaces are translucent sheets over a still light of your brand. That light is soft already, so nothing is blurred and [a shop of 160 cards](./docs/BENCHMARK.md#glass-without-a-blur) scrolls without losing a frame, with or without a graphics card.
- **From a dashboard to an editor.** `AppShell` frames an app with navigation; `Workspace` and `Toolbar` frame an editing tool, with panels to resize, hide and bring back.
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
| **[Upgrade](./docs/UPGRADE.md)**                         | Migration guides, up to 4.0, and the codemod for 2.3                     |
| **[Reviews](./docs/REFACTOR_REVIEW.md)**                 | Release changes and the evidence behind them                             |
| **[AGENTS.md](./AGENTS.md)**                             | Agent rules → [Agent Guide](./docs/AGENT_GUIDE.md)                       |

RenUI was published as Lumi UI (`@lumi-ui/svelte`) until 1.2.1; its [migration guide](./docs/UPGRADE.md#1x--200) goes through 2.x.

## Lightweight Contract

Budgets are release gates: `pnpm run package && pnpm run size` measures every surface and fails over budget. The limits include room for variations between Node and zlib builds. A release documents any increase here. Figures are **bytes gzip**: JavaScript and component CSS, gzipped apart (level 9), from fully minified Vite 8 production ES bundles with Svelte externalized. All were measured **2026-12-23**, 2.3.1 with Node 26.13.1 and the others with Node 22.23.3, which agree within 1%.

| Surface                                                                                     |  2.3.1 |  3.1.0 |  4.0.0 |   Budget |
| ------------------------------------------------------------------------------------------- | -----: | -----: | -----: | -------: |
| Global CSS `@renui/svelte/styles`                                                           |  7,388 |  5,700 |  6,203 |  ≤ 6,270 |
| Lean CSS `tokens.base.css` + `base.css`                                                     |  4,732 |  4,223 |  4,731 |  ≤ 4,780 |
| `Button`                                                                                    |  2,594 |  2,447 |  2,527 |  ≤ 2,555 |
| `Divider`                                                                                   |    962 |    962 |    962 |    ≤ 975 |
| `Tooltip`                                                                                   |  4,032 |  1,841 |  1,841 |  ≤ 1,860 |
| `Dropdown` + `DropdownItem`                                                                 |  5,484 |  4,687 |  4,793 |  ≤ 4,845 |
| `Select`                                                                                    |  8,692 |  7,267 |  7,398 |  ≤ 7,475 |
| `Tabs`                                                                                      |  3,030 |  3,096 |  3,747 |  ≤ 3,785 |
| `SegmentedControl`                                                                          |  2,754 |  2,675 |  3,093 |  ≤ 3,125 |
| `ToggleGroup`                                                                               |  2,851 |  2,810 |  3,220 |  ≤ 3,255 |
| `Skeleton`                                                                                  |  1,013 |    968 |    983 |    ≤ 995 |
| `Loading`                                                                                   |  1,352 |  1,354 |  1,069 |  ≤ 1,080 |
| `Calendar`                                                                                  |  5,928 |  4,924 |  4,982 |  ≤ 5,035 |
| `DatePicker` (includes `Calendar`)                                                          | 11,329 |  9,215 |  9,375 |  ≤ 9,470 |
| `TimePicker`                                                                                |  4,629 |  4,320 |  8,262 |  ≤ 8,345 |
| `Message`                                                                                   |  1,570 |  1,506 |  1,506 |  ≤ 1,525 |
| `MessageList`                                                                               |  3,050 |  2,449 |  2,449 |  ≤ 2,475 |
| `AppShell`, `SidebarHeader`, `PageSidebar`                                                  |      — | 11,103 | 11,802 | ≤ 11,925 |
| `Toolbar`                                                                                   |      — |      — |  2,046 |  ≤ 2,070 |
| `Workspace`, `WorkspacePanel`, `Toolbar`                                                    |      — |      — |  7,803 |  ≤ 7,860 |
| Form/table: `Switch`, `Radio`, `Textarea`, `Checkbox`, `SegmentedControl`, `Input`, `Table` | 14,847 | 14,962 | 15,547 | ≤ 15,705 |
| Storefront: `Button`, `Card`, `Image`, `Chip`, `Input`, `Icon`, `Divider`                   |  9,451 |  9,411 |  9,435 |  ≤ 9,530 |
| All exports                                                                                 | 78,539 | 74,992 | 80,846 | ≤ 81,645 |

With everything in it, 4.0 weighs 8% more than 3.1. What grew has a name:

- **Glass.** The panes, the light behind them and the beads are tokens and recipes that every page needs: 0.5 KB more in the global stylesheet.
- **`TimePicker`** opens a clock of its own, with only the times that the field takes, where it opened that of the browser: 3.9 KB.
- **`Tabs`, `SegmentedControl` and `ToggleGroup`** fade where more of the track waits, and the first two keep what is chosen in the middle: 0.4 to 0.7 KB.
- **`AppShell`** draws its rows as a `List` does, arrow keys included: 0.7 KB.
- **`Workspace` and `Toolbar`** are new: 3.5 KB that an app without them does not download.
- **The rest** grew 4% at most: what opens is solid glass, what is chosen is a bead, and both have a form in the colors of the system.

`Loading` lost a fifth, now that CSS draws it.

These are transfer sizes. The [browser benchmark](./docs/BENCHMARK.md) times the versions at work: 4.0 shows a shop of 160 products 27% sooner than 3.1 and scrolls it with a third less work, two charts of a year cost two fifths of what they did, and pages of controls and tables cost about the same.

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
