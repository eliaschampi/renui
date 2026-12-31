// A component drawn twice: as a page draws it, and as Svelte does.
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, resolve } from 'node:path';
// @ts-expect-error: it comes without types.
import { JSDOM } from 'jsdom';
import type { Component } from 'svelte';
import { islands } from '../../src/lib/bun/islands';
import { pages } from '../../src/lib/bun/plugin';
import type { Drawn } from '../../src/lib/bun/runtime';

type Side = (path: string, props?: object) => Promise<Drawn>;
const RUNTIME = resolve('src/lib/bun/runtime.ts');

async function bundle(
	paths: string[],
	extra: string,
	plugin: Bun.BunPlugin
): Promise<(path: string) => Promise<Record<string, unknown>>> {
	const outdir = mkdtempSync(join(tmpdir(), 'ren-draw-'));
	await Bun.build({
		entrypoints: [...paths, extra],
		outdir,
		root: '/',
		target: 'bun',
		splitting: true,
		naming: '[dir]/[name].[ext]',
		conditions: ['svelte', 'production'],
		plugins: [plugin]
	});
	return (path) =>
		import(join(outdir, relative('/', path)).replace(/\.\w+$/, '.js'));
}

/** Both sides of the components at `paths`. */
export async function bothSides(files: string[]) {
	const paths = files.map((path) => resolve(path));
	const server = Bun.resolveSync('svelte/server', import.meta.dir);
	const [native, svelte] = await Promise.all([
		bundle(paths, RUNTIME, pages({ own: () => false })),
		bundle(paths, server, islands())
	]);
	const { draw } = (await native(
		RUNTIME
	)) as typeof import('../../src/lib/bun/runtime');
	const { render } = (await svelte(server)) as typeof import('svelte/server');
	return {
		native: (async (path, props = {}) =>
			draw((await native(resolve(path))).default as never, props)) as Side,
		svelte: (async (path, props = {}) => {
			const { head, body } = render(
				(await svelte(resolve(path))).default as Component,
				{ props }
			);
			return { head, body, scripts: new Set<string>() };
		}) as Side
	};
}

const tidy: Record<string, (value: string) => string> = {
	class: (value) => value.trim().split(/\s+/).join(' '),
	style: (value) => value.replace(/\s*([:;])\s*/g, '$1').replace(/;$/, '')
};

/** What a browser makes of some HTML. */
export const documentOf = (html: string): Document =>
	new JSDOM(html).window.document;

/** Every element, attribute and text. */
export function domOf({ head, body }: Pick<Drawn, 'head' | 'body'>): string[] {
	const document = documentOf(`<head>${head}</head><body>${body}`);
	const lines: string[] = [];
	const visit = (node: Node, depth: string): void => {
		for (const child of [...node.childNodes])
			if (child.nodeType === 8) child.remove();
		node.normalize();
		for (const child of node.childNodes) {
			if (child.nodeType !== 1) {
				lines.push(`${depth}${JSON.stringify(child.nodeValue)}`);
				continue;
			}
			const element = child as Element;
			const attributes = [...element.attributes]
				// How Svelte catches what loads before it wakes up.
				.filter(({ value }) => value !== 'this.__e=event')
				// Svelte writes the class of a spread that brings none.
				.filter(({ name, value }) => name !== 'class' || value)
				.map(({ name, value }) => `${name}="${tidy[name]?.(value) ?? value}"`)
				.sort();
			lines.push(`${depth}<${[element.localName, ...attributes].join(' ')}>`);
			visit(child, `${depth}  `);
		}
	};
	visit(document.head, '');
	visit(document.body, '');
	return lines;
}
