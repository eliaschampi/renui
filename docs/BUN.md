# Pages on Bun

`@renui/svelte/bun` draws `.svelte` components without a framework. The build turns each one into a function that takes its props and returns HTML, and `Bun.serve` answers with it. A page sends one stylesheet and no script, but for what you mark as an island.

It suits what is mostly read: a shop, a landing page, an article, a receipt. An application, with forms on every screen and state that travels between them, stays in SvelteKit. Both can live in one repository and share every component.

It needs Bun 1.5.

## A page

The name of a file decides what it is:

| File              | On the server                   | In the browser                                  |
| ----------------- | ------------------------------- | ----------------------------------------------- |
| `*.svelte`        | A function that returns HTML    | HTML and CSS                                    |
| `*.island.svelte` | Drawn by Svelte, with its props | The same component, which Svelte takes up again |

```svelte
<!-- Shop.svelte -->
<script lang="ts">
	import { Card, Heading } from '@renui/svelte';
	import '@renui/svelte/styles';
	import Cart from './Cart.island.svelte';

	const { products }: { products: Product[] } = $props();
</script>

<svelte:head><title>Shop</title></svelte:head>

<main class="ren-page">
	<Heading level={1} title="Shop" />
	<Cart items={products} />
	{#each products as { id, name, brand } (id)}
		<Card title={name} description={brand} href="/product/{id}" />
	{/each}
</main>
```

```ts
// server.ts
import { files, page } from '@renui/svelte/bun';
import Shop from './Shop.svelte';

Bun.serve({
	routes: {
		'/': page(Shop, async () => ({ products: await allProducts() }), {
			lang: 'en',
			headers: { 'cache-control': 'public, max-age=60' }
		}),
		...(await files(`${import.meta.dir}/_ren`))
	}
});
```

```ts
// build.ts
import { build } from '@renui/svelte/bun';

await build({ entry: 'src/server.ts', outdir: 'build' });
```

`bun build.ts && bun build/server.js` and the shop is up.

## What each function does

| Function                                      | Use                                                                                                                                 |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `build({ entry, outdir })`                    | Builds the server, a stylesheet for each page it asks for and a script for each island                                              |
| `page(Component, load, options)`              | A route. `load` reads the request and gives the props, or a `Response` when it is another answer: a redirect, a 404                 |
| `respond(request, Component, props, options)` | The same answer from a handler of your own. It has an `etag`, and a reader who has the page already gets a 304                      |
| `drawDocument(Component, props, lang)`        | Only the HTML                                                                                                                       |
| `files(folder, { base, cache })`              | A route for each file of a folder, held in memory and compressed once with Brotli and gzip. It suits what a build left, not uploads |
| `pages()`                                     | The plugin alone, to draw components in a test: `Bun.plugin(pages())`                                                               |

`build` takes `define`, `external` and `plugins` as `Bun.build` does, and `own`, which tells the files of the app from those of a package. Bun bundles all that runs on the server, and Rolldown the scripts of the islands, because it leaves less of Svelte in them. It comes with the package. `plugins` reach what Bun bundles and not those scripts, so what an island imports has to be a script, a component, CSS or JSON that is really there; give it a picture by its address. A `tsconfig.json` with `paths` should include the files of the islands, or the server may follow them where the script does not. The scripts are written for the browsers in the [README](../README.md#browser-support).

The stylesheet of a page has what the components it can draw import, and nothing of the other pages.

## What a page can hold

Elements, components, snippets, `{#if}`, `{#each}`, `{const}`, `{let}`, `{@render}`, `{@html}`, `class`, `class:`, `style:`, spreads, `<svelte:head>`, `<svelte:element>` and scoped `<style>`. Of the runes, `$props`, `$derived` and `$props.id`. A module of runes, `name.svelte.ts`, may serve a page and an island: on the page its state is the value it starts with, and its effects do not run. Svelte takes no decorator or `using` in one. As in Svelte, what derives is computed when somebody reads it, once for each page. The tests hold its HTML to that of Svelte: the same elements, attributes and texts, without the comments that Svelte leaves to hydrate or an empty `class`. In one place a page shows what Svelte sets once it has script: an option keeps the `selected` you wrote.

What a page could not keep stops the build. It says where, and the way out:

```txt
src/Shop.svelte:12:9 A page sends no script, so this would do nothing.
Instead, move it into a component whose name ends in .island.svelte.
```

- **What needs script**: a handler, a binding, an action, `$state`, `$effect`, `onMount` and the like, and a component of the library that does nothing without it, such as `Select`. `Dropdown` and `Dialog` open from an island.
- **What would draw something else each time**: `new Date()`, `Date.now()`, `performance.now()`, `Math.random()`, `crypto.randomUUID()`. Read it in the loader and pass it. The formats and the day take the language and the zone of [`setRenLocale`](./GUIDE.md#language-and-formatting), which each page calls in its script. An island is drawn apart, so one that formats something calls it too.
- **What only makes sense over time**: `{#await}`, `{#key}`, transitions and the `$name` of a store. Wait for the data in the loader; animate with CSS.
- **An island right inside a `<table>`, its sections or rows, or a `<select>`.** It has an element of its own, which a browser would take out of there. Make an island of the whole table.
- **`value` before a spread** in a `<select>`, an `<option>` or a `<textarea>`: the spread may bring another. Write it after.
- **An `<option>` without `value`**, a `<select>` whose value comes in a spread, a component given a `--custom-property`, and `style:` with `|important`.

The build reads your components, not what they call. A clock inside a helper, or a handler in an object that comes from another file, gets through; `window` fails the first time the page is drawn.

A component of the library that has handlers is fine as long as it reads well without them: a `Button` with `href` is a link, a `Collapse` opens by itself and an `Input` sends its form.

## Islands

An island is a component of Svelte like any other, with every rune and every component. It takes data, never a function or a snippet: its props travel as JSON in the page, and it is drawn on the server from that same JSON. A `Date`, a `Set` or a function stops the page with an error that names it, at any depth. An island inside another is one more component of it. What it draws on the server is there from the first moment, and Svelte takes it up when its script arrives.

Give it only the data it uses, because all of it goes in the page. If two islands share state, they are one island.

## Trust

Text and attributes are escaped, and so are the props of an island. The name of a `<svelte:element>` has to be that of a tag. `{@html}` writes what it is given, as in Svelte. Its name says it, and nothing else skips the escape.

## What it does not do

- It serves no data of its own: a route that answers JSON is a route of `Bun.serve`.
- It does not navigate without loading the page, and it does not build again while you edit: run the build when a file changes.
- It compiles the markup itself and leaves the scope of the styles and the islands to Svelte. The tests compare it with the Svelte of the lockfile (5.64.0), component by component, so a new Svelte waits for them to pass.

How much faster it is, and where it is not, is in the [benchmark](./BENCHMARK.md#a-shop-on-the-server).
