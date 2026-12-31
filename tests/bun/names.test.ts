import { expect, test } from 'bun:test';
import { globSync, readFileSync } from 'node:fs';
import { basename } from 'node:path';

test('the compiler knows no component by its name', () => {
	const names = globSync('src/lib/components/**/*.svelte').map((path) =>
		basename(path, '.svelte')
	);
	expect(names.length).toBeGreaterThan(50);
	const named = globSync('src/lib/bun/*.ts').flatMap((path) => {
		const code = readFileSync(path, 'utf8').replaceAll(
			/\/\*[^]*?\*\/|\/\/.*/g,
			''
		);
		return names
			.filter((name) => new RegExp(`['"\`<]${name}\\b`).test(code))
			.concat(/ren-(?!island|pages)[a-z]+/.exec(code) ?? [])
			.map((name) => `${path}: ${name}`);
	});
	expect(named).toEqual([]);
});
