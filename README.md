# RenUI

Svelte 5 components with a design of their own: glass and light, air by default and every measure on a whole pixel. **English and Spanish built in.** The browser does what used to take JavaScript, so a page pays only for what it renders.

```bash
bun add @renui/svelte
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
- **The platform first.** Menus and lists open in the browser's top layer and hang from their trigger with anchor positioning; `Dialog` is a `<dialog>`, `Collapse` a `<details>`, and CSS alone runs every transition. Real links, crawlable `Pagination`, native date and time inputs, cascade layers so your CSS wins, and [stylesheets that work without Svelte](./docs/GUIDE.md#without-svelte).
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

| Import                                        | Purpose                                                                                 |
| --------------------------------------------- | --------------------------------------------------------------------------------------- |
| `@renui/svelte`                               | Components, types, locale API, formatters, icon registry API                            |
| `@renui/svelte/icons`                         | Optional curated `renIcons` map for string icon names                                   |
| `@renui/svelte/drive`                         | Pure Drive helpers, types and Drive copy                                                |
| `@renui/svelte/bun`                           | [Pages drawn on Bun](./docs/BUN.md), without a framework and with no script             |
| `@renui/svelte/color-scheme`                  | Optional light/dark/system controller and pre-paint script                              |
| `@renui/svelte/styles`                        | Tokens + core (base, layout, utilities), import once                                    |
| `@renui/svelte/styles/{tokens.base,base}.css` | Minimum for pages that only render components                                           |
| `@renui/svelte/styles/{layout,utilities}.css` | App shells / composition helpers, when the markup uses them                             |
| `@renui/svelte/styles/all.css`                | Every stylesheet in one file, for [HTML without Svelte](./docs/GUIDE.md#without-svelte) |

Brand seeds and color scheme: [Guide §3](./docs/GUIDE.md#3-theming-and-color-scheme). Lean loading for public pages: [Guide §1](./docs/GUIDE.md#load-styles-once).

## Browser Support

[Baseline 2026](https://web.dev/baseline): Chrome and Edge 131+, Safari 26+ on macOS and iOS, Firefox 147+. RenUI ships no fallback for older engines. Every change is tried with Playwright in Chromium 161, Firefox 162 and WebKit 27.2, which is the engine of Safari and not Safari itself: neither it nor a real phone has been tried by hand.

## Documentation

| Document                                                 | Covers                                                                   |
| -------------------------------------------------------- | ------------------------------------------------------------------------ |
| **[Guide](./docs/GUIDE.md)**                             | Install, styles, icons, language, theming, layouts, CSS, design, release |
| **[Components](./docs/COMPONENTS.md)**                   | Component catalog and selection                                          |
| **[Component authoring](./docs/COMPONENT_AUTHORING.md)** | How to build or change a component                                       |
| **[Pages on Bun](./docs/BUN.md)**                        | Pages without a framework, islands, the build and what it refuses        |
| **[Consumer reference](./docs/CONSUMER_REFERENCE.md)**   | Compact product integration recipes                                      |
| **[Upgrade](./docs/UPGRADE.md)**                         | Migration guides, up to 5.0, and the codemod for 2.3                     |
| **[Reviews](./docs/REFACTOR_REVIEW.md)**                 | Release changes and the evidence behind them                             |
| **[AGENTS.md](./AGENTS.md)**                             | Agent rules → [Agent Guide](./docs/AGENT_GUIDE.md)                       |

RenUI was published as Lumi UI (`@lumi-ui/svelte`) until 1.2.1; its [migration guide](./docs/UPGRADE.md#1x--200) goes through 2.x.

## Lightweight Contract

Budgets are release gates: `bun run package && bun run size` measures every surface and fails over budget. The limits include room for variations between zlib builds. A release documents any increase here. Figures are **bytes gzip**: JavaScript and component CSS, gzipped apart (level 9), from fully minified Vite 8 production ES bundles with Svelte externalized, 5.56.4 for 4.0.0 and 5.64.0 for 5.0.0. Both versions were measured **2026-12-31** with Bun 1.5.0.

| Surface                                                                                     |  4.0.0 |  5.0.0 | Change |   Budget |
| ------------------------------------------------------------------------------------------- | -----: | -----: | -----: | -------: |
| Global CSS `@renui/svelte/styles`                                                           |  6,153 |  6,171 |  +0.3% |  ≤ 6,235 |
| Lean CSS `tokens.base.css` + `base.css`                                                     |  4,695 |  4,700 |  +0.1% |  ≤ 4,750 |
| Without Svelte `@renui/svelte/styles/all.css`                                               |      — | 24,384 |      — | ≤ 24,610 |
| `Button`                                                                                    |  2,520 |  2,506 |  −0.6% |  ≤ 2,520 |
| `Divider`                                                                                   |    963 |    993 |  +3.1% |    ≤ 995 |
| `Tooltip`                                                                                   |  1,845 |  1,860 |  +0.8% |  ≤ 1,870 |
| `Dropdown` + `DropdownItem`                                                                 |  4,799 |  4,743 |  −1.2% |  ≤ 4,780 |
| `Select`                                                                                    |  7,387 |  7,335 |  −0.7% |  ≤ 7,380 |
| `Tabs`                                                                                      |  3,762 |  3,738 |  −0.6% |  ≤ 3,750 |
| `SegmentedControl`                                                                          |  3,104 |  3,133 |  +0.9% |  ≤ 3,145 |
| `ToggleGroup`                                                                               |  3,229 |  3,258 |  +0.9% |  ≤ 3,270 |
| `Skeleton`                                                                                  |    984 |    969 |  −1.5% |    ≤ 970 |
| `Loading`                                                                                   |  1,066 |  1,093 |  +2.5% |  ≤ 1,100 |
| `Calendar`                                                                                  |  4,966 |  4,978 |  +0.2% |  ≤ 4,985 |
| `DatePicker` (includes `Calendar`)                                                          |  9,354 |  9,291 |  −0.7% |  ≤ 9,335 |
| `TimePicker`                                                                                |  8,259 |  8,212 |  −0.6% |  ≤ 8,250 |
| `Message`                                                                                   |  1,507 |  1,517 |  +0.7% |  ≤ 1,520 |
| `MessageList`                                                                               |  2,451 |  2,489 |  +1.6% |  ≤ 2,490 |
| `AppShell`, `SidebarHeader`, `PageSidebar`                                                  | 11,779 | 11,512 |  −2.3% | ≤ 11,590 |
| `Toolbar`                                                                                   |  2,061 |  2,024 |  −1.8% |  ≤ 2,035 |
| `Workspace`, `WorkspacePanel`, `Toolbar`                                                    |  7,779 |  7,592 |  −2.4% |  ≤ 7,650 |
| Form/table: `Switch`, `Radio`, `Textarea`, `Checkbox`, `SegmentedControl`, `Input`, `Table` | 15,484 | 15,192 |  −1.9% | ≤ 15,290 |
| Storefront: `Button`, `Card`, `Image`, `Chip`, `Input`, `Icon`, `Divider`                   |  9,397 |  9,136 |  −2.8% |  ≤ 9,200 |
| All exports                                                                                 | 80,659 | 78,062 |  −3.2% | ≤ 78,575 |

With everything in it, 5.0 weighs 3.2% less than 4.0: the selectors no longer carry the hash that Svelte adds to each class, nor does the HTML that the server sends. What grew has one cause: every stylesheet starts with the line that orders the layers, some 20 bytes that show in a component as small as `Divider` or `Loading`. Svelte 5.64 adds a line of its own to what it compiles, some 13 more.

These are transfer sizes. The [benchmark](./docs/BENCHMARK.md) times the versions at work, on a server and in a browser.

```bash
bun run package && bun run size
```

```bash
bun pm pack --dry-run
```

## Development

```bash
bun install
bun run lint && bun run check && bun run test && bun run test:browser && bun run package && bun run size
```

Runnable showcase: [`eliaschampi/renweb`](https://github.com/eliaschampi/renweb) ([live site](https://eliaschampi.github.io/renweb/)). Release checklist: [Guide §8](./docs/GUIDE.md#8-release-verification).

MIT licensed.
