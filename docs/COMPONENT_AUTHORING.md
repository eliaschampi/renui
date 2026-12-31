# Component Authoring Guide

How to add or change RenUI components so the library stays **beautiful, minimal, consistent, and professional**.

Read with: [GUIDE.md](./GUIDE.md) · [COMPONENTS.md](./COMPONENTS.md) · root [AGENTS.md](../AGENTS.md)

---

## 1. Before You Build

Run the [decision filter in GUIDE §7](./GUIDE.md#7-library-design) first: useful across products, already covered, semantic and domain-neutral, centralizes behavior, tokenizable, works across modes, smaller API than the detail it hides.

Then, for authoring specifically:

- Compose `Button`, `Icon`, `Card`, `Input`, etc. before adding a new primitive.
- Reusable but not primitive → do not force into `components/`; promote to a future `src/lib/patterns/` component layer only when proven in both products.
- If you cannot name every prop without product vocabulary, redesign the API.

---

## 2. Directory Skeleton

```txt
src/lib/components/MyComponent/
  MyComponent.svelte   # implementation
  MyComponent.css      # its styles, plain CSS
  types.ts             # public props & related types
  index.ts             # re-exports
```

Then wire the public API in `src/lib/index.ts` (component + types).

### `index.ts` template

```ts
export { default as MyComponent } from './MyComponent.svelte';
export type { MyComponentProps } from './types';
```

### `types.ts` template

```ts
import type { RenColor, RenControlSize } from '../config';

export interface MyComponentProps {
	/** Semantic color */
	color?: RenColor;
	/** Size on the shared scale */
	size?: RenControlSize;
	/** Visual style of this component */
	variant?: 'default' | 'soft' | 'outline';
	disabled?: boolean;
	loading?: boolean;
	/** Accessible name when needed */
	'aria-label'?: string;
	class?: string;
}
```

Use size aliases from `config.ts` intentionally:

| Alias             | Typical use                  |
| ----------------- | ---------------------------- |
| `RenSize`         | Full ladder                  |
| `RenCompactSize`  | `sm` \| `md` (chips)         |
| `RenControlSize`  | `sm` \| `md` \| `lg` (forms) |
| `RenDisplaySize`  | `sm`…`xl` (buttons)          |
| `RenExtendedSize` | `xs`…`xl` (inputs)           |

---

## 3. Svelte 5 Implementation Pattern

```svelte
<script module lang="ts">
	import * as en from '../../i18n/en';

	// English defaults this component renders; tree-shaking keeps only these keys.
	const COPY = { close: en.close };
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import X from '@lucide/svelte/icons/x'; // fixed icons: deep import, never a string
	import { useRenLocale } from '../../i18n';
	import type { MyComponentProps } from './types';

	interface Props extends MyComponentProps {
		children?: Snippet;
	}

	let {
		color = 'primary',
		size = 'md',
		variant = 'default',
		disabled = false,
		'aria-label': ariaLabel,
		class: className = '',
		children
	}: Props = $props();

	const i18n = useRenLocale(COPY); // read i18n.t.* in markup or $derived
</script>

<div
	class={[
		'ren-my-component',
		`ren-my-component--${variant}`,
		`ren-my-component--${size}`,
		disabled && 'ren-my-component--disabled',
		className
	]}
	style:--ren-control-accent="var(--ren-color-{color})"
	aria-label={ariaLabel || undefined}
	aria-disabled={disabled || undefined}
>
	{@render children?.()}
	<button type="button" aria-label={i18n.t.close}>
		<X class="ren-icon" />
	</button>
</div>
```

### `.css` template

```css
@layer ren.tokens, ren.base, ren.recipes, ren.components, ren.layout, ren.utilities;

@layer ren.components {
	.ren-my-component {
		/* tokens only; the accent arrives through --ren-control-accent */
		border-radius: var(--ren-radius-control);
		transition: var(--ren-transition-control);
	}
}
```

### Rules of thumb

| Do                                                             | Don't                                       |
| -------------------------------------------------------------- | ------------------------------------------- |
| `$props()`, `$state`, `$derived`, `$bindable`                  | Svelte 4 `export let` / stores for new code |
| Relative imports (`../Icon/Icon.svelte`, `../../utils/roving`) | `$lib`, `$app`                              |
| BEM `ren-*` classes, each of its own component                 | `<style>`, `:global()`, bare elements       |
| `class: className` rename                                      | Clash with JS reserved `class`              |
| Snippets for slots                                             | Legacy `$$slots`                            |
| `class={[...]}` arrays/objects                                 | `.filter(Boolean).join(' ')` builders       |
| One `style:--ren-control-accent` from `color`                  | Six `.ren-x--{color}` modifier blocks       |
| Lowercase callbacks (`onrowclick`)                             | Hyphenated callbacks (`onrow-click`)        |
| Deep Lucide imports for fixed icons                            | String icon names inside the library        |
| Copy from `useRenLocale(COPY)`                                 | Hardcoded English or Spanish defaults       |
| Token CSS variables                                            | Hardcoded `px` colors / one-off fonts       |

---

## 4. Prop Naming Contract

### Preferred semantic props

```ts
color?: RenColor;
size?: ...;
variant?: string;      // visual style
orientation?: 'horizontal' | 'vertical';
clearable?: boolean;
selected?: boolean;
disabled?: boolean;
loading?: boolean;
open?: boolean;        // bindable for overlays
value?: ...;           // bindable for inputs
placeholder?: string;
label?: string;
'aria-label'?: string;
class?: string;
```

### Events

Use Svelte 5 callback props:

```ts
onclick?: (event: MouseEvent) => void;
onclose?: () => void;
oninput?: (event: Event) => void;
```

### Visual style vs native type

| Need                            | Prop                                     |
| ------------------------------- | ---------------------------------------- |
| filled / outline / ghost        | `variant`                                |
| HTML button type                | `type?: 'button' \| 'submit' \| 'reset'` |
| HTML input type                 | `type?: 'text' \| 'email' \| ...`        |
| Semantic status for Alert/Toast | Prefer `color` over `type`               |

`Button` follows this contract: `variant` selects the visual treatment and `type` preserves the native HTML meaning.

---

## 5. CSS Authoring

### BEM

```css
.ren-my-component {
}
.ren-my-component--selected {
}
.ren-my-component__title {
}
```

### Tokens only

```css
/* good */
background: var(--ren-color-surface);
box-shadow: var(--ren-shadow-md);
padding: var(--ren-space-md);
color: var(--ren-color-text);

/* bad */
background: #f3f7fc;
box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
padding: 13px;
color: #0b1220;
```

### Dynamic color via CSS variables

Use `.ren-tone` plus `.ren-tone--{color}` from the semantic `color` prop (see Button). The base recipe owns accent, solid, foreground, soft, strong, ink, halo, groove, bead and glow roles. Reapply `.ren-tone` on a nested element that changes accent so its derived roles resolve locally.

### Background/foreground contract

When a component owns a filled chromatic surface, bind both
`--ren-color-{role}-solid` and its paired `--ren-color-{role}-foreground`.
Keep accent for text, icons, the edge of a field in use and indicators.

Rules:

- Foreground belongs to the effective background, never to light/dark mode alone.
- Do not change a solid fill after resolving foreground unless every resulting background is validated.
- Do not force black/white as functional content. Pairing belongs to public seeds and semantic tokens; decorative neutral effects may consume the corresponding neutral token.
- Preserve established soft-surface recipes unless a measured defect requires a shared contract.
- Text on a background must pass 4.5:1. Functional icons, checks, thumbs and focus must pass 3:1.

### Motion

Prefer the shared control micro-transition. Append `transform` only when the interaction actually lifts or scales:

```css
/* good — shared control micro-motion */
transition: var(--ren-transition-control);

/* good — when lift/press is needed */
transition:
	var(--ren-transition-control),
	transform var(--ren-duration-fast) var(--ren-easing-default);

/* bad — invents a second timing ladder per component */
transition:
	background-color var(--ren-duration-base) var(--ren-easing-default),
	box-shadow var(--ren-duration-base) var(--ren-easing-default);
```

### Where CSS lives

The CSS of RenUI is plain CSS. It works with the HTML of any framework, or of none, and no compiler guards its selectors, so these rules do. `tests/css.test.ts` holds what a selector says, and `tests/browser` what comes of it, with the sheets in either order:

- **One sheet per component**: `Name.css` beside `Name.svelte`, the only file that imports it, after its other imports. What a few components share is a recipe of `styles/`, imported by each of them; what every page needs is in `base.css`.
- **Layers.** A sheet starts with the line that orders the six layers, since any of them may load first. Its rules go in `ren.components`, those of a recipe in `ren.recipes`.
- **Names.** Every rule starts from a class of its own block: `ren-name`, `ren-name__part`, `ren-name--state`. A part that has a style has a class. A bare element is reached only as a direct child (`.ren-name__row > td`), never anywhere below: what the app puts inside is not yours. When a rule must go that deep, it weighs nothing, so whatever is there has the last word: `:where(.ren-name) :where(a)`.
- **No ties.** Two sheets never decide the same property of the same element with the same weight, because then the one that loads last wins, and that changes with the bundle. To change a component you hold, set a custom property it reads. When there is none, add weight on purpose: `.ren-name > .ren-button`.
- Never import CSS from an `index.ts` barrel: with `sideEffects: ["**/*.css"]`, bundlers skip re-export-only modules and their CSS. Never depend on `layout.css` or `utilities.css`: pages may not load them.

### Responsive

Prefer layout tokens (`--ren-layout-*`, breakpoints already used in `core.css`) over ad-hoc media queries that redefine the design system.

### Speed

A rule costs whenever the page changes, not only where it matches, and a page may hold a hundred rows with a menu each. [`scripts/benchmark.mjs`](./BENCHMARK.md#reproduce) times a change to a shared recipe against another checkout. These are the rules it has taught:

- Ask `:has()` of the smallest element that can answer. Asked of a whole table, a menu that opened in one cell restyled every row and took twice as long; asked of the cell, it does not.
- What is closed has no anchor, no place and no `::backdrop`. A surface gets them with its content (`.ren-floating:not(:empty)`), a tooltip when it is first asked for.
- End a selector in one plain class or element. The browser tries `* + *`, or a list such as `:is(.a, .b)`, on every element that comes or goes.
- Keep `:root:has()` and `body:has()` inside the media query that needs them.
- What never stops moving changes only `translate`, `scale`, `rotate`, `transform` and `opacity`, which the compositor moves alone. A shimmer on `background-position` kept the main thread painting every picture that had not arrived, on screen or not.
- No `backdrop-filter`: the graphics card pays for it in every frame that moves. Glass is a translucent color over a light that is soft already.
- What follows the pointer is one style of one element, not a render: the edge of a panel, the readout of a chart.
- Leave `autofocus` out of what mounts closed: each one takes the focus and forces a layout. `onshown` of the overlay helpers is the moment for it.

---

## 6. Accessibility Checklist

Interactive components must cover what applies:

- [ ] Keyboard operable (Enter/Space/Arrows/Escape as relevant)
- [ ] Visible focus: the outline of `base.css`, not one of its own
- [ ] `aria-label` / `aria-labelledby` when text is absent
- [ ] `aria-expanded` / `aria-controls` for disclosure & menus
- [ ] `aria-invalid` + described-by message for form errors
- [ ] `disabled` / `aria-disabled` + no silent click-through
- [ ] What opens over the page returns the focus when it closes
- [ ] Loading state announced or button disabled while loading

---

## 7. Overlay Components

The browser owns the hard parts: the top layer, light dismissal, Escape, focus and placement. Two helpers tie them to component state.

1. **Beside something** (menu, list, picker): `createOverlay` from `utils/overlay.svelte.ts` on a `popover`, with the class `.ren-floating` of `styles/floating.css`, which places it against its `.ren-anchor` and turns it into a sheet on a phone.
2. **Over everything** (dialog, drawer): `createModal` from `utils/modal.svelte.ts` on a `<dialog>`.
3. Render the content while `mounted`: it is in the page only when open, and stays until the exit transition ends.
4. Entrances and exits are CSS (`@starting-style`, `transition-behavior: allow-discrete`). No timers, and no listeners for scroll or resize.
5. Lists navigate with `rovingIndex` from `utils/roving.ts`.

Check that a surface works inside a `Dialog`, closes with Escape one level at a time and gives the focus back. `tests/browser` covers this in Chromium; jsdom has no top layer.

---

## 8. Forms Family

Forms and interactive peers should feel like one system:

| Concern    | Approach                                                                                             |
| ---------- | ---------------------------------------------------------------------------------------------------- |
| Heights    | `--ren-control-height-xs` … `--ren-control-height-xl`                                                |
| Radius     | `--ren-radius-control`                                                                               |
| Ground     | `--ren-color-surface-inset` with `--ren-etch`, deeper on hover, and `--ren-color-edge` as its border |
| Accent     | `.ren-tone` with `--ren-control-accent` on the control root: soft, strong and ink roles              |
| Focus      | A field fills with light, with its accent around it; the rest gets the outline of `base.css`         |
| Disabled   | `--ren-opacity-disabled` on the content, never on the ground, + `pointer-events: none`               |
| Motion     | `--ren-transition-control` (+ `transform` only when lift/press is used)                              |
| Labels     | The control writes the `name` that `Field` hands it inside its well, with a `*` for `required`       |
| Validation | `error?: FieldError` (`true` or a message) plus `hint`; wrap the control in the internal `Field`     |

Put a new control **side by side with `Input`** at the sizes it supports and match its height, padding and type.

### Shared visual recipes (copy peers — do not fork)

One role → one CSS recipe. Match the nearest peer; do not invent a second shell, spinner, or tile.

| Role                          | Peers                                             | Owner                                                                  |
| ----------------------------- | ------------------------------------------------- | ---------------------------------------------------------------------- |
| Name, detail and actions      | Heading, Card, Person, ListItem, FileUpload       | `styles/identity.css`: `.ren-identity` and its sizes                   |
| Field shell                   | Input, NumberInput, Select, Textarea, pickers     | `Field/Field.svelte`; `formProxy` where the control shows another text |
| Choice                        | Checkbox, Radio, Switch                           | `styles/choice.css`                                                    |
| Switcher                      | Tabs, SegmentedControl, ToggleGroup               | `styles/switcher.css`: a groove, a lit key that slides                 |
| Row that leads somewhere      | ListItem, the navigation of AppShell              | `styles/row.css`; the arrows with `walkRows` of `utils/roving.ts`      |
| Several tools, one tab stop   | Toolbar                                           | `walkTools` of `utils/roving.ts`                                       |
| What scrolls past its edge    | Switchers, Dialog, TimePicker, Toolbar, Workspace | `styles/fade.css`: `.ren-fade`                                         |
| Mark of a value or a state    | Slider, StatusIndicator, TagOption                | `--ren-bead` of `.ren-tone`                                            |
| What opens beside something   | Dropdown, Context, Select, pickers                | `styles/floating.css`: `.ren-floating`                                 |
| Row to choose                 | DropdownItem, Select, TagOption                   | `styles/option.css`: `.ren-option`                                     |
| Drawer                        | AppShell, PageSidebar                             | `styles/drawer.css`                                                    |
| Disclosure                    | Collapse, groups of AppShell                      | `styles/disclosure.css`                                                |
| Pending content               | Skeleton, Table                                   | `styles/skeleton.css`; the region that loads carries `aria-busy`       |
| Spinner                       | Loading, Button, Select, Table                    | `.ren-spinner` of `base.css`, sized with `--ren-spinner-size`          |
| Row tint                      | Menu items, options, list and table rows          | `--ren-color-hover` under the pointer; `--ren-tone-soft` when selected |
| Marks of RenUI's own controls | Chevrons, checks, crosses                         | A path in `Icon/Glyph.svelte`                                          |

Surface roles: [GUIDE §6](./GUIDE.md#6-design-language).

---

## 9. Content Defaults

- Every user-visible or `aria-*` default comes from `i18n/en.ts` (+ `es.ts`, `types.ts` keep parity); explicit props override it.
- No product copy in primitives; apps localize through `setRenLocale`.
- Avoid hard-coded asset paths like `/assets/images/...` — accept full URLs or leave image slots to the consumer.

---

## 10. Pre-merge checklist

For every touched component:

- [ ] `Component.svelte` + `Component.css` + `types.ts` + `index.ts`
- [ ] `types.ts` complete and exported; root `src/lib/index.ts` updated if public
- [ ] Props (`color` / `size` / `variant` / state booleans) match peers
- [ ] No domain words in prop unions, classes, or defaults
- [ ] Tokens only—no raw hex, rgba, or magic numbers
- [ ] Defaults from the i18n dictionaries (English + Spanish parity)
- [ ] Interactive → keyboard operable + accessible name
- [ ] Every filled chromatic surface uses its paired solid foreground
- [ ] Text ≥ 4.5:1; required non-text indicators and focus ≥ 3:1
- [ ] Told apart from its neighbours on the page, on a pane and on a `lit` card, in both themes, without counting on its edge
- [ ] Solid if it opens over the page or floats on a stage: `--ren-sheen` over `--ren-color-surface-raised`
- [ ] In forced colors, what is on is still told from what is off
- [ ] Overlay → `createOverlay` or `createModal`, with a case in `tests/browser`
- [ ] A page in `tests/gallery`, which is compared with the last look, and with the same page drawn on Bun
- [ ] Visual: light theme, and dark seeds if colors touched
- [ ] `bun run check` clean
- [ ] `bun run package` clean, and `bun run size` within budget

Release command sequence: [GUIDE §8](./GUIDE.md#8-release-verification).

---

## 11. Quality Rubric (score before merge)

Rate 1–5. Ship only if each ≥ 4.

| Dimension       | 5 means                                            |
| --------------- | -------------------------------------------------- |
| **Beauty**      | Lumen surfaces; no visual noise; aligns with peers |
| **Minimalism**  | Smallest API that solves the job                   |
| **Consistency** | Props, sizes, tokens, BEM match the system         |
| **Reuse**       | Works in any product without domain forks          |
| **A11y**        | Keyboard + SR + focus are correct                  |
| **Code**        | Typed, Runes, relative imports, no hacks           |

---

## 12. Reference Components (copy these patterns)

| Need                       | Look at                                |
| -------------------------- | -------------------------------------- |
| Action control + loading   | `Button`                               |
| Text field + validation UI | `Input`                                |
| Modal                      | `Dialog`                               |
| Floating menu              | `Dropdown`, `Context`                  |
| Async options              | `Select` / `RemoteSelect`              |
| Shared config              | `config.ts`                            |
| App and page layout        | `AppShell`, `PageSidebar`, `Workspace` |
| Token seeds                | `tokens.base.css` header comments      |

---

## 13. Anti-Patterns to Reject in Review

[Avoid](./GUIDE.md#7-library-design) in GUIDE §7 lists the structural anti-patterns (domain names, raw palettes, component-selector patches, public helpers without a consumer). In review also reject:

1. New component without `types.ts` / `index.ts`
2. Silent a11y regressions (icon-only control with no accessible name)
3. Scope-creep refactors unrelated to the task
4. Exporting internal helpers as public API without a consumer contract
5. Filled surface using accent without its paired solid foreground
6. Theme-only black/white foreground rules or per-role corrective percentages
