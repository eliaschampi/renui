import { expect, test } from 'bun:test';
import { globSync } from 'node:fs';
import { basename } from 'node:path';
import { PAGES } from '../gallery/pages.mjs';
import { bothSides, domOf } from './draw';

const CASES = ['Language', 'Scoped'].map(
	(name) => `tests/bun/cases/${name}.svelte`
);
const { native, svelte } = await bothSides([
	...PAGES.map(({ path }) => path),
	...CASES
]);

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
			await native(CASES[0], props),
			await svelte(CASES[0], props)
		];
		expect(domOf(own)).toEqual(domOf(theirs));
		expect(own.head + own.body).not.toContain('<script>');
	});

test('scoped styles reach the elements that Svelte marks', async () => {
	for (const props of [
		{ on: true, title: 'x' },
		{ on: false, class: 'z' }
	])
		expect(domOf(await native(CASES[1], props))).toEqual(
			domOf(await svelte(CASES[1], props))
		);
});

test('the same page gets the same ids', async () => {
	const path = 'tests/gallery/Input.svelte';
	expect(await native(path)).toEqual(await native(path));
});
