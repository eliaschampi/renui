# RenUI Guide

Complete product documentation. Component selection lives in [Components](./COMPONENTS.md). Source (`types.ts`, `.svelte`, CSS) is authoritative for exact APIs.

**Contents:** [Install](#1-install) · [First page](#2-first-page) · [Theming](#3-theming-and-color-scheme) · [Layouts](#4-layouts-and-composition) · [Core CSS](#5-core-css-reference) · [Design language](#6-design-language) · [Library design](#7-library-design) · [Release](#8-release-verification)

---

## 1. Install

```bash
bun add @renui/svelte
```

Supported Svelte versions: [`peerDependencies`](../package.json). No Tailwind, Bootstrap, provider, or CSS-in-JS required.

### Public entry points

[`package.json`](../package.json) is authoritative.

| Import                                 | Source                                                      | Contract                                                                                                      |
| -------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `@renui/svelte`                        | [`src/lib/index.ts`](../src/lib/index.ts)                   | Components, shared types, icon registry API, locale API, formatters, config                                   |
| `@renui/svelte/icons`                  | [`icons.ts`](../src/lib/icons.ts)                           | Optional curated `renIcons` map for string icon names                                                         |
| `@renui/svelte/drive`                  | [`drive.ts`](../src/lib/drive.ts)                           | Pure Drive helpers, types and Drive copy (not the UI components)                                              |
| `@renui/svelte/bun`                    | [`bun/index.ts`](../src/lib/bun/index.ts)                   | Pages of `Bun.serve` without a framework, only on Bun ([Pages on Bun](./BUN.md))                              |
| `@renui/svelte/color-scheme`           | [`color-scheme/index.ts`](../src/lib/color-scheme/index.ts) | Pre-paint script, controller, pure policy, types                                                              |
| `@renui/svelte/styles`                 | [`styles/index.css`](../src/lib/styles/index.css)           | Tokens + core (base, layout, utilities)                                                                       |
| `@renui/svelte/styles/tokens.base.css` | [`tokens.base.css`](../src/lib/styles/tokens.base.css)      | Token contract only                                                                                           |
| `@renui/svelte/styles/core.css`        | [`core.css`](../src/lib/styles/core.css)                    | `base.css` + `layout.css` + `utilities.css`                                                                   |
| `@renui/svelte/styles/base.css`        | [`base.css`](../src/lib/styles/base.css)                    | Reset, control contracts, surfaces and shared recipes (spinner, icon, sr-only)                                |
| `@renui/svelte/styles/layout.css`      | [`layout.css`](../src/lib/styles/layout.css)                | Containers, the centered task and the row of fields                                                           |
| `@renui/svelte/styles/utilities.css`   | [`utilities.css`](../src/lib/styles/utilities.css)          | Flex, grid, stack, text, spacing and display helpers                                                          |
| `@renui/svelte/styles/*.css`           | [`styles/`](../src/lib/styles)                              | Recipes the components that use them import themselves; import one only to use its classes in your own markup |
| `@renui/svelte/styles/all.css`         | Every stylesheet above and of every component               | One file for a page [without Svelte](#without-svelte); a Svelte app never needs it                            |

Drive UI components are root exports. Add a subpath only for cohesive optional capability—not mere convenience.

### Load styles once

At the application root, import RenUI styles, then brand overrides:

```svelte
<!-- src/routes/+layout.svelte -->
<script lang="ts">
	import '@renui/svelte/styles';
	import '../ren-theme.css';

	const { children } = $props();
</script>

{@render children?.()}
```

```css
/* src/ren-theme.css — most products need only these two seeds */
:root {
	--ren-brand-primary: #7c3aed;
	--ren-brand-secondary: #0f766e;
}
```

RenUI derives semantic states, surfaces, and light/dark values. Advanced seeds: [§3 Theming](#3-theming-and-color-scheme).

All the CSS of RenUI sits in cascade layers, and every stylesheet declares the same order: `ren.tokens, ren.base, ren.recipes, ren.components, ren.layout, ren.utilities`. Four things follow, whatever loads first and whatever its specificity:

- **Your CSS always wins**, a component's own rules included, as long as it is outside any layer. An app with layers of its own declares them after these.
- **Your defaults go in `ren.base`**, below every component: `@layer ren.base { .shop a { color: inherit } }`. Outside a layer, that rule would also take the color of a `Button` that is a link.
- A layout or utility class wins over the component that wears it.
- Restyle a component through its tokens and props. A selector of yours that reaches the classes inside it works, but those classes are not a contract: a release may rename them.

**Lean public pages.** Pages that only render components (storefronts, landing pages) need tokens + base; add utilities or layout only when the markup uses them:

```ts
// src/routes/+layout.svelte — public, SEO-sensitive tree
import '@renui/svelte/styles/tokens.base.css';
import '@renui/svelte/styles/base.css';
import '@renui/svelte/styles/utilities.css';

// src/routes/(dashboard)/+layout.svelte — app tree
import '@renui/svelte/styles/layout.css';
```

### Icons

Pass Lucide components. Deep imports keep each page to the icons it renders:

```svelte
<script lang="ts">
	import Search from '@lucide/svelte/icons/search';
	import { Button } from '@renui/svelte';
</script>

<Button icon={Search} aria-label="Search" />
```

Icon props also accept a string name resolved through a registry that is **empty by default**. Apps that store icon names as data register them once, in the layout that needs them (never the barrel `@lucide/svelte`):

```ts
import { registerIcons } from '@renui/svelte';
import { renIcons } from '@renui/svelte/icons'; // the curated 0.x map, same keys

registerIcons(renIcons); // or registerIcons({ house: House, users: Users })
```

Registration is idempotent and request-safe (static configuration). An unknown name renders nothing and warns once in development.

### Language and formatting

Built-in copy (accessible names, empty states, pagination, placeholders) defaults to **English** with `en-US` / `USD` formatting. Spanish ships as `renEs` and costs nothing until imported. Set both once at the root; components read them from Svelte context, so SSR requests stay isolated:

```svelte
<script lang="ts">
	import { renEs, setRenLocale } from '@renui/svelte';
	import { renDriveEs } from '@renui/svelte/drive'; // only if you render Drive

	const messages = { ...renEs, ...renDriveEs }; // keep the object stable
	setRenLocale({
		locale: 'es-PE',
		currency: 'PEN',
		timeZone: 'America/Lima',
		messages
	});
</script>
```

- Partial `messages` override single keys; missing keys fall back to English.
- Pass a function to follow reactive state: `setRenLocale(() => (lang === 'es' ? es : en))`.
- Explicit props (`placeholder`, `closeLabel`, `noDataText`…) always win over locale copy.
- `formatNumber(value, { locale, style: 'currency', currency })`, `formatDate(value, { locale, timeZone })` and `getInitials(name)` are the same cached, pure helpers components use; prefer them to per-app copies.

### Without Svelte

The stylesheets are plain CSS and know nothing of Svelte: the classes say it all. For a page that something else writes, `all.css` holds every one of them in a single file (25 KB gzip):

```html
<link rel="stylesheet" href="/renui.css" />
<!-- a copy of node_modules/@renui/svelte/dist/src/styles/all.css -->
```

Take the markup of a component from what it renders on the server. That HTML and this file are enough to draw it, which [`tests/browser`](../tests/browser/run.mjs) proves property by property. The script of a component adds what HTML cannot do alone: the arrow keys of a list, a menu that opens beside its trigger, the readout of a chart.

### Local package development

Test what npm would get, not a link to the sources:

```bash
cd ../renui && bun run package && bun pm pack --destination /tmp
cd ../app && bun add /tmp/renui-svelte-<version>.tgz
```

Repackage after public export changes. Runnable showcase: [`renweb`](https://github.com/eliaschampi/renweb).

---

## 2. First page

```svelte
<script lang="ts">
	import { Button, Card, Heading, Input } from '@renui/svelte';

	let name = $state('');
</script>

<div class="ren-stack ren-stack--lg">
	<Heading level={1} title="Workspace" description="A clean starting point">
		{#snippet actions()}<Button>Create</Button>{/snippet}
	</Heading>

	<div class="ren-grid ren-grid--responsive">
		<Card title="Profile">
			<Input bind:value={name} name="name" label="Display name" />
			<Button variant="filled" disabled={!name.trim()}>Save</Button>
		</Card>
		<Card title="Status">
			Use components for behavior and utilities for composition.
		</Card>
	</div>
</div>
```

Root exports components and public shared types. Choose primitives: [Components](./COMPONENTS.md). Compose pages: [§4 Layouts](#4-layouts-and-composition).

---

## 3. Theming and color scheme

Brand identity is CSS data. Light/dark/system preference is optional behavior from `@renui/svelte/color-scheme`.

### Brand seeds

| Seed                    | Role                                      |
| ----------------------- | ----------------------------------------- |
| `--ren-brand-primary`   | Primary actions, focus, active navigation |
| `--ren-brand-secondary` | Supporting identity and contrast          |
| `--ren-color-canvas`    | The page; derived from the primary seed   |
| `--ren-color-neutral`   | The ink; derived from the primary seed    |

Brand seeds also provide the stable filled surface. Dark mode derives a brighter accent without changing that solid.

### Status seeds

Feedback states are seeds too. RenUI derives the soft `-bg` and a brighter dark-mode accent from them.

| Seed                   | Role                                |
| ---------------------- | ----------------------------------- |
| `--ren-status-success` | Confirmations and positive states   |
| `--ren-status-warning` | Caution and items needing attention |
| `--ren-status-danger`  | Destructive actions and errors      |
| `--ren-status-info`    | Informational feedback              |

Defaults share a perceptually balanced OKLCH system in [`tokens.base.css`](../src/lib/styles/tokens.base.css). Warning keeps a bright amber **solid** (deep brown content) and derives a darker on-surface accent for text/indicators. Accent tints and state backgrounds mix in OKLCH so chroma stays even across hues.

Default identity: lavender and graphite, with emerald, amber, vermilion and cerulean for the states. The canvas and the ink take a trace of the primary hue in both themes, so an app that declares only its brand gets a page that belongs to it; declare `--ren-color-canvas` and `--ren-color-neutral` for each theme to hold them apart. A primary near the hue of danger reads as an error: keep the two at least 0.2 apart in OKLab, as `tests/tokens.test.ts` holds the identities here.

Two more identities are measured the same way and ready to declare after the styles of RenUI. What they leave out stays as it ships.

```css
/* Raspberry */
:root {
	--ren-brand-primary: oklch(47% 0.185 345);
	--ren-brand-secondary: oklch(38% 0.03 345);
	--ren-status-success: oklch(55% 0.12 160);
	--ren-status-danger: oklch(59% 0.21 34);
	--ren-status-info: oklch(53% 0.13 244);
}
```

```css
/* Orange */
:root {
	--ren-brand-primary: oklch(70% 0.185 48);
	--ren-brand-secondary: oklch(38% 0.03 48);
	--ren-status-success: oklch(47% 0.09 172);
	--ren-status-danger: oklch(50% 0.195 24);
	--ren-status-info: oklch(53% 0.1 228);
}
```

### The light behind the glass

Surfaces are translucent, and what they let through is a still light on `<body>`: three soft glows computed from the primary seed. An app declares nothing for it. An opaque background of your own hides it, on `<html>` or on whatever wraps the page.

| Dial               | Use                                                            |
| ------------------ | -------------------------------------------------------------- |
| `--ren-ambient-lc` | Lightness and chroma of the light, for each theme              |
| `--ren-ambient`    | The light itself: any `background`, or `none` for a plain page |

Text reads 4.5:1 or more over the light that ships, in both themes. Measure it again over a stronger one. A photograph belongs on the stage of a [`Workspace`](#workspace), where every surface is solid.

### Semantic background/foreground contract

The foreground belongs to the effective background, not to light or dark mode. Every public role (`primary`, `secondary`, `success`, `warning`, `danger`, `info`) exposes the same family:

| Token                           | Responsibility                            |
| ------------------------------- | ----------------------------------------- |
| `--ren-color-{role}`            | Accent for border, focus, icon, indicator |
| `--ren-color-{role}-solid`      | High-presence chromatic surface           |
| `--ren-color-{role}-foreground` | Content on `solid`                        |
| `--ren-color-{role}-bg`         | Low-intensity soft surface                |

Components consume the semantic family while products override only brand or status seeds. Use `solid + foreground` for filled surfaces; the foreground is white, or a deep ink of the same hue where the solid is too bright for it.

### Token ownership

[`tokens.base.css`](../src/lib/styles/tokens.base.css) flows brand/neutral seeds → semantic colors, surfaces, borders, shadows, geometry, layout sizing, motion, and dark overrides.

| Layer           | Owns                                                      |
| --------------- | --------------------------------------------------------- |
| Consumer        | Brand seeds; may consume public `--ren-*` semantic tokens |
| Components      | Semantic tokens only (not application palettes)           |
| `core.css`      | Reset, layout and utilities ([§5](#5-core-css-reference)) |
| Application CSS | Product-specific page layout (tokenized)                  |

Do not target component selectors. Do not redefine success/warning/danger/info as brand.

```css
/* Valid product composition */
.account-summary {
	display: grid;
	gap: var(--ren-space-md);
	border-radius: var(--ren-radius-xl);
}
```

### Optional color-scheme runtime

Without the optional entry, CSS still supports default RenUI appearance. Add a controller only when users choose `system`, `light`, or `dark`.

Keep controller and pre-paint options in **one** object—both must match or server pre-paint and mounted controller disagree:

```ts
// src/lib/color-scheme.svelte.ts
import {
	createColorScheme,
	type ColorSchemeOptions
} from '@renui/svelte/color-scheme';

export const colorSchemeOptions = {
	storageKey: 'product-color-scheme',
	defaultPreference: 'system'
} satisfies ColorSchemeOptions;

export const colorScheme = createColorScheme(colorSchemeOptions);
```

```svelte
<!-- root layout -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { ColorSchemeScript } from '@renui/svelte/color-scheme';
	import { colorScheme, colorSchemeOptions } from '$lib/color-scheme.svelte';

	onMount(colorScheme.start);
</script>

<ColorSchemeScript {...colorSchemeOptions} />
```

#### Controller contract

| Member                 | Meaning                               |
| ---------------------- | ------------------------------------- |
| `preference`           | Stored: `system` \| `light` \| `dark` |
| `resolved`             | Applied: `light` \| `dark`            |
| `setPreference(value)` | Persist, resolve, apply               |
| `cyclePreference()`    | Advance through choices               |
| `start()`              | Sync; returns idempotent cleanup      |

One controller per app. `start()` is SSR-safe, reference-counted, and removes its media-query listener after the last cleanup.

The app owns selector labels, icons, placement, and localization. Prefer `SegmentedControl` for a few visible choices in settings—not inside a menu role.

#### First paint, SSR, and CSP

`ColorSchemeScript` sets `data-theme` before paint; the controller takes over after mount. Client-only apps need an equivalent static host bootstrap for pre-JS accuracy.

The component emits a small inline script: strict `script-src` must authorize its exact hash. With nonces, render the body from [`createColorSchemeBootScript`](../src/lib/color-scheme/boot.ts) at the CSP boundary—do not enable `unsafe-inline` for convenience.

### `/color-scheme` exports

Full surface of the optional `@renui/svelte/color-scheme` subpath. Pure policy helpers and constants are exported for apps that build a custom selector or validate a stored value without instantiating the controller.

| Symbol                                                                                                                  | Kind             | Use                                                                        |
| ----------------------------------------------------------------------------------------------------------------------- | ---------------- | -------------------------------------------------------------------------- |
| `createColorScheme(options?)`                                                                                           | factory          | Returns a `ColorSchemeController` (table above)                            |
| `ColorSchemeScript`                                                                                                     | Svelte component | Pre-paint resolver; accepts `ColorSchemeOptions` plus optional CSP `nonce` |
| `createColorSchemeBootScript(options)`                                                                                  | function         | Inline script body string for a nonce-gated CSP boundary                   |
| `COLOR_SCHEME_PREFERENCES`, `DEFAULT_COLOR_SCHEME_PREFERENCE`, `DEFAULT_COLOR_SCHEME_STORAGE_KEY`                       | constants        | `['system','light','dark']`, `'system'`, `'ren-color-scheme'`              |
| `parseColorSchemePreference`, `resolveColorScheme`                                                                      | pure helpers     | Validate a stored string; resolve a preference against the OS              |
| `ColorSchemeController`, `ColorSchemeOptions`, `ColorSchemePreference`, `ColorSchemeScriptProps`, `ResolvedColorScheme` | types            | Public type contracts                                                      |

Source: [`color-scheme/index.ts`](../src/lib/color-scheme/index.ts).

### Theming verification

- Brand CSS loads after RenUI styles.
- Every `solid + foreground` pair passes 4.5:1 in light and dark.
- Required indicators, checks, thumbs, focus, and borders pass 3:1 against adjacent colors.
- Brand and status seeds pass with their paired solid foreground.
- System preference tracks the OS; preference persists without flash on SSR navigation/reload.
- Exactly one pre-paint script; selector a11y and localization are app-owned.

---

## 4. Layouts and composition

Components own behavior and accessibility; classes own the composition of a page. Class families and breakpoints: [§5](#5-core-css-reference).

### Choose a structure

| Need                                           | Start with                                                            |
| ---------------------------------------------- | --------------------------------------------------------------------- |
| An app with navigation                         | `AppShell`                                                            |
| A tool that edits, with panels around a canvas | `Workspace` + `Toolbar`                                               |
| A page                                         | `Heading level={1}` + `Card`: the shell spaces them                   |
| Filters beside results                         | `PageSidebar`                                                         |
| A person or a summary beside the record        | `.ren-grid .ren-grid--aside`                                          |
| Fluid cards                                    | `.ren-grid .ren-grid--responsive`, or `--cards` to keep their measure |
| Fixed columns on wide screens                  | `.ren-grid` + `--columns-2-lg` … `--columns-4-lg`                     |
| Fields and buttons in a line                   | `.ren-field-row`                                                      |
| One focused task, such as signing in           | `.ren-centered-layout` + `.ren-centered-card`                         |
| Bounded content without a shell                | `.ren-container`, `--sm` for reading                                  |

### App shell

`AppShell` draws the navigation, its rail, the drawer of a phone, the bar and `<main>` from your data. An item is a link (`label`, `href`, `icon`, `current`, `badge`) or a group (`label`, `icon`, `items`); a group opens in place, or beside the rail.

```svelte
<script lang="ts">
	import FolderIcon from '@lucide/svelte/icons/folder';
	import HouseIcon from '@lucide/svelte/icons/house';
	import { AppShell, SidebarHeader, type NavItem } from '@renui/svelte';
	import { page } from '$app/state';

	const { data, children } = $props();

	const at = (href: string) => ({ href, current: page.url.pathname === href });
	const items = $derived<NavItem[]>([
		{ label: 'Home', icon: HouseIcon, ...at('/') },
		{ label: 'Files', icon: FolderIcon, badge: data.unread, ...at('/files') }
	]);
</script>

<AppShell {items} title={page.data.title}>
	{#snippet header()}
		<SidebarHeader name={data.user.name} description={data.user.role} />
	{/snippet}
	{#snippet actions()}…{/snippet}
	{@render children()}
</AppShell>
```

- The document scrolls, not a box inside the shell: a router restores the position, a phone hides its own bars and a page prints whole. What sticks inside a page counts from `--ren-sticky-top`, where the bar ends.
- `title` names the page in the bar once its `Heading level={1}` has scrolled away.
- `SidebarHeader` is a button when it has `onclick` or is the trigger of a `Dropdown`: the switcher of a company or a branch.
- An account menu is a `Dropdown` with a `Person` on top of its items.
- `onnavigate` hands a pressed link to a router that needs its own call; SvelteKit does not.

### Page

```svelte
<Heading level={1} title="Records" description="Current workspace">
	{#snippet actions()}<Button>Create</Button>{/snippet}
</Heading>

<Table data={rows}>…</Table>
```

`AppShell`, `Dialog` and the side of `PageSidebar` space what they hold. Elsewhere, a `.ren-stack .ren-stack--lg` does. A `Table` is a pane by itself: it needs no `Card` around it. The actions of a row are `Button`s in its last cell, which stays in view when the columns have to scroll.

`Card lit` says what the page is about, with an `eyebrow` over its title: the list, the person or the period in view. One for each page.

### Page with a side

```svelte
<PageSidebar title="Filters" bind:open={filtersOpen}>
	{#snippet sidebar()}
		<Fieldset legend="State">…</Fieldset>
	{/snippet}
	<Table data={rows}>…</Table>
</PageSidebar>
```

It holds both columns. At `64rem` and below the side is a drawer, and the component draws the button that opens it; bind `open` only to close it yourself. To have that button among the actions of the heading, give the side an `id` and point a button of yours at it, which shows only where there is a drawer:

```svelte
<Button popovertarget="filters" class="ren-page-sidebar__open">Filters</Button>
```

### Workspace

The frame of a tool that edits something: a drawing, a map, a document, a film. What is worked on is the stage, and the rest stands around it.

```svelte
<script lang="ts">
	import UndoIcon from '@lucide/svelte/icons/undo-2';
	import {
		Button,
		Divider,
		SegmentedControl,
		Toolbar,
		Workspace,
		WorkspacePanel
	} from '@renui/svelte';

	const { choices } = $props();

	let tool = $state('move');
	let layers = $state(true);
	let width = $state<number>();
</script>

<Workspace>
	{#snippet header()}
		<Toolbar title="Poster" description="Draft 3">…</Toolbar>
		<Toolbar aria-label="Arrange">…</Toolbar>
		<Toolbar aria-label="Share">
			<Button
				size="sm"
				variant="ghost"
				pressed={layers}
				onclick={() => (layers = !layers)}
			>
				Layers
			</Button>
		</Toolbar>
	{/snippet}
	{#snippet tools()}
		<Toolbar orientation="vertical" aria-label="Tools">
			<SegmentedControl
				orientation="vertical"
				options={choices}
				bind:value={tool}
				aria-label="Tool"
			/>
			<Divider />
			<Button size="sm" variant="ghost" icon={UndoIcon} aria-label="Undo" />
		</Toolbar>
	{/snippet}

	<WorkspacePanel
		side="start"
		title="Layers"
		bind:open={layers}
		bind:size={width}
	>
		…
	</WorkspacePanel>
	<canvas></canvas>
	<WorkspacePanel side="end" title="Design">…</WorkspacePanel>

	{#snippet status()}…{/snippet}
</Workspace>
```

- It takes the whole window, and what scrolls is each panel: give it a route without `AppShell`.
- What is not a panel is the stage. It gives way first, down to a width of its own; then the panels do, down to their `min`. `bleed` runs it under everything, up to the edges of the window, and nothing on it moves when a panel does.
- A panel is resized from its edge: with the pointer, with the arrows, Page Up, Page Down, Home and End. A double press gives it back its usual size. Nothing renders while it is dragged; `size` is written when the edge is let go, ready to be saved.
- There is one panel for each side. What shares it goes inside: `Collapse` for sections, `Tabs` for views.
- At `64rem` and below one panel shows at a time, and a bar with their names opens each one; on a phone it is a sheet under the stage. What was open comes back with the room for it.
- The header and the status share what they hold out: the first at the start, the last at the end and the one between them in the middle. A `Toolbar` among the children floats at the foot of the stage.
- A `Toolbar` is one stop for Tab, at the tool that was used last. The arrows reach the rest, whatever group they are in.

### Composition rules

- Prefer a component or a class above before writing the CSS of a page.
- Write what is left with `--ren-*` tokens, in the `<style>` of the page.
- Never reach for a class inside a component: use its props, or a token it reads.
- The [`renweb`](https://github.com/eliaschampi/renweb) showcase has complete pages.

---

## 5. Core CSS reference

The classes an app composes with, in [`layout.css`](../src/lib/styles/layout.css) and [`utilities.css`](../src/lib/styles/utilities.css). Every other class belongs to a component.

### Import and scope

`import '@renui/svelte/styles'` brings `tokens.base.css` and `core.css` (base, layout, utilities). Direct subpaths exist when a build needs control; load tokens first. `base.css` also sets box sizing, the document, headings, links, `<small>`, selection, the focus outline and reduced motion.

### Layout

| Class                                         | Contract                                                                                   |
| --------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `.ren-container`, `--sm`                      | Centered, bounded content with the page's own margins                                      |
| `.ren-centered-layout` > `.ren-centered-card` | One task in the middle of the screen                                                       |
| `.ren-field-row`                              | Fields and buttons on one line, aligned by their controls; fields share the space and wrap |

### Grid contract

Always combine a modifier with `.ren-grid`; alone it does not set `display: grid`.

| Family                     | Behavior                                                                                            |
| -------------------------- | --------------------------------------------------------------------------------------------------- |
| `--responsive`             | Auto-fit from `--ren-grid-responsive-min`; one column at `48rem`                                    |
| `--cards`                  | Auto-fill from `--ren-dashboard-card-grid-min`; cards keep their measure                            |
| `--aside`                  | A wide column and a narrow one: the second, or an `<aside>` that comes first; one column at `64rem` |
| `--columns-{1,2,3,4}`      | Exact count; `2–4` auto-fit at `48rem`, one column at `30rem`                                       |
| `--columns-{2,3,4}-lg`     | Exact count from `64rem` up                                                                         |
| `--gap-{sm,md,lg,xl}`      | Gap from the scale                                                                                  |
| `.ren-grid-item--span-all` | A child over every column                                                                           |

### Utility families

| Concern         | Classes                                                                                                                                                                                            |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Flex            | `.ren-flex`; `--{column,mobile-column,wrap,nowrap,center}`; `--gap-{2xs,xs,sm,md,lg}`; `.ren-flex-item--{auto,grow,shrink,no-shrink}`                                                              |
| Align           | `.ren-align-items--{start,center,end,stretch}`; `.ren-justify--{start,center,between,end}`                                                                                                         |
| Vertical rhythm | `.ren-stack` with `--{2xs,xs,sm,md,lg,xl}`                                                                                                                                                         |
| Spacing         | `--ren-space-3xs` … `--ren-space-6xl` (2, 4, 8, 12, 16, 24, 32… px)                                                                                                                                | Compose from tokens; no other numbers unless a `calc()` of tokens |
| Size            | `.ren-width--{full,tablet-full}`; `.ren-min-width--0`; `.ren-min-w--{sm,lg,xl}`; `.ren-max-w--{sm,4xl,prose,full}`; `.ren-h--full`; `.ren-min-h--screen`                                           |
| Text            | `.ren-text--{xs,sm,lg,xl,2xl,4xl}`; `--{center,right}`; `--{muted,primary,success,warning,danger}`; `.ren-font--{medium,semibold,bold}`; `.ren-line-height--relaxed`; `.ren-text-decoration--none` |
| Overflow        | `.ren-text-ellipsis`, `.ren-text-break`, `.ren-text-pre-line`, `.ren-text-clamp--2`; `.ren-overflow-hidden`; `.ren-sr-only`                                                                        |
| Presentation    | `.ren-border`, `--none`; `.ren-rounded--{md,lg,xl,full}`; `.ren-shadow--sm`; `.ren-bg--{surface,primary}`                                                                                          |
| Display         | `.ren-block`, `.ren-hidden`; `.ren-position--{relative,absolute}`                                                                                                                                  |

The set is small on purpose: it covers what every product repeats. The rest belongs in scoped CSS with `--ren-*` tokens.

### Responsive effects

| Boundary                   | Behavior                                                                                                                                                          |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `64rem`                    | `AppShell` and `PageSidebar` turn their column into a drawer; `Workspace` shows one panel at a time; `--aside` and `mobile-column` collapse; `*-lg` columns start |
| `48rem`                    | `--responsive` is one column; `--columns-2…4` auto-fit                                                                                                            |
| `40rem`, or a fine pointer | Menus, lists and date pickers hang from their trigger; below, they are a sheet at the bottom                                                                      |
| `30rem`                    | `--columns-2…4` are one column                                                                                                                                    |

### CSS compatibility

Do not copy declarations of RenUI into an app: compose the public class, or its token.

---

## 6. Design language

Visual and interaction intent. Structural ownership: [§7 Library design](#7-library-design). Exact tokens: [`tokens.base.css`](../src/lib/styles/tokens.base.css).

### Lumen

Glass and light.

1. **Glass holds.** A still light of the brand lies behind the page, and surfaces are translucent sheets over it, each with a thread of light on its edge and one wide, faint shadow. That light is soft already, so nothing is blurred and a pane costs what a plain color does. What opens over the page, or floats over a picture, is the same glass painted solid.
2. **A place tells what it is for.** A pane holds, a tile is read, a key is pressed and a well takes a value. They look different at rest: a tile is brighter than its pane, a key stands up from it and a well is etched into it. A surface inside another becomes a tile by itself.
3. **What is chosen is lit.** A tab or a segment is a key in the groove that holds it; the current page, a chosen row, a day or a card takes the soft tone.
4. **What moves or tells a state is a bead.** A ring of the tone around a point of light: a radio, a slider, a status, a point of a chart. What is off is hollow, so no state hangs on a color alone.
5. **What is off keeps its ground.** Its words and marks fade; its place does not disappear.
6. **Color has a job.** The brand lights the page and marks its one action and what is chosen; states mark states, always with a word or an icon. The rest is glass and ink. What should stand out, such as a `lit` card, an icon tile or a `gradient` button, catches the light.
7. **Air.** A page, a dialog and a page side space what they hold (`.ren-flow`); a surface pads 24px, 20 on a phone, a medium control is 40px high, 48 under a finger.
8. **One grid.** Every size, gap and radius is a whole pixel at the default size of text, and heights come from one ladder: a medium button matches a labelled medium field in a `.ren-field-row`. In a regular `.ren-flex` it keeps its own height.
9. **One grammar.** Page, section, card, person and row are a mark, a name, a detail and what can be done with it (`styles/identity.css`).
10. **Motion explains.** What opens grows from where it was asked for, and leaves faster than it came. What never stops moving is moved by the compositor alone. With reduced motion, things change at once.

### Surface ladder

| Part        | Is for                                                                | Tokens                                          | At rest                                            |
| ----------- | --------------------------------------------------------------------- | ----------------------------------------------- | -------------------------------------------------- |
| Pane        | Holding: `Card`, `Table`, the navigation                              | `--ren-color-pane`                              | The light of the page comes through; a wide shadow |
| Tile        | Reading: `Fact`, `List`, a card inside another                        | `--ren-color-tile`                              | Brighter than its pane, without a shadow           |
| Key         | Pressing: a `border` button or an unselected `TagOption`              | `--ren-key-bg`                                  | Clear by day, lightly tinted at night              |
| Well        | Typing: a field, the groove of a switcher                             | `--ren-color-surface-inset`, `--ren-etch`       | A trace of the brand, shaded under its upper edge  |
| Solid glass | Opening: `Dialog`, menus, drawers, toasts, the parts of a `Workspace` | `--ren-sheen` over `--ren-color-surface-raised` | Nothing shows through                              |

A `border` button carries its tone along the bottom edge. What stands up from what holds it, such as the arrows of `NumberInput` or a file of `Drive`, takes `--ren-key-shadow`. A `Fieldset` places its legend on a neutral line drawn with `--ren-color-border-strong`. Surfaces and fields have `--ren-color-edge`, the thread of light, as their border. All but the last are translucent, so one token reads on any ground. Where something would show through, as under a column that stays while the rest scrolls or between overlapping avatars, use `--ren-color-surface`, the opaque color of a pane. By day the glass is clear; at night it is smoked and holds the light back, so what is written on it reads.

### Contrast and semantics

- Text: full ink (`--ren-color-text`) on surfaces; muted/light for secondary copy.
- A focused field keeps its depth in dark mode. The border takes the accent and the label uses the stronger tone ink. Everything else has one owner: `base.css` draws the same outline around whatever the keyboard is on. A component only moves it with `outline-offset`, or draws it on the visible part of a hidden input. Do not write another.
- Semantic states pair color with icon or text—never color alone.

Components must not invent `purple`, `teal`, or product names as colors. The public color API is `primary | secondary | success | warning | danger | info` ([§3](#3-theming-and-color-scheme)).

A seed keeps its own lightness and chroma; RenUI measures it to choose the ink on its solid fill and to keep accents readable on every surface. Of the default seeds only amber is bright enough to take a deep ink of its own; the rest take white.

### Geometry — space, type, radius, motion

| Concern        | Tokens                                                                                                                                   | Rule                                                                                                                       |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Spacing        | `--ren-space-2xs` … `--ren-space-6xl` (quarter-rem base); `--ren-surface-pad`                                                            | Compose from tokens; no magic numbers unless a `calc()` of tokens. The pad goes from the edge of a surface to what it says |
| Typography     | Inter + system stack; `--ren-font-size-xs` … `4xl` (12, 13, 14, 16, 18, 22, 28, 36 px)                                                   | The root is the reader's own size, 16px by default; body text is `base`, 14px                                              |
| Radius         | `--ren-radius-control`, `--ren-radius-option`, `--ren-radius-panel`, `--ren-radius-tooltip`, `--ren-surface-radius`, `--ren-radius-full` | Choose by semantic role; do not invent per component                                                                       |
| Motion         | `--ren-duration-fast` … `--ren-duration-slower`, `--ren-duration-spin`, `--ren-motion-scale`                                             | Fast = micro; base = UI; slow = overlays; spin = continuous ~1s; reduced motion collapses the shared dial                  |
| Control UI     | `--ren-transition-control`, `--ren-transition-interactive`                                                                               | Shared color/fill/border/shadow recipe; interactive adds the tokenized transform                                           |
| Easing         | `--ren-easing-default`                                                                                                                   | Primary smooth-decelerate curve                                                                                            |
| Press / lift   | `--ren-interactive-press-scale`, `--ren-interactive-zoom-scale`, `--ren-interactive-lift`                                                | Subtle; never jump; flattened on touch (`hover: none`)                                                                     |
| Surface follow | `--ren-surface-hover` (0 or 1)                                                                                                           | An interactive surface sets 1 on hover or keyboard focus; nested tiles and glyphs move with it, never on their own hover   |

Control heights share one ladder (`--ren-control-height-xs` … `--ren-control-height-xl`), but not every component exposes every step: **Input / Select / Textarea / NumberInput** use `xs…xl`, **Button** `sm…xl`, **Chip** `sm` (+ compact). Match the step the component actually supports. Coordinate Svelte transitions with the `--ren-duration-*` tokens (150 / 220 / 300 ms); RenUI's own JS transitions collapse to zero under reduced motion.

### Interaction patterns

| Pattern     | Expectation                                                                                                                    |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Hover       | A neutral wash over the ground, whatever it is; a field gets deeper; optional 1px lift—never jump (switcher options: ink only) |
| Tint        | Rows and options: neutral `--ren-color-hover` on hover, tone soft/strong for selection                                         |
| Focus       | One outline from `base.css`, ≥ 3:1 in every role and theme; a field and a mark add a soft halo                                 |
| Disabled    | `--ren-opacity-disabled` on what a ground holds, never on the ground, + `pointer-events: none`                                 |
| Loading     | `.ren-spinner`: two panes that pass through one another, in `Loading` and inside a control; block double-submit                |
| Selection   | Marks: solid fill. Switchers: a lit key. Rows, options, cards: the soft tone, and the icon of a row turns on                   |
| Tracks      | `--ren-tone-groove`, a trace of the tone that fills them: `Progress`, `Slider`                                                 |
| States      | `--ren-bead`; hollow when off: `StatusIndicator`                                                                               |
| Overflow    | `.ren-fade`: what scrolls fades where more of it waits. `Tabs` and `SegmentedControl` keep what is chosen in the middle        |
| Destructive | `danger` color; confirm in app logic, not red styling alone                                                                    |
| Overlays    | Top layer; a press outside and Escape close them unless `persistent` or `busy`                                                 |
| Autofill    | Text fields use `.ren-autofill`                                                                                                |

The readout of a chart hangs from the point being read, in the top layer, and is announced as it moves. All the bars are one shape, and so is a line, so the pointer moves one mark and renders nothing else. Line series align by index against the first series; missing values break the curve. Smooth segments stay within adjacent values. Line and bar charts share one signed scale; donut slices stay nonnegative.

Line/area and bar axes measure at most seven evenly spaced label candidates with the actual SVG font. Full labels win over label count: narrow charts first show fewer labels, kept inside the plot, and only a label wider than half the plot ends in `…`, without splitting Unicode code points. `xLabelMaxLength` is an optional hard cap, not a default. Resizing restores labels when space returns; tooltips keep the full labels and all data points remain plotted. Series legends shorten a name only when it exceeds the chart width.

Value axes step on a 1-2-5 ladder no finer than their format prints, so every tick label is exact; thousands use compact notation. The gutter widens to the widest rendered value label instead of clipping it.

### Minimalism checklist

Before shipping a visual change:

1. Can this use an existing token instead of a new one?
2. Does this introduce a second way to do the same thing? (If yes, stop.)
3. Would both products want this by default?
4. Is the default quieter than the custom case?
5. Did you remove something unused while adding something new?

Good minimalism: fewer props, fewer CSS branches, shared sizes. Bad minimalism: removing a11y, contrast, or empty states.

---

## 7. Library design

RenUI is a semantic Svelte 5 system shared by unrelated products—not a business-component collection.

### Principles

1. **Semantic APIs over visual instructions.** Props express intent (`color`, `size`, `selected`, `disabled`, `loading`, `orientation`); tokens decide presentation.
2. **Domain neutrality.** Components understand interaction patterns, never students, inventory, sales, enrollment, products, or cashboxes. Apps map domain state into RenUI semantics.
3. **Tokens are the visual language.** Reusable color, spacing, geometry, shadow, layout sizing, and motion use `var(--ren-...)`. Runtime calculations and media-query syntax are the narrow exceptions.
4. **Composition before configuration.** Combine small components, snippets, and CSS contracts before adding flags or wrappers.
5. **Brand and behavior are separate.** Brand seeds are CSS; user light/dark preference is an optional controller ([§3](#3-theming-and-color-scheme)).
6. **Optional by construction.** Cohesive optional behavior uses subpaths and explicit lifecycle; no provider or import-time global store.
7. **Accessibility is behavior.** Roles, names, keyboard models, focus, disabled/loading state, and cleanup must agree with the interaction.
8. **Calm hierarchy.** Neutral layered surfaces carry structure; semantic colors and motion communicate meaning without decoration becoming policy.

### Decision filter

Before adding code, in order:

1. Useful across unrelated products?
2. Does an existing component, CSS family, action, or utility already solve it?
3. Is the API semantic and domain-neutral?
4. Does it centralize meaningful behavior, accessibility, or visual ownership?
5. Can reusable presentation use existing tokens?
6. Works across light/dark, keyboard/pointer, mobile, SSR, and reduced motion where relevant?
7. Is the public API smaller and more stable than the detail it hides?

If (1) is no → keep it in the consumer. If reusable but not primitive → do not force into `components/`.

### Avoid

- Theme providers or runtime palette editors required by core
- Domain-named props, variants, classes, routes, or services
- Raw reusable palettes and one-off layout constants
- Component-internal selector patches from an application
- Overlays inside clipped parents or controls with mismatched roles
- Public helpers without a concrete consumer contract

### Source layers

```text
consumer application
  → public entry point
    → components / optional capability
      → relative utils, types, config
        → browser platform + peer dependencies
```

```text
src/lib/
├── components/     public Svelte surface
├── color-scheme/   optional preference lifecycle
├── bun/            the compiler and the server of pages, only on Bun
├── utils/          shared internal and pure helpers
├── types/          cross-component public types
├── styles/         tokens, core CSS and the recipes components share
├── drive.ts        Drive helper/type subpath
└── index.ts        root API
```

Internal imports stay relative. Library source never imports `$lib`, `$app`, consumer routes, application state, permissions, endpoints, or persistence.

Audit findings and measured tradeoffs: [2026-10-12 review](./REFACTOR_REVIEW.md).

### Public contract lookup

1. Root/subpath `index.ts` — is the symbol public?
2. Component `types.ts` — shared exported props/types
3. Component `.svelte` — local props, snippets, callbacks, behavior, a11y
4. CSS files — actual token and class behavior

`types.ts` is not exhaustive for every component; some snippets and older contracts stay local. New public components centralize reusable props in `types.ts` and export only supported types via `index.ts`.

### Component boundary

```text
components/Name/
├── Name.svelte
├── Name.css
├── types.ts
└── index.ts
```

The root surface includes historical compositions (dashboard, Drive). Do not use that precedent for new configuration-heavy work under `components/`: reusable non-primitives → future `src/lib/patterns/`; domain workflow → consumer app.

### Ownership

| RenUI owns                                   | Consumer owns                                    |
| -------------------------------------------- | ------------------------------------------------ |
| Domain-neutral interaction and accessibility | Business rules, permissions, routes, persistence |
| Semantic component contracts                 | Domain-to-semantic mapping                       |
| Token graph and reusable CSS composition     | Brand seeds and product-specific pages           |
| Overlays and their placement                 | Product copy and localization                    |
| Optional generic color-scheme lifecycle      | Whether and where to expose a selector           |

An exported helper or class family is a compatibility promise. Prefer semantic props/factories over exposing implementation structure.

### CSS ownership

```text
ren.tokens → ren.base → ren.recipes → ren.components → ren.layout → ren.utilities → consumer CSS
```

- Tokens: reusable visual values
- Core CSS ([§5](#5-core-css-reference)): global reset, shells, layouts, utilities
- Recipes: what a few components share, imported by them
- Component CSS: one plain stylesheet beside each component; its selectors are not public
- Consumer CSS: compose with public tokens; never patch component internals

### State and browser lifecycle

| State                      | Owner                                |
| -------------------------- | ------------------------------------ |
| Local interaction          | Component `$state` / `$derived`      |
| Bindable value             | `$bindable` contract                 |
| Component effect           | `$effect` with cleanup               |
| Optional global preference | Explicit factory/controller instance |
| Business state             | Consumer application                 |

Avoid import-time DOM mutation. Scope and clean up listeners, observers, timers and requests; cancel deferred close callbacks when reopening. Use `$props.id()` for SSR-stable DOM IDs.

What opens beside something shares `utils/overlay.svelte.ts` (a popover: top layer, light dismissal, focus back) and `styles/floating.css` (anchor positioning, the sheet of a phone); what takes the page over shares `utils/modal.svelte.ts`. Every list shares `rovingIndex` for arrows, Home and End. Each component owns its role and focus model. Menus contain menu items; mixed controls need a popover of their own.

---

## 8. Release verification

```bash
bun install
bun run lint
bun run check
bun run test
bun run test:browser
bun run package
bun run size
git diff --check
```

`bun run lint` runs **`bun lint`** on `src` (including `<script>` blocks inside `.svelte`), then checks the format with **`bun fmt`**. Both take their settings from `bunfig.toml`. Use `bun run format` to write the format; `bun run lint:fix` applies the safe fixes. Type and Svelte diagnostics remain on `bun run check`. `bun run test` runs the Vitest + jsdom suite in `tests/` (behavior and regression contracts; add a test with every bug fix) and that of `tests/bun`, where pages are drawn without Svelte and compared with it. A push runs all of this and the browser checks in Chromium, Firefox and WebKit ([`gates.yml`](../.github/workflows/gates.yml)). There, `bun run test:browser look` compares a picture of every component with the fingerprints of `tests/browser/looks.json`; when a look has to change, `--accept` in the container of the workflow writes the new ones. The tests run on the Bun that `packageManager` pins. `check` and `package` need Node 24.22 or later too, because TypeScript 7 reads `.svelte` files through a process of it. Vite and Vitest stay, because apps build the library with Vite.

Before a release, also:

1. Re-measure the [Lightweight Contract](../README.md#lightweight-contract) budgets with `bun run package && bun run size` and `bun pm pack --dry-run`.
2. Dry-run the current codemod on each consumer (`bun scripts/migrate-3.0.mjs <app>`) until it reports no `error:` or `manual:` line, then `svelte-check` the migrated app against the packaged build.
3. Check overlays inside a Dialog, keyboard flows and light/dark mode in a browser; SSR output alone does not cover positioning.
4. Set `version`, commit, run `git tag -a v<version> -m "RenUI <version>"`, then `bun publish`: `prepublishOnly` (lint, check, test) and `prepack` (package, size) rerun the gates. Push with `git push origin main v<version>`, naming the tag, since `--tags` pushes every local tag.
5. Once the version is on npm, install it in each consumer and commit its lockfile.

For a locally linked consumer, package RenUI before checking that app. The [`renweb`](https://github.com/eliaschampi/renweb) showcase consumes the published package and needs no local link. Do not start a duplicate dev server for docs or type-only changes.
