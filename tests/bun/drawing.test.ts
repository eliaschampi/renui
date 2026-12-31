import { expect, test } from 'bun:test';
import { globSync, readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { bothSides, domOf } from './draw';

const GALLERY = globSync('tests/gallery/*.svelte').sort();
const CASES = ['Language', 'Scoped'].map(
	(name) => `tests/bun/cases/${name}.svelte`
);
const { native, svelte, clients } = await bothSides([...GALLERY, ...CASES]);

const useless = [...clients].map((path) => basename(path, '.svelte'));
/** Whether the page at `path` writes a component that needs script. */
const refuses = (path: string) =>
	useless.some((name) => new RegExp(`<${name}\\b`).test(readFileSync(path, 'utf8')));

test('the gallery has a page for every component', () => {
	const shown = GALLERY.map((path) => basename(path, '.svelte'));
	const folders = globSync('src/lib/components/*/').map((path) =>
		basename(path)
	);
	expect(
		folders.filter((name) => !shown.includes(name) && name !== 'Field')
	).toEqual([]);
});

for (const path of GALLERY) {
	const name = basename(path, '.svelte');
	test(`${name} draws what Svelte draws, or refuses`, async () => {
		if (refuses(path)) {
			await expect(native(path)).rejects.toThrow('useless without script');
			return;
		}
		const [own, theirs] = [await native(path), await svelte(path)];
		expect(domOf(own)).toEqual(domOf(theirs));
		expect(domOf(own).length).toBeGreaterThan(2);
	});
}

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
