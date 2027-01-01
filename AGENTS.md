# RenUI Agent Instructions

Lightweight, bilingual (English + Spanish) Svelte 5 component library; shared source of truth for Coedula, Aeduca, and Faztore.

## Documentation Routing

Progressive disclosure—do not load the entire repository:

1. Read [`docs/AGENT_GUIDE.md`](./docs/AGENT_GUIDE.md).
2. Open **one** [Guide](./docs/GUIDE.md) section, [Components](./docs/COMPONENTS.md), **or** [Component authoring](./docs/COMPONENT_AUTHORING.md).
3. Inspect the exact `types.ts`, `index.ts`, component, or stylesheet involved.

Documentation explains intent; exports, TypeScript contracts, component source, and styles remain authoritative. Hub: [`docs/README.md`](./docs/README.md).

## Non-Negotiable Rules

1. Svelte 5 Runes only: `$state`, `$derived`, `$props`, `$effect`, `$bindable`.
2. Domain-neutral components—never education, inventory, sales, student, product, enrollment, or cashbox concepts in core.
3. `var(--ren-...)` tokens for color, spacing, radius, shadow, layout sizing, and motion.
4. No Tailwind, Bootstrap, inline colors, raw design palettes, or one-off CSS frameworks.
5. Internal imports relative only—no `$lib` or `$app` inside the package.
6. Semantic APIs: `tone`, `color`, `size`, `variant`, `orientation`, `clearable`, `selected`, `disabled`, `loading`, `aria-*`.
7. What opens over the page lives in the top layer (`popover`, `<dialog>`) through `utils/overlay.svelte.ts` and `utils/modal.svelte.ts`, placed by anchor positioning, and keeps keyboard and focus behavior. No portals and no z-index scale.
8. Reusable non-primitives → future `src/lib/patterns/`; not `src/lib/components/`. There is no stylesheet of patterns: what apps repeat becomes a component, the rest stays theirs.
9. Weight is a feature: fixed icons deep-import `@lucide/svelte/icons/<name>` (never string names inside the library), and the marks of RenUI's own controls are paths in `Icon/Glyph.svelte`; `bun run package && bun run size` before merging.
10. User-visible and `aria-*` defaults come from `src/lib/i18n` (`import * as en` + module `COPY`, `useRenLocale`); keep `en.ts`, `es.ts` and `types.ts` in parity.
11. A component's CSS is plain CSS in `Name.css`, beside the `Name.svelte` that imports it (layer `ren.components`), plus `base.css` and the shared recipes of `styles/` (layer `ren.recipes`). No `<style>`, no `:global()`, and no import from an `index.ts` barrel, which bundlers drop with its CSS. Every rule starts from a class of its own component, and no two sheets may tie: their order must not matter. Never depend on `utilities.css`. Rules: [Component authoring §5](./docs/COMPONENT_AUTHORING.md#where-css-lives).
12. The platform before JavaScript: what CSS or HTML does within [Baseline 2026](./README.md#browser-support) gets no script, no polyfill and no fallback.
13. A component draws the same on [Bun](./docs/BUN.md) as in Svelte. One that is useless without script says so with `export const client = true`, and its page in `tests/gallery` shows how it looks.

## Library Layers

| Path                                                                                                             | Role                                                                                                                                 |
| ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `src/lib/components`                                                                                             | Public Svelte surface; new entries must be primitive and reusable                                                                    |
| `src/lib/styles/tokens.base.css`                                                                                 | Default token contract and product identity (lavender primary, graphite secondary, canvas and ink of the brand; curated OKLCH seeds) |
| `src/lib/styles/base.css`                                                                                        | Reset, focus and control contracts, recipes every page needs (spinner, icon, sr-only); `core.css` = base + layout + utilities        |
| `src/lib/styles/{charts,choice,disclosure,drawer,fade,field,floating,identity,option,row,skeleton,switcher}.css` | Recipes a few components share; imported by those components, layer `ren.recipes`                                                    |
| `src/lib/i18n`                                                                                                   | Built-in copy (English default, Spanish) and locale/currency/time-zone context                                                       |
| `src/lib/bun`                                                                                                    | `@renui/svelte/bun`: the compiler, the build and the routes that draw pages without a framework. It names no component and no app    |
| `src/lib/utils`                                                                                                  | Internal primitives shared by components                                                                                             |

Entry points, ownership, principles: [Guide §7](./docs/GUIDE.md#7-library-design).

## Quality Bar

Every new component: `Component.svelte`, `types.ts`, `index.ts`, tokenized CSS only, a11y labels/states where behavior requires them, no app/domain imports.

Before release:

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

`bun run lint` = **`bun lint`** on `src` (JS/TS and `<script>` in `.svelte`) + **`bun fmt`** check, both set in `bunfig.toml`. Types/a11y stay on `bun run check` (`svelte-check`). Format: `bun run format`.
