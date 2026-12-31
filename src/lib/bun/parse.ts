import { relative } from 'node:path';
import { compile, parse, type AST } from 'svelte/compiler';

/** A node of either language: both carry their place in the source. */
export interface Node {
	type: string;
	start: number;
	end: number;
	// oxlint-disable-next-line typescript/no-explicit-any
	[key: string]: any;
}

export interface Component {
	file: string;
	source: string;
	root: AST.Root;
	/** Its `<style>`, the class of it and which elements wear it, by position. */
	scope?: { hash?: string; css: string; elements: Set<number> };
	/** What in it a page could not keep, for the build to stop where it is drawn. */
	fault?: string;
	/** Stops the build: what was found, where, and the way out. */
	refuse: Report<never>;
	/** Takes note of what an app wrote for a browser that will not run it. */
	blame: Report<void>;
}
type Report<T> = (node: Node, problem: string, wayOut: string) => T;

/** Calls `visit` on every node below `node`; what it answers `false` is left. */
export function walk(
	node: unknown,
	visit: (node: Node, parent?: Node, key?: string) => boolean | void,
	parent?: Node,
	key?: string
): void {
	if (Array.isArray(node)) {
		for (const item of node) walk(item, visit, parent, key);
	} else if (node && typeof node === 'object') {
		const own = 'type' in node ? (node as Node) : undefined;
		if (own && visit(own, parent, key) === false) return;
		for (const [name, child] of Object.entries(node))
			if (typeof child === 'object' && name !== 'loc' && name !== 'comments')
				walk(child, visit, own ?? parent, own ? name : key);
	}
}

/** The way out of what needs script. */
export const ISLAND =
	'move it into a component whose name ends in .island.svelte';

/** Everything the language leaves out, with what to write in its place. */
const REFUSED: Record<string, string> = {
	AnimateDirective: 'animate it with CSS',
	AwaitBlock: 'await the data in the loader of the page',
	DebugTag: 'log it from the loader of the page',
	KeyBlock: 'drop it: a page is drawn once',
	LetDirective: 'take the values as parameters of a snippet',
	OnDirective: ISLAND,
	SlotElement: 'render a snippet',
	SvelteBody: ISLAND,
	SvelteBoundary: 'let the error reach the route, which answers it',
	SvelteComponent: 'write the component as a tag: <name.type />',
	SvelteDocument: ISLAND,
	SvelteFragment: 'use a snippet',
	SvelteSelf: 'import the component by its name',
	SvelteWindow: ISLAND,
	TransitionDirective: 'animate it with CSS'
};

/** What only works with script, so a page may not promise it. */
const INTERACTIVE = new Set(['AttachTag', 'BindDirective', 'UseDirective']);
/** What answers something else each time, so a drawing would not be one. */
export function isClockOrChance({ type, callee, ...node }: Node): boolean {
	if (type === 'NewExpression' || type === 'CallExpression')
		return callee.name === 'Date' && !node.arguments.length;
	const key = node.property?.name ?? node.property?.value;
	return (
		type === 'MemberExpression' &&
		/^((Date|performance)\.now|Math\.random|crypto\.(randomUUID|getRandomValues))$/.test(
			`${node.object.name}.${key}`
		)
	);
}
/** A name like `onclick`, and not a word like `online`. */
const HANDLER = /^on(?!(ce|e|ly|line|to|going|ward)$)[a-z]/;
/** In a tag, or in an object on its way to one. */
const isHandler = ({ type, name, key, value }: Node): boolean =>
	(type === 'Attribute' && HANDLER.test(name)) ||
	(type === 'Property' &&
		HANDLER.test(key.name ?? key.value) &&
		/Function/.test(value.type));
/** What Svelte runs in a browser, or once the page is over. */
const LATER = new Set(
	`afterUpdate beforeUpdate createEventDispatcher flushSync hydrate mount
	onDestroy onMount tick unmount`.split(/\s+/)
);
const isLater = ({ type, source, specifiers }: Node): boolean =>
	type === 'ImportDeclaration' &&
	source.value === 'svelte' &&
	specifiers.some(
		({ imported }: Node) => !imported || LATER.has(imported.name)
	);

const RUNES = new Set(
	'$bindable $derived $effect $host $inspect $props $state'.split(' ')
);
/** Whether an identifier is only the name of a member. */
export const isLabel = (parent?: Node, key?: string): boolean =>
	(parent?.type === 'MemberExpression' &&
		key === 'property' &&
		!parent.computed) ||
	(parent?.type === 'Property' && key === 'key' && !parent.shorthand);
const isStore = (node: Node, parent?: Node, key?: string): boolean =>
	node.type === 'Identifier' &&
	/^\$./.test(node.name) &&
	!RUNES.has(node.name) &&
	!isLabel(parent, key);

export interface ParseOptions {
	/** Written by the app, which may not count on script. */
	own: boolean;
}

export function parseComponent(
	source: string,
	path: string,
	{ own }: ParseOptions
): Component {
	const file = relative(process.cwd(), path);
	const report: Report<string> = ({ start }, problem, wayOut) => {
		const before = source.slice(0, start).split('\n');
		const place = `${file}:${before.length}:${before.at(-1)!.length + 1}`;
		return `${place} ${problem}. Instead, ${wayOut}.`;
	};
	const component: Component = {
		file,
		source,
		root: parse(source, { filename: file, modern: true }),
		refuse(...found) {
			throw new Error(report(...found));
		},
		blame(...found) {
			if (own) component.fault ??= report(...found);
		}
	};
	const { root, refuse, blame } = component;
	walk([root.module, root.instance, root.fragment], (node, parent, key) => {
		if (REFUSED[node.type])
			refuse(node, `A page has no ${node.type}`, REFUSED[node.type]);
		if (isHandler(node) || isLater(node) || INTERACTIVE.has(node.type))
			blame(node, 'A page sends no script, so this would do nothing', ISLAND);
		if (isStore(node, parent, key))
			refuse(
				node,
				`A page does not follow ${node.name}`,
				'read the store in the loader of the page and pass its value'
			);
		if (isClockOrChance(node))
			blame(
				node,
				'A drawing is the same each time, and this is not',
				'read it in the loader of the page and pass it'
			);
	});
	walk([root.instance, root.fragment], (node) => {
		if (/^(Arrow)?Function/.test(node.type)) return false;
		if (node.type === 'AwaitExpression')
			refuse(node, 'A page is drawn without waiting', REFUSED.AwaitBlock);
	});
	if (root.css) component.scope = scopeOf(component);
	return component;
}

const MARK = 'data-mark-';
/** A mark in a tag, with the attributes after it. */
const MARKED = new RegExp(`${MARK}(\\d+)=""((?:"[^"]*"|[^">])*)`, 'g');

/**
 * Svelte's own compiler scopes the styles. It does not tell which elements its
 * selectors reach, so each one goes in with a mark and is looked up in the code
 * that comes out.
 */
function scopeOf({ source, file, root }: Component): Component['scope'] {
	const elements: number[] = [];
	walk(root.fragment, (node) => {
		if (node.type === 'RegularElement' || node.type === 'SvelteElement')
			elements.push(node.start);
	});
	let marked = '';
	let from = 0;
	for (const [index, start] of elements.entries()) {
		const [tag] = /^<[\w:-]+/.exec(source.slice(start))!;
		const at = start + tag.length;
		marked += `${source.slice(from, at)} ${MARK}${index}`;
		from = at;
	}
	const { css, js } = compile(marked + source.slice(from), {
		filename: file,
		generate: 'server',
		css: 'external',
		dev: false
	});
	if (!css) return undefined;
	const [hash] = /svelte-[a-z0-9]+/.exec(css.code) ?? [];
	// Nothing in it is of these elements alone.
	if (!hash) return { css: css.code, elements: new Set() };
	const reached = [...wornIn(js.code, hash)].map((index) => elements[index]);
	return { hash, css: css.code, elements: new Set(reached) };
}

/** The marks whose elements wear `hash` in the code that Svelte writes. */
function wornIn(code: string, hash: string): Set<number> {
	const worn = new Set<number>();
	const wrapped = `<script>${code.replaceAll('</', '<\\/')}</script>`;
	const wears = ({ start, end }: Node) =>
		wrapped.slice(start, end).includes(hash);
	walk(parse(wrapped, { modern: true }).instance!.content, (node) => {
		// A function writes the tag: its attributes come first, and the class after.
		if (node.type === 'CallExpression') {
			const [first, ...others] = node.arguments as Node[];
			for (const { key } of first?.properties ?? [])
				if (
					key?.value?.startsWith?.(MARK) &&
					others.some(({ value }) => value === hash)
				)
					worn.add(Number(key.value.slice(MARK.length)));
		}
		// The tag is written out, maybe with a function for its class.
		const text =
			node.type === 'TemplateLiteral'
				? node.quasis
						.map(({ value }: Node, i: number) => {
							const given = node.expressions[i];
							return value.cooked + (given && wears(given) ? hash : '');
						})
						.join('')
				: node.value;
		if (typeof text !== 'string') return;
		for (const [, index, rest] of text.matchAll(MARKED))
			if (rest.includes(hash)) worn.add(Number(index));
	});
	return worn;
}
