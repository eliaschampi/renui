import { parseCss, type AST } from 'svelte/compiler';
import { describe, expect, it } from 'vitest';
import { sourcesOf } from './sources';

// The stylesheets are plain CSS: they work with any HTML, in any order. These
// are the promises a compiler no longer keeps for them.
const ORDER =
	'@layer ren.tokens, ren.base, ren.recipes, ren.components, ren.layout, ren.utilities;';

/** The block a component's classes start with, when it is not its name. */
const BLOCK: Record<string, string> = {
	AppShell: 'ren-shell',
	DashboardBarChart: 'ren-bar-chart',
	DashboardChart: 'ren-line-chart',
	DashboardDonutChart: 'ren-donut-chart',
	DriveFilePreview: 'ren-drive-preview',
	DriveFileUploader: 'ren-drive-uploader',
	Field: 'ren-field-message',
	MenuSurface: 'ren-menu',
	StatusSurface: 'ren-status',
	TimePicker: 'ren-time'
};

/** Classes a page puts on what it draws inside a component. */
const WORN_BY_PAGES = [
	'ren-radio-option-list',
	'ren-table-column--main',
	'ren-table-column--actions',
	'ren-table-column--compact'
];

const files = (path: RegExp) =>
	Object.entries(sourcesOf(path)).map(([path, source]) => ({
		path,
		name: path.replace(/^.*\/|\.\w+$/g, ''),
		source
	}));
const kebab = (name: string) =>
	name.replace(/\B[A-Z]/g, (letter) => `-${letter}`).toLowerCase();

const markup = files(/\.svelte$/);
const sheets = files(/components\/.*\.css$/);
const code = Object.values(sourcesOf(/\.(svelte|ts)$/)).join('\n');
/** How the classes that end in a prop start: `ren-button--${size}`. */
const built = [...code.matchAll(/(ren-[\w-]*--?)\$\{/g)].map(
	([, start]) => start
);
const blockOf = (name: string) => BLOCK[name] ?? `ren-${kebab(name)}`;
const blocks = sheets.map(({ name }) => blockOf(name));

/** The component a class belongs to: the longest block it starts with. */
const owner = (name: string) =>
	blocks
		.filter(
			(block) =>
				name === block ||
				name.startsWith(`${block}-`) ||
				name.startsWith(`${block}_`)
		)
		.sort((a, b) => b.length - a.length)[0];

interface Rule {
	selector: AST.CSS.ComplexSelector;
	/** With the selector it is nested in, which it needs to match. */
	text: string;
	nested: boolean;
	layer: string | undefined;
}
function rules(source: string): Rule[] {
	const found: Rule[] = [];
	const visit = (
		nodes: readonly AST.CSS.Node[],
		layer?: string,
		parent?: string
	) => {
		for (const node of nodes) {
			if (
				node.type === 'Atrule' &&
				node.block &&
				!/keyframes|position-try/.test(node.name)
			)
				visit(
					node.block.children,
					node.name === 'layer' ? node.prelude : layer,
					parent
				);
			if (node.type !== 'Rule') continue;
			for (const selector of node.prelude.children) {
				const own = source.slice(selector.start, selector.end);
				const text = parent ? `${parent} { ${own} }` : own;
				found.push({ selector, layer, text, nested: !!parent });
				visit(node.block.children, layer, text);
			}
		}
	};
	visit(parseCss(source).children);
	return found;
}
const classes = (text: string) =>
	[...text.matchAll(/\.([a-z][\w-]*)/g)].map(([, name]) => name);

const weightless = ({ children }: AST.CSS.ComplexSelector) =>
	children.every(({ selectors }) =>
		selectors.every(
			(part) => part.type === 'PseudoClassSelector' && part.name === 'where'
		)
	);

describe('component stylesheets', () => {
	it('live beside their component, and nowhere else', () => {
		const styled = markup.filter(({ source }) => /<style[\s>]/.test(source));
		expect(styled.map(({ path }) => path)).toEqual([]);

		for (const { path, name } of sheets) {
			const own = markup.find(
				(file) => file.path === path.replace(/css$/, 'svelte')
			);
			expect(own?.source, `${name}.css`).toContain(`import './${name}.css';`);
			const importers = markup.filter(({ source }) =>
				source.includes(`/${name}.css'`)
			);
			expect(
				importers.map((file) => file.name),
				`${name}.css`
			).toEqual([name]);
		}
	});

	it.each(sheets)(
		'$name starts every rule from its own classes',
		({ name, source }) => {
			expect(source.startsWith(ORDER)).toBe(true);
			const wrong = rules(source).filter(
				({ text, layer }) =>
					layer !== 'ren.components' ||
					!classes(text).some((item) => owner(item) === blockOf(name))
			);
			expect(wrong.map(({ text }) => text)).toEqual([]);
		}
	);

	it.each(sheets)('$name never reaches into what it is given', ({ source }) => {
		// A bare element is one step away from a class, never anywhere below it,
		// unless the rule weighs nothing: then whatever is there has the last word.
		const loose = rules(source).filter(
			({ selector, nested }) =>
				!weightless(selector) &&
				selector.children.some(
					({ combinator, selectors }) =>
						(combinator ? combinator.name === ' ' : nested) &&
						!selectors.some(
							(part) =>
								part.type === 'ClassSelector' || part.type === 'NestingSelector'
						)
				)
		);
		expect(loose.map(({ text }) => text)).toEqual([]);
	});

	it.each(sheets)('$name writes no class that nothing wears', ({ source }) => {
		const unused = [
			...new Set(rules(source).flatMap(({ text }) => classes(text)))
		].filter(
			(name) =>
				!WORN_BY_PAGES.includes(name) &&
				!built.some((start) => name.startsWith(start)) &&
				!new RegExp(`(?<![\\w-])${name}(?![\\w-])`).test(code)
		);
		expect(unused).toEqual([]);
	});
});
