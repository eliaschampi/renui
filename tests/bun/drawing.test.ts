import { expect, test } from 'bun:test';
import { cpSync, globSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { PAGES } from '../gallery/pages';
import { CASES } from './cases';
import { bothSides, domOf } from './draw';

const [LANGUAGE, SCOPED, VISIT] = ['Language', 'Scoped', 'Visit'].map(
	(name) => `tests/bun/cases/${name}.svelte`
);
/** Each case in a file, where it can import Svelte. */
const work = 'node_modules/.ren-cases';
const fileOf = (name: string) => join(work, name, 'Case.svelte');
for (const [name, [source]] of Object.entries(CASES)) {
	cpSync('tests/bun/cases', join(work, name), { recursive: true });
	writeFileSync(fileOf(name), source);
}
const { native, svelte } = await bothSides([
	...PAGES.map(({ path }) => path),
	LANGUAGE,
	SCOPED,
	VISIT,
	...Object.keys(CASES).map(fileOf)
]);
rmSync(work, { recursive: true });

test('the gallery has a page for every component', () => {
	const shown = PAGES.map(({ name }) => name);
	const folders = globSync('src/lib/components/*/').map((path) =>
		basename(path)
	);
	expect(
		folders.filter((name) => !shown.includes(name) && name !== 'Field')
	).toEqual([]);
});

for (const { name, path, client } of PAGES)
	test(`${name} draws what Svelte draws, or refuses`, async () => {
		if (client) {
			await expect(native(path)).rejects.toThrow('useless without script');
			return;
		}
		const [own, theirs] = [await native(path), await svelte(path)];
		expect(domOf(own)).toEqual(domOf(theirs));
		expect(domOf(own).length).toBeGreaterThan(2);
	});

const HOSTILE = `</title></script><script>alert(1)</script>"'&amp;{\`\${x}\`}`;
for (const [what, props] of Object.entries({
	'nothing given': {},
	'everything given': {
		text: 'A',
		url: '/a?b=1&c="2"',
		tag: 'article',
		items: [{ id: 1, name: 'x' }, { id: 2 }],
		title: 'rest',
		onclick: () => {},
		hidden: true,
		'data-n': 0
	},
	'hostile text': {
		text: HOSTILE,
		url: HOSTILE,
		items: [{ id: HOSTILE, name: HOSTILE }],
		title: HOSTILE,
		'a"b><script>': HOSTILE
	}
}))
	test(`the language draws what Svelte draws: ${what}`, async () => {
		const [own, theirs] = [
			await native(LANGUAGE, props),
			await svelte(LANGUAGE, props)
		];
		expect(domOf(own)).toEqual(domOf(theirs));
		expect(own.head + own.body).not.toContain('<script>');
	});

test('scoped styles reach the elements that Svelte marks', async () => {
	for (const props of [
		{ on: true, title: 'x' },
		{ on: false, class: 'z' }
	])
		expect(domOf(await native(SCOPED, props))).toEqual(
			domOf(await svelte(SCOPED, props))
		);
});

test('a module derives again for each visitor', async () => {
	for (const { name, items, says } of [
		{ name: 'ann', items: [1], says: 'ann 1: 1, ann.' },
		{ name: 'bob', items: [2, 3], says: 'bob 2: 5, bob.' }
	])
		expect((await native(VISIT, { name, items })).body).toContain(says);
});

test('the same page gets the same ids', async () => {
	const path = 'tests/gallery/Input.svelte';
	expect(await native(path)).toEqual(await native(path));
});

for (const [name, [, props]] of Object.entries(CASES))
	test(`draws what Svelte draws: ${name}`, async () => {
		const path = fileOf(name);
		expect(domOf(await native(path, props))).toEqual(
			domOf(await svelte(path, props))
		);
	});
