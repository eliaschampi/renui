import { expect, test } from 'bun:test';
import { resolve } from 'node:path';
import { compileComponent } from '../../src/lib/bun/emit';
import { compileModule } from '../../src/lib/bun/script';

/** Why the app's own component with this source draws no page, if it does not. */
function refusalOf(source: string): string | undefined {
	try {
		return compileComponent(source, resolve('src/Page.svelte'), {
			own: true,
			runtime: 'runtime'
		}).fault;
	} catch (error) {
		return (error as Error).message;
	}
}

const ISLAND = 'move it into a component whose name ends in .island.svelte';
const NO_SCRIPT = 'A page sends no script, so this would do nothing';
const SAME = 'A drawing is the same each time, and this is not';
const LOADER = 'read it in the loader of the page and pass it';

const REFUSED: [source: string, at: string, problem: string, way: string][] = [
	['<p>\n\t<b onclick={go}>x</b></p>', '2:5', NO_SCRIPT, ISLAND],
	['<input bind:value />', '1:8', NO_SCRIPT, ISLAND],
	['<b bind:this={node}></b>', '1:4', NO_SCRIPT, ISLAND],
	['<b use:go></b>', '1:4', NO_SCRIPT, ISLAND],
	['<b {@attach go}></b>', '1:4', NO_SCRIPT, ISLAND],
	['<b on:click={go}></b>', '1:4', 'A page has no OnDirective', ISLAND],
	['<svelte:window />', '1:1', 'A page has no SvelteWindow', ISLAND],
	['<svelte:document />', '1:1', 'A page has no SvelteDocument', ISLAND],
	['<svelte:body />', '1:1', 'A page has no SvelteBody', ISLAND],
	[
		'<script>\n\tlet n = $state(0);\n</script>',
		'2:10',
		'A page has no $state',
		ISLAND
	],
	[
		'<script>\n\t$effect(() => {});\n</script>',
		'2:2',
		'A page has no effects',
		ISLAND
	],
	[
		'<script>let { a = $bindable() } = $props();</script>',
		'1:19',
		'A page has no $bindable',
		ISLAND
	],
	[
		'<script>$inspect(1);</script>',
		'1:9',
		'A page has no $inspect',
		'use a plain value'
	],
	['<b {...{ onclick() {} }}></b>', '1:10', NO_SCRIPT, ISLAND],
	['<A onclose={go} />', '1:4', NO_SCRIPT, ISLAND],
	[
		`<script>import { onMount as later } from 'svelte';</script>`,
		'1:9',
		NO_SCRIPT,
		ISLAND
	],
	[
		`<script>import * as svelte from 'svelte';</script>`,
		'1:9',
		NO_SCRIPT,
		ISLAND
	],
	['{new Date().getFullYear()}', '1:2', SAME, LOADER],
	['{Date()}', '1:2', SAME, LOADER],
	['{globalThis.crypto.randomUUID()}', '1:2', SAME, LOADER],
	[`{Date['now']()}`, '1:2', SAME, LOADER],
	['{performance.now()}', '1:2', SAME, LOADER],
	['{Date.now()}', '1:2', SAME, LOADER],
	['<p>{Math.random()}</p>', '1:5', SAME, LOADER],
	['{crypto.randomUUID()}', '1:2', SAME, LOADER],
	[
		'<script>const n = store();</script>{$n}',
		'1:37',
		'A page does not follow $n',
		'read the store in the loader of the page and pass its value'
	],
	['<b {...{ onclick: go }}></b>', '1:10', NO_SCRIPT, ISLAND],
	[
		'<script>const go = () => {};</script><A onPick={go} />',
		'1:41',
		NO_SCRIPT,
		ISLAND
	],
	[
		'<script>$: b = a;</script>',
		'1:9',
		'A page has no `$:`',
		'write it with $derived'
	],
	[
		`<script>import A from './A.island.svelte';</script>\n<table><tbody>{#if a}<A />{/if}</tbody></table>`,
		'2:22',
		'An island has an element of its own, and <tbody> takes none',
		'make an island of what is around it'
	],
	[
		'<p bind:innerHTML={a}></p>',
		'1:4',
		'A page has nobody to edit what bind:innerHTML follows',
		'write its value inside'
	],
	[
		'<select value={a} {...b}></select>',
		'1:1',
		'A spread may bring the value that this shows',
		'write value={...} after it'
	],
	[
		'<select {...a}></select>',
		'1:1',
		'A spread may bring the value that this shows',
		'write value={...} after it'
	],
	[
		'{#await wait}{:then it}{it}{/await}',
		'1:1',
		'A page has no AwaitBlock',
		'await the data in the loader of the page'
	],
	[
		'<script>const a = await b;</script>',
		'1:19',
		'A page is drawn without waiting',
		'await the data in the loader of the page'
	],
	[
		'{#key a}b{/key}',
		'1:1',
		'A page has no KeyBlock',
		'drop it: a page is drawn once'
	],
	[
		'{@debug a}',
		'1:1',
		'A page has no DebugTag',
		'log it from the loader of the page'
	],
	[
		'<b transition:fade></b>',
		'1:4',
		'A page has no TransitionDirective',
		'animate it with CSS'
	],
	[
		'{#each a as b (b)}<b animate:flip></b>{/each}',
		'1:22',
		'A page has no AnimateDirective',
		'animate it with CSS'
	],
	['<slot />', '1:1', 'A page has no SlotElement', 'render a snippet'],
	[
		'<svelte:boundary></svelte:boundary>',
		'1:1',
		'A page has no SvelteBoundary',
		'let the error reach the route, which answers it'
	],
	[
		'<script>export let a;</script>',
		'1:9',
		'A component takes no `export let`',
		'read it from $props()'
	],
	[
		'<b style:color|important="red"></b>',
		'1:4',
		'A style takes no modifier',
		'let its layer decide'
	],
	[
		'<A --size="1px" />',
		'1:4',
		'A component takes no custom property',
		'set it with style: on an element around it'
	],
	[
		'<select><option>a</option></select>',
		'1:9',
		'An option says nothing of what it stands for',
		'give it a value'
	],
	[
		'<b {...a} class:on={b}></b>',
		'1:1',
		'A spread may bring the classes that class: adds to',
		'write class={[...]} after it'
	],
	[
		`<script>import A from './A.island.svelte';</script>\n<A onclick={() => {}} />`,
		'2:4',
		'An island takes only data',
		'write what it draws and does inside the island'
	],
	[
		`<script>import A from './A.island.svelte';</script>\n<A>text</A>`,
		'2:4',
		'An island takes only data',
		'write what it draws and does inside the island'
	],
	[
		'<p>{$derived(1)}</p>',
		'1:5',
		'$derived makes no value here',
		'give it to a variable, a field of a class or, at the top of a constructor, to `this.name`'
	]
];

for (const [source, at, problem, way] of REFUSED)
	test(`refuses ${source.replaceAll(/\s+/g, ' ')}`, () => {
		expect(refusalOf(source)).toBe(
			`src/Page.svelte:${at} ${problem}. Instead, ${way}.`
		);
	});

test('takes what a page can keep', () => {
	const source = `<script lang="ts">
	interface Row {
		$id: string;
	}
	const { at }: { at: Date & Row } = $props();
	const year = $derived(new Date(at).getFullYear());
</script>
<A online only={year} onboarded={at.$id} />
<A onclick={undefined} />
{#each [String] as Date}{Date()}{/each}
<form method="post"><input name="q" /><button>{year}</button></form>`;
	expect(refusalOf(source)).toBeUndefined();
});

const LAY =
	'give it to a variable, a field of a class or, at the top of a constructor, to `this.name`';
for (const [source, says] of [
	['$inspect(a);', '2:1 A page has no $inspect. Instead, use a plain value.'],
	[
		'export const b = $derived(a);',
		'2:1 b derives, and no module can give that away. Instead, export a function that returns it.'
	],
	[
		'const { b } = $derived(a);\nexport { b as c };',
		'3:1 b derives, and no module can give that away. Instead, export a function that returns it.'
	],
	['const b = ;', '2:11 Unexpected token'],
	[
		'class B { go() { this.b = $derived(a); } }',
		`2:27 $derived makes no value here. Instead, ${LAY}.`
	],
	[
		'class B { constructor() { if (a) this.b = $state(a); } }',
		`2:43 $state makes no value here. Instead, ${LAY}.`
	],
	[
		'class B { constructor() { this[a] = $derived(a); } }',
		`2:37 $derived makes no value here. Instead, ${LAY}.`
	]
])
	test(`a module says where it stops too: ${source}`, () => {
		expect(() =>
			compileModule(`const a = 1;\n${source}`, resolve('src/a.svelte.ts'), 'x')
		).toThrow(`src/a.svelte.ts:${says}`);
	});
