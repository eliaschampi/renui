# RenUI — Consumer Quick Reference

Compact layout & component usage for consumer web projects. Source `types.ts` / `.svelte` files are authoritative for exact props.

---

## 1. Setup

```bash
pnpm add @renui/svelte
```

### Entry points

| Import                                 | Provides                                                           |
| -------------------------------------- | ------------------------------------------------------------------ |
| `@renui/svelte`                        | All components, types, icon registry, locale, formatters, Drive UI |
| `@renui/svelte/styles`                 | Tokens → core (import once at root)                                |
| `@renui/svelte/styles/tokens.base.css` | Token contract only                                                |
| `@renui/svelte/styles/core.css`        | Reset, layout, utilities (no implicit tokens)                      |
| `@renui/svelte/color-scheme`           | Pre-paint script, controller, policy helpers, types                |
| `@renui/svelte/drive`                  | Pure Drive helpers/types (not UI components)                       |

### Root layout

```svelte
<!-- src/routes/+layout.svelte -->
<script lang="ts">
	import '@renui/svelte/styles';
	import '../ren-theme.css';
	const { children } = $props();
</script>

{@render children?.()}
```

### First page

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
			<Button disabled={!name.trim()}>Save</Button>
		</Card>
		<Card title="Status"
			>Use components for behavior, utilities for composition.</Card
		>
	</div>
</div>
```

---

## 2. Theming

### Brand seeds (CSS data)

```css
/* ren-theme.css — load AFTER @renui/svelte/styles */
:root {
	/* Most products override only these two */
	--ren-brand-primary: #7c3aed;
	--ren-brand-secondary: #0f766e;
}
```

### Status seeds

Defaults are OKLCH in [`tokens.base.css`](../src/lib/styles/tokens.base.css). Override only when the product needs a different semantic identity:

```css
:root {
	--ren-status-success: oklch(54% 0.16 158);
	--ren-status-warning: oklch(80% 0.17 80);
	--ren-status-danger: oklch(56% 0.205 24);
	--ren-status-info: oklch(52% 0.15 210);
}
```

Set the seed; RenUI derives accent, solid fill, paired foreground, soft `-bg`, and dark-mode accent. Never reassign derived `--ren-color-*` tokens directly.

Every semantic role has one predictable family:

| Use                         | Token                           |
| --------------------------- | ------------------------------- |
| Border, focus, icon, marker | `--ren-color-{role}`            |
| Filled background           | `--ren-color-{role}-solid`      |
| Content on filled           | `--ren-color-{role}-foreground` |
| Tinted background           | `--ren-color-{role}-bg`         |

Choose brand and status seeds that pass with their semantic foreground. RenUI picks the foreground from the seed: white, or a deep ink of its hue where the seed is bright.

### Migrating older color overrides

Remove direct assignments such as `--ren-color-secondary`, `--ren-color-secondary-solid`, or `--ren-color-secondary-foreground`. Replace them with the owning brand/status seeds above, and keep the theme file after the RenUI import.

Check both themes before adopting:

- Filled text is at least 4.5:1 against every solid.
- Required icons, thumbs, checks and focus rings are at least 3:1.
- Hover/active states do not change to an unpaired background.

`--ren-color-canvas` and `--ren-color-neutral` are the optional page/ink seeds. When overriding them, calibrate both `:root` and `[data-theme='dark']`; base backgrounds and Cards derive from the neutral surface ladder, while the default canvas follows the primary hue at low chroma.

### Color-scheme controller (optional dark/light)

```ts
// $lib/color-scheme.svelte.ts
import {
	createColorScheme,
	type ColorSchemeOptions
} from '@renui/svelte/color-scheme';
export const colorSchemeOptions = {
	storageKey: 'app-scheme',
	defaultPreference: 'system'
} satisfies ColorSchemeOptions;
export const colorScheme = createColorScheme(colorSchemeOptions);
```

```svelte
<script lang="ts">
	import { onMount } from 'svelte';
	import { ColorSchemeScript } from '@renui/svelte/color-scheme';
	import { colorScheme, colorSchemeOptions } from '$lib/color-scheme.svelte';
	onMount(colorScheme.start);
</script>

<ColorSchemeScript {...colorSchemeOptions} />
```

| Member              | Meaning                               |
| ------------------- | ------------------------------------- |
| `preference`        | Stored: `system` \| `light` \| `dark` |
| `resolved`          | Applied: `light` \| `dark`            |
| `setPreference(v)`  | Persist, resolve, apply               |
| `cyclePreference()` | Advance through choices               |
| `start()`           | Sync; returns idempotent cleanup      |

**`/color-scheme` exports:** `createColorScheme` · `ColorSchemeScript` · `createColorSchemeBootScript` · `parseColorSchemePreference` · `resolveColorScheme` · constants (`COLOR_SCHEME_PREFERENCES`, `DEFAULT_COLOR_SCHEME_PREFERENCE`, `DEFAULT_COLOR_SCHEME_STORAGE_KEY`)

One controller per app. CSP: authorize the inline script hash or use `createColorSchemeBootScript` with nonces.

### Key tokens for custom CSS

```css
.my-section {
	gap: var(--ren-space-md); /* spacing: 2xs…6xl */
	border-radius: var(
		--ren-radius-xl
	); /* or --ren-radius-control, --ren-surface-radius */
	box-shadow: var(--ren-shadow-md);
	color: var(
		--ren-color-text
	); /* --ren-color-text-muted, --ren-color-text-light */
	/* On a pane, --ren-color-tile; where nothing may show through, --ren-color-surface. */
	background: var(--ren-color-pane);
	border: 1px solid var(--ren-color-edge); /* the light on the glass */
	/* Prefer shared recipes over raw duration pairs: */
	transition: var(--ren-transition-control);
}

.my-control {
	--ren-control-accent: var(--ren-color-primary);
	min-height: var(--ren-control-height-md); /* xs…xl */
	border-radius: var(--ren-radius-control);
	transition: var(--ren-transition-control);
}
```

Focus needs no CSS: the keyboard gets the outline of RenUI on anything that takes it.

---

## 3. Layout

| Need                                    | Use                                                      |
| --------------------------------------- | -------------------------------------------------------- |
| An app with navigation                  | `AppShell` with `items`; `SidebarHeader` in its `header` |
| A tool that edits, with panels          | `Workspace` with `WorkspacePanel`s and `Toolbar`s        |
| A page                                  | `Heading level={1}` + `Card`: the shell spaces them      |
| What the page is about                  | `Card lit` with an `eyebrow`                             |
| Filters beside content                  | `PageSidebar`                                            |
| A person or a summary beside the record | `.ren-grid .ren-grid--aside`                             |
| Fluid cards                             | `.ren-grid .ren-grid--responsive` or `--cards`           |
| Fixed columns on wide screens           | `.ren-grid .ren-grid--columns-{2,3,4}-lg`                |
| Fields and buttons in a line            | `.ren-field-row`                                         |
| Signing in, one focused task            | `.ren-centered-layout` > `.ren-centered-card`            |
| Bounded width                           | `.ren-container` (+ `--sm`)                              |

Examples of each and the rules: [Guide §4](./GUIDE.md#4-layouts-and-composition). Every class, its modifiers and the breakpoints: [Guide §5](./GUIDE.md#5-core-css-reference).

---

## 4. Component Usage

```ts
import {
	Button,
	Card,
	Dialog,
	Heading,
	Input,
	Select,
	Table
} from '@renui/svelte';
import type { ButtonProps, RenColor, RenSize } from '@renui/svelte';
```

### Semantic scales (shared)

- **color**: `'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info'`
- **size**: per component (`Input` `xs`–`xl`; `Button` `sm`–`xl`; `Select`/`Textarea`/`NumberInput` `sm`–`lg`) — check `types.ts`
- **variant** (Button): `'filled' | 'gradient' | 'border' | 'flat' | 'ghost'`

### Choose between similar components

| Need                                                    | Choose                                                                         |
| ------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Text / numeric / multiline input                        | `Input` / `NumberInput` / `Textarea`                                           |
| One visible exclusive choice                            | `SegmentedControl`; `Radio` when each needs label/description                  |
| Several independent toggles or filters                  | `ToggleGroup`; one standalone toggle → `Button pressed`                        |
| Longer or space-constrained choice                      | `Select`; `RemoteSelect` for server search                                     |
| Submitted boolean vs immediate setting                  | `Checkbox` vs `Switch`                                                         |
| Persistent vs transient feedback                        | `Alert` vs `Toaster` (+ `createToaster`)                                       |
| Navigate vs act                                         | `Button href` vs `Button onclick`                                              |
| Name of a page or section vs a titled surface           | `Heading` vs `Card title`                                                      |
| Structured records vs short rows                        | `Table` vs `List` / `ListItem`; someone → `Person`; names and values → `Facts` |
| Page through results                                    | `Pagination` (`href` for crawlable links)                                      |
| Anchored / pointer / interruptive / explanatory overlay | `Dropdown` / `Context` / `Dialog` / `Tooltip`                                  |
| No data / failure / pending                             | `EmptyState` / `ErrorState` / `Skeleton` or `Loading`                          |
| Conversation                                            | `MessageList` of `Message` rows                                                |

### Actions & Forms

| Component          | Key props                                                                                                                           | Notes                                                                          |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `Button`           | `variant`, native `type`, `color`, `size`, `icon`, `href`, `summary`, `pressed`, `disabled`, `loading`                              | `href` → `<a>`; `summary` → `<summary>` of a `<details>`; icon-only needs name |
| `Input`            | `bind:value`, `label`, `type`, `icon`, `actionIcon` + `onactionclick`, `clearable`, `error`, `hint`                                 | Native input types incl. dates                                                 |
| `NumberInput`      | `bind:value`, `min`, `max`, `step`, `label`, `error`, `hint`                                                                        | No implicit bounds                                                             |
| `Textarea`         | `bind:value`, `label`, `rows`, `maxlength`, `showCount`, `error`, `hint`                                                            | Grows with content where supported                                             |
| `Checkbox`         | `bind:checked`, `label`, `name`, `value`, `indeterminate`                                                                           | Form boolean                                                                   |
| `Radio`            | `bind:group`, `value`, `name`, `label`, `description`, `busy`                                                                       | One in a named native group                                                    |
| `Switch`           | `bind:checked`, `label`, `name`                                                                                                     | Immediate toggle                                                               |
| `Slider`           | `bind:value`, `min`, `max`, `step`, `showValue`, `showTooltip`                                                                      | Range selection                                                                |
| `Select`           | `bind:value`, `options`, `searchable`, `searchMode`, `clearable`, `loading`, `error`, `size`                                        | Client or server search                                                        |
| `RemoteSelect`     | `bind:value`, `bind:selected`, `endpoint`, mappers; optional `minQueryLength`/`debounceMs`/`limit`                                  | Debounced, cancellable search                                                  |
| `SegmentedControl` | `bind:value`, `options`, `fullWidth`, `orientation`, `clearable`                                                                    | One exclusive choice                                                           |
| `ToggleGroup`      | `bind:value` (array), `options`, `size`, `orientation`, `fullWidth`                                                                 | Any number pressed                                                             |
| `FileUpload`       | `bind:files`, `accept`, `multiple`, `maxSize`, `validateFile`                                                                       | Queue + validation + removal                                                   |
| `DatePicker`       | `type` (`'date'` \| `'month'`), `bind:value` or `range` + `bind:start`/`bind:end`, `min`, `max`, `isDateDisabled`, `format`, `name` | `YYYY-MM-DD` or `YYYY-MM`; range submits `start/end`                           |
| `Calendar`         | Same date/month props as `DatePicker`, `weekStart`, `onchange`                                                                      | Inline day or 4×3 month grid                                                   |
| `TimePicker`       | `bind:value`, `name`, `min`, `max`, `step` (seconds), `clearable`, `hint`, `error`                                                  | Native time string such as `09:07`; a clock of the times it takes              |
| `Fieldset`         | `legend`                                                                                                                            | Semantic grouping                                                              |
| `TagOption`        | `label`, `color`, `selected`, `onclick`                                                                                             | Compact tag choice                                                             |

### Surfaces & Feedback

| Component                     | Key props                                                                                                                                                    | Notes                                                       |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------- |
| `Card`                        | `title`, `eyebrow`, `description`, `icon`, `color`, `lit`, `spaced`, `href`, `onclick`, `selected`, `image`; snippets `actions`, `header`, `footer`, `media` | Surface; pressed anywhere with `href`/`onclick`             |
| `Alert`                       | `color`, `title`, `closable`, `bind:active`, `onclose`                                                                                                       | Persistent inline message                                   |
| `Toaster` + `createToaster()` | `toaster`, `placement`; `toaster.show({ title, message, color, duration })`                                                                                  | Transient, top layer, live region                           |
| `Notification`                | `color`, `title`, `message`, `duration`                                                                                                                      | Rendered in place (Toaster uses it)                         |
| `Chip`                        | `color`, `size`, `icon`, `closable`, `closeLabel`, `onclick`, `onclose`                                                                                      | Label / status / token                                      |
| `Collapse`                    | `title`, `bind:open`, `name`, `color`, `size`, `ontoggle`                                                                                                    | `<details>`; one open per `name`                            |
| `Divider`                     | `label`, `align`, `orientation`, `variant`, `spacing`                                                                                                        | `<hr>` when plain                                           |
| `EmptyState`                  | `title`, `description`, `icon`, `image`; snippet `actions`                                                                                                   | No-content guidance                                         |
| `ErrorState`                  | `status`, `message`, `homeHref`                                                                                                                              | HTTP error recovery page                                    |
| `Loading` / `Skeleton`        | `text`, `size` / `shape`, `width`, `height`, `lines`                                                                                                         | Unknown vs known layout while pending                       |
| `Progress`                    | `value`, `indeterminate`, `animated`, `showLabel`                                                                                                            | Determinate / indeterminate; `animated` runs bands along it |
| `Tooltip`                     | `text` or `content`, `placement`, `color`, `delay`                                                                                                           | Describes its focusable child                               |

### Data & Dashboard

| Component                          | Key props                                                                                                               | Notes                                                                                             |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `Table`                            | `data`, `rowKey`, `search`, `selectable`, `pagination`, `layout`, `loading`; snippets `thead`, `row`, `tfoot`           | Embeds `Pagination`; `<small>` in a cell is its detail; the buttons of the last cell stay in view |
| `Pagination`                       | `bind:page`, `pages`, `siblings`, `href`, `compact`, `onpagechange`                                                     | `href` → crawlable `rel` links                                                                    |
| `List` / `ListHeader` / `ListItem` | `color`, `size`, `maxHeight`; item `title`, `description`, `href`/`onclick`, `selected`; snippets `leading`, `trailing` | `<ul>`/`<li>`; stretched target                                                                   |
| `Person`                           | `name`, `description`, `src`, `size`, `color`, `href`; snippet `trailing`                                               | Someone, in a row, a cell or a menu                                                               |
| `Facts` / `Fact`                   | list `min`; item `label`, `value`, `icon`, `color`                                                                      | Names and values, a `<dl>`                                                                        |
| `StatCard`                         | `title`, `value`, `icon`, `color`, `description`, `href`                                                                | One metric                                                                                        |
| `DashboardChart`                   | `series`, `color`, `valueFormat`                                                                                        | Formats with the locale currency                                                                  |
| `DashboardBarChart`                | `data`, `color`, `valueFormat`                                                                                          | Single-series bars                                                                                |
| `DashboardDonutChart`              | `data`, `centerLabel`, `centerValue`, `valueFormat`                                                                     | Ring + legend                                                                                     |
| `Message` / `MessageList`          | `align`, `variant`, `color`, `name`, `time`, `grouped`; list `busy`, `loading`, `onloadmore`                            | Chat rows; transcript pinned to latest                                                            |

### Navigation & Layout

| Component        | Key props / snippets                                                                      | Notes                                    |
| ---------------- | ----------------------------------------------------------------------------------------- | ---------------------------------------- |
| `AppShell`       | `items`, `title`, `bind:rail`, `onnavigate`; snippets `header`, `actions`                 | Navigation, rail, drawer, bar, `<main>`  |
| `SidebarHeader`  | `name`, `description`, `src`, `cover`, `trailing`; `onclick` or the props of a `Dropdown` | Who the app is open as; a switcher       |
| `Heading`        | `title`, `level`, `description`, `icon`, `color`, `size`; snippet `actions`               | Name of a page or a section              |
| `PageSidebar`    | `title`, `icon`, `id`, `bind:open`; snippets `sidebar`, `children`                        | Side column; a drawer at `64rem`         |
| `Tabs`           | `tabs`, `bind:value`, `color`, `orientation`; `Tab.content` panels                        | Managed panels stay mounted              |
| `Workspace`      | `bleed`; snippets `header`, `tools`, `status`, `children`                                 | The window of an editing tool            |
| `WorkspacePanel` | `side`, `title`, `bind:open`, `bind:size`, `min`, `max`; snippets `actions`, `children`   | One for each side; resized from its edge |
| `Toolbar`        | `title`, `description`, `orientation`                                                     | One tab stop, walked with the arrows     |

### Overlays & Menus

| Component                   | Key props                                                              | Notes                                 |
| --------------------------- | ---------------------------------------------------------------------- | ------------------------------------- |
| `Dialog`                    | `bind:open`, `title`, `size`, `persistent`, `busy`; snippet `footer`   | `<dialog>`; put actions in `footer`   |
| `Dropdown` / `DropdownItem` | `bind:open`, `placement`, `size`; `triggerContent` or `trigger(props)` | Spread `props` on a native `<button>` |
| `Context` / `ContextItem`   | programmatic open, `size`                                              | Pointer/row context menu              |

`Dropdown` and `Context` are menus — keep menu roles and keyboard behavior.

### Identity & Foundations

| Component         | Key props                                                                           |
| ----------------- | ----------------------------------------------------------------------------------- |
| `Avatar`          | `name`, `src`, `alt`, `size`, `color`; icon as children                             |
| `AvatarGroup`     | `items` (`{ name, src }`), `max`, `total`, `size`                                   |
| `AvatarPicker`    | `options`, `bind:value`, `name`                                                     |
| `Icon`            | `icon` (Lucide component or registered name), `size`, `color`                       |
| `IconTile`        | `icon`, `color`, `size`                                                             |
| `StatusIndicator` | `status`, `pulse`, `tooltip`                                                        |
| `Image`           | `src`, `alt`, `width`, `height`, `ratio`, `fit`, `fetchpriority`, `srcset`, `sizes` |

### Drive workspace

| Component           | Use                      |
| ------------------- | ------------------------ |
| `DriveFileCard`     | File card display        |
| `DriveFileGrid`     | Grid view of files       |
| `DriveFileList`     | List view of files       |
| `DriveFilePreview`  | File preview panel       |
| `DriveFileUploader` | Upload dialog            |
| `DriveSidebar`      | Drive navigation sidebar |

Persistence/endpoints stay in the app. Pure helpers, types and `renDriveEs`: `import { ... } from '@renui/svelte/drive'`.

### Shared helpers & types

```ts
import {
	formatDate,
	formatNumber,
	getInitials,
	renEs,
	registerIcons,
	setRenLocale
} from '@renui/svelte';
import { renIcons } from '@renui/svelte/icons'; // only for string icon names
import type {
	IconComponent,
	IconSource,
	RenColor,
	RenChoiceOption,
	RenLocaleOptions
} from '@renui/svelte';
```

| Export                                      | Use                                                                    |
| ------------------------------------------- | ---------------------------------------------------------------------- |
| `setRenLocale`, `renEs`, `renEn`            | Built-in copy + `Intl` locale, currency and time zone (root layout)    |
| `formatNumber`, `formatDate`, `getInitials` | Cached, pure helpers — replace app copies of currency/initials helpers |
| `registerIcons`, `getIcon`, `hasIcon`       | Opt-in string icon registry (empty by default)                         |

Prefer deep Lucide imports (`import Search from '@lucide/svelte/icons/search'`) on public pages; register `renIcons` only in layouts that render icon names from data.

---

## 5. Behavioral checks

- Read `.svelte` when snippets/callbacks matter; several are local, not in exported `*Props`.
- Built-in copy is English until `setRenLocale` runs; explicit label props always win.
- String icon names render nothing until registered; pass components where possible.
- A pressable `Card` may hold `actions`; its other content is part of the link, so put no controls there.
- `ListItem` with `href`/`onclick` uses a stretched target, so `trailing` actions stay real siblings.
- Supply `Table.rowKey` when records lack stable `id` or `key`.
- Create one `createToaster()` per app in client code; call `show()` from handlers, render one `<Toaster>`.
- `MessageList` needs a height; pass `busy` while a reply streams and `loading` while history loads.
- Icon-only controls need an accessible name; decorative nested icons do not.
- `Dropdown`/`Context` are menus, not generic popovers — keep menu roles.
- One `ColorSchemeScript` + one controller instance per app.

---

## 6. Rules of thumb

0. Preserve the shared visual language: compose existing utilities and semantic surface/border tokens before adding application CSS.
1. Use `var(--ren-*)` tokens for color, spacing, radius, shadow, motion — never raw values.
2. Compose with layout classes before writing custom CSS.
3. Components own behavior/a11y; CSS classes own page composition.
4. What opens over the page is in the top layer: no `overflow` clips it and no `z-index` covers it.
5. Brand seeds are CSS; light/dark is an optional controller — keep them separate.
6. Don't target component selectors or redefine derived `--ren-color-*` tokens.
7. Semantic APIs: `tone`, `color`, `size`, `variant`, `disabled`, `loading` — not visual instructions.
8. Domain-neutral: components never know about your business entities.
