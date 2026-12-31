<script module lang="ts">
	import { getContext, setContext } from 'svelte';
	import Child from './Child.svelte';

	const KEY = 'depth';
	const FIXED = 'fixed & <b>';
	const enum_ = { a: 1 } as const;
</script>

<script lang="ts">
	interface Item {
		id: number;
		name?: string;
	}
	let {
		text = 'plain',
		items = [],
		html = '<i>raw</i>',
		tag = 'section',
		url,
		fallback = text,
		...rest
	}: {
		text?: string;
		items?: Item[];
		html?: string;
		tag?: string;
		url?: string;
		fallback?: string;
		[key: string]: unknown;
	} = $props();

	let count = $state(2);
	let list = $state.raw(['b']);
	let chosen = $state('b');
	let note = $state('two\nlines');
	const twice = $derived(count * 2);
	const names = $derived.by(() => items.map(({ name }) => name ?? '—'));
	const uid = $props.id();
	const late = () => twice + 1;

	setContext(KEY, 1);
	const inherited = getContext<number>(KEY);
	$effect(() => {
		document.title = text;
	});
</script>

<svelte:head>
	<title>{text} | {FIXED}</title>
	<meta name="description" content={text} />
</svelte:head>

{#snippet row(item: Item, at = 0)}
	<li data-at={at}>{item.id}: {item.name}</li>
{/snippet}

<!-- A comment between two texts --> loose text
<!-- another --> and more
<svelte:element
	this={tag}
	{...rest}
	class={['a', { b: count > 1, c: false }, url && 'd']}
	id={uid}
>
	{text}{fallback}
	{late()}
	{FIXED}
	{`${twice}!`}
	{inherited}
	{enum_.a}
	{null}{undefined}{false}{0}
</svelte:element>

{#if count > 5}
	never
{:else if items.length}
	<ul>
		{#each items as item, i (item.id)}
			{const label = $derived(item.name?.toUpperCase())}
			{@render row(item, i)}
			{#if label}<li>{label}</li>{/if}
		{:else}
			<li>none</li>
		{/each}
	</ul>
{:else}
	<p>empty</p>
{/if}

{#each { length: 2 }, i}<b>{i}</b>{/each}
{#each names as name}<i>{name}</i>{:else}<i>nobody</i>{/each}

<a href={url} title={text} hidden={!url} aria-label={undefined} download>
	{@html html}
</a>
<input type="text" value={text} disabled={count > 9} readonly />
<input type="checkbox" checked={count > 1} />
<input type="radio" bind:group={chosen} value="b" />
<input type="checkbox" bind:group={list} value="a" />
<textarea bind:value={note}></textarea>
<select bind:value={chosen}>
	{#each ['a', 'b'] as it (it)}<option value={it}>{it}</option>{/each}
</select>
<div
	style="color: red; --x: {count}"
	style:--y={twice}
	style:width={url && '1px'}
	class={['one', text, 'two', { on: count > 1, two: count > 5 }]}
></div>
<pre>  kept
	as is  </pre>
<svg viewBox="0 0 1 1" stroke-width="2">
	<linearGradient id="g"><stop offset="0" /></linearGradient>
	{#each [1, 2] as r}<circle {r} />{/each}
	<foreignObject><p>html <b>again</b></p></foreignObject>
</svg>
<Child {text} onpress={() => count++} bind:value={count}>
	{#snippet head(word: string)}<em>{word}</em>{/snippet}
	Children of {text}
</Child>
<Child text="same each time" />
<Child text="same each time" />
