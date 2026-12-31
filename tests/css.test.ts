import { parse, parseCss, type AST } from 'svelte/compiler';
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
/** What a few components share. The rest of `styles/` is of the whole page. */
const recipes = files(
	/styles\/(?!(tokens\.)?base|core|index|layout|utilities).*\.css$/
);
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
	/** Media queries and the like it is in */
	inside: string;
	declarations: Map<string, string>;
}
function rules(source: string): Rule[] {
	const found: Rule[] = [];
	const visit = (
		nodes: readonly AST.CSS.Node[],
		layer?: string,
		parent?: string,
		inside = ''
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
					parent,
					node.name === 'layer'
						? inside
						: `${inside}@${node.name} ${node.prelude}`
				);
			if (node.type !== 'Rule') continue;
			const declarations = new Map(
				node.block.children.flatMap((it) =>
					it.type === 'Declaration' ? [[it.property, it.value] as const] : []
				)
			);
			for (const selector of node.prelude.children) {
				const own = source.slice(selector.start, selector.end);
				const text = parent ? `${parent} { ${own} }` : own;
				found.push({
					selector,
					layer,
					text,
					nested: !!parent,
					inside,
					declarations
				});
				visit(node.block.children, layer, text, inside);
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

	it.each(sheets)('$name leads with its own classes', ({ path, source }) => {
		// Where it stands on another's ground, a component may change its mind, which
		// is a custom property that its own rules read, and not its look.
		const folder = path.replace(/[^/]+$/, '');
		const family = sheets
			.filter((sheet) => sheet.path.startsWith(folder))
			.map(({ name }) => blockOf(name));
		const strays = rules(source).filter(({ text, nested, declarations }) => {
			if (nested) return false;
			const lead = text
				.split(/[\s>+~](?![^(]*\))/)
				.find((it) => classes(it).length);
			return (
				!classes(lead ?? '').some((name) =>
					family.includes(owner(name) ?? '')
				) &&
				[...declarations.keys()].some((property) => !property.startsWith('--'))
			);
		});
		expect(strays.map(({ text }) => text)).toEqual([]);
	});

	it.each([...sheets, ...recipes])(
		'$name never reaches into what it is given',
		({ source }) => {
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
									part.type === 'ClassSelector' ||
									part.type === 'NestingSelector' ||
									// There is one, and it is nobody's content.
									(part.type === 'TypeSelector' && part.name === 'body')
							)
					)
			);
			expect(loose.map(({ text }) => text)).toEqual([]);
		}
	);

	it.each(sheets)(
		'$name styles no other component from afar',
		({ path, source }) => {
			// The one it draws is its direct child, and those the app puts in it are not.
			const folder = path.replace(/[^/]+$/, '');
			const family = sheets
				.filter((sheet) => sheet.path.startsWith(folder))
				.map(({ name }) => blockOf(name));
			const far = rules(source).filter(
				({ selector, nested, declarations }) =>
					!weightless(selector) &&
					[...declarations.keys()].some((it) => !it.startsWith('--')) &&
					selector.children.some(
						({ combinator, selectors }) =>
							(combinator ? combinator.name === ' ' : nested) &&
							selectors.some(
								(part) =>
									part.type === 'ClassSelector' &&
									owner(part.name) !== undefined &&
									!family.includes(owner(part.name)!)
							)
					)
			);
			expect(far.map(({ text }) => text)).toEqual([]);
		}
	);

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

/** `ren-button ren-button--${size}` as what it may be on the page. */
const wornIn = (text: string) =>
	[...text.matchAll(/(?<![\w-])ren-[a-z][\w-]*/g)].map(([name]) => name);
/** Whether a list of classes, some cut where a prop goes, may hold `name`. */
const mayWear = (list: string[], name: string) =>
	list.some((it) => it === name || (/--?$/.test(it) && name.startsWith(it)));

/** The classes that go together on one element, also through a `class` prop. */
function outfits(): string[][] {
	const roots = new Map<string, string[]>();
	const given: [component: string, worn: string[]][] = [];
	const all: string[][] = [];
	for (const { name, source } of markup) {
		const { instance, fragment } = parse(source, { modern: true });
		const script = instance ? source.slice(instance.start, instance.end) : '';
		const visit = (node: unknown): void => {
			if (Array.isArray(node)) return node.forEach(visit);
			if (!node || typeof node !== 'object') return;
			const it = node as AST.RegularElement | AST.Component;
			const own = it.attributes?.find(
				(attribute) =>
					attribute.type === 'Attribute' && attribute.name === 'class'
			);
			if (own) {
				const value = source.slice(own.start, own.end);
				// `class={classes}` says what it holds in the script.
				const held = /^class=\{(\w+)\}$/.exec(value)?.[1];
				const text =
					new RegExp(`const ${held} = [^;]+;`).exec(script)?.[0] ?? value;
				const worn = wornIn(text);
				if (it.type === 'Component') given.push([it.name, worn]);
				else {
					all.push(worn);
					if (/className/.test(text))
						roots.set(name, [...(roots.get(name) ?? []), ...worn]);
				}
			}
			for (const [key, child] of Object.entries(node))
				if (key !== 'loc' && typeof child === 'object') visit(child);
		};
		visit(fragment);
	}
	for (const [component, worn] of given)
		all.push([...worn, ...(roots.get(component) ?? [])]);
	return all;
}

/** Classes, attributes and states a selector counts; elements after the dot. */
function weigh({ children }: AST.CSS.ComplexSelector): number {
	let weight = 0;
	for (const { selectors } of children)
		for (const part of selectors) {
			if (part.type === 'TypeSelector' || part.type === 'PseudoElementSelector')
				weight += 0.01;
			else if (part.type !== 'PseudoClassSelector' || !part.args) weight += 1;
			else if (part.name !== 'where')
				weight += Math.max(...part.args.children.map(weigh));
		}
	return weight;
}

it('leaves no tie between two stylesheets on one element', () => {
	// Rules of a single element, by what they ask of it.
	const plain = [...sheets, ...recipes].flatMap(({ name, source }) =>
		rules(source)
			.filter(
				({ selector, nested }) => !nested && selector.children.length === 1
			)
			.map((rule) => ({
				...rule,
				name,
				needs: classes(rule.text.replace(/:(has|not)\(.*\)/, '')),
				weight: weigh(rule.selector),
				of: /::[\w-]+/.exec(rule.text)?.[0]
			}))
	);
	const ties = new Set<string>();
	for (const worn of outfits()) {
		const on = plain.filter(
			({ needs }) => needs.length && needs.every((name) => mayWear(worn, name))
		);
		for (const one of on)
			for (const other of on) {
				if (
					one.name >= other.name ||
					one.layer !== other.layer ||
					one.weight !== other.weight ||
					one.of !== other.of
				)
					continue;
				for (const [property, value] of one.declarations) {
					const rival = other.declarations.get(property);
					if (rival === undefined || rival === value) continue;
					// A component settles what its recipes leave open.
					const settled =
						one.layer === 'ren.recipes' &&
						on.some(
							(it) =>
								it.layer === 'ren.components' &&
								it.text === `.${it.needs[0]}` &&
								it.declarations.has(property)
						);
					if (!settled)
						ties.add(
							`${property}: ${one.text} (${one.name}) ~ ${other.text} (${other.name})`
						);
				}
			}
	}
	expect([...ties]).toEqual([]);
});
