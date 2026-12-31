import { parse } from 'svelte/compiler';
import { Edits } from './edits';
import { type Binding, isLabel, Names, namesOf } from './names';
import { type Component, ISLAND, type Node, walk } from './parse';

/** The full name of what a call calls: `$state.raw`. */
export function calleeOf({ callee }: Node): string {
	if (callee.type === 'Identifier') return callee.name;
	if (callee.type === 'MemberExpression' && !callee.computed)
		return `${calleeOf({ callee: callee.object } as unknown as Node)}.${callee.property.name}`;
	return '';
}

const DERIVED = /^\$derived(\.deep)?(\.by)?$/;
const isDerived = (node?: Node): boolean =>
	node?.type === 'CallExpression' && DERIVED.test(calleeOf(node));
/** One that takes a function, not an expression. */
const isBy = (call: Node): boolean => calleeOf(call).endsWith('.by');

const EFFECT = /^\$effect(\.pre)?$/;
/** A statement that waits for a browser: it leaves with all it holds. */
const waits = (node: Node): boolean =>
	node.type === 'ExpressionStatement' &&
	node.expression.type === 'CallExpression' &&
	/^(\$effect(\.pre)?|onMount)$/.test(calleeOf(node.expression));

/**
 * Turns runes into the plain values they are while a page is drawn: nothing
 * changes until it is over, so state is its first value.
 */
export function plainRunes(
	nodes: unknown,
	edits: Edits,
	{ names, refuse, blame }: Pick<Component, 'names' | 'refuse' | 'blame'>
): void {
	const lazy = deriveLazily(names, edits);
	walk(nodes, (node, parent) => {
		if (waits(node)) {
			blame(node, 'A page has no effects', ISLAND);
			edits.replace(node.start, node.end, ';');
			return false;
		}
		if (node.type === 'PropertyDefinition' && isDerived(node.value)) {
			// A field that follows others is read again each time.
			const [value] = node.value.arguments;
			edits.replace(
				node.start,
				node.key.start,
				node.static ? 'static get ' : 'get '
			);
			edits.replace(node.key.end, value.start, '() { return (');
			edits.replace(value.end, node.end, isBy(node.value) ? ')(); }' : '); }');
		}
		if (node.type !== 'CallExpression') return;
		if (lazy.has(node) || isDerived(parent?.value)) return;
		const rune = calleeOf(node);
		if (!rune.startsWith('$')) return;
		const [value] = node.arguments as Node[];
		if (/^\$(state(\.raw|\.deep)?|bindable)$/.test(rune)) {
			blame(node, `A page has no ${rune}`, ISLAND);
			if (value) edits.unwrap(node, value);
			else edits.replace(node.start, node.end, 'undefined');
		} else if (DERIVED.test(rune))
			edits.unwrap(node, value, ...(isBy(node) ? ['(', ')()'] : []));
		else if (rune === '$props') edits.replace(node.start, node.end, '$props');
		else if (rune === '$props.id')
			edits.replace(node.start, node.end, '$.uid()');
		else if (!EFFECT.test(rune))
			refuse(node, `A page has no ${rune}`, 'use a plain value');
	});
}

/** Every name a piece of code may be reading. */
export function readsOf(nodes: unknown, into = new Set<string>()): Set<string> {
	walk(nodes, (node, parent, key) => {
		if (waits(node)) return false;
		if (node.type === 'Identifier' && !isLabel(parent, key))
			into.add(node.name);
	});
	return into;
}

/** Expressions that cannot fail, and give the same until a name changes. */
const PLAIN =
	/^(Literal|Template(Literal|Element)|(Array|Object|Conditional|Logical|Binary|Unary)Expression|Property|TS(As|Satisfies|NonNull)Expression)$/;

/**
 * Svelte computes what derives when somebody reads it, and once. So does a
 * page: `total` becomes `total()`. Where nothing could tell the difference it
 * stays a plain value.
 */
export function deriveLazily(names: Names, edits: Edits): Set<Node> {
	const done = new Set<Node>();
	const isSettled = (value: Node, start: number): boolean => {
		let settled = true;
		walk(value, (node, parent, key) => {
			if (node.type.startsWith('TS') && !PLAIN.test(node.type)) return false;
			if (node.type === 'Identifier') {
				if (isLabel(parent, key)) return;
				const it = names.of(node);
				settled &&= it
					? !it.changes && !it.code && (it.isHoisted || it.start < start)
					: node.name === 'undefined';
			} else settled &&= PLAIN.test(node.type);
		});
		return settled;
	};
	const lazy: [declarator: Node, bindings: Binding[]][] = [];
	for (const by of new Set(names.all.map((it) => it.by))) {
		if (by.type !== 'VariableDeclarator' || !isDerived(by.init)) continue;
		const bindings = names.all.filter((it) => it.by === by);
		if (bindings.some(({ changes }) => changes)) continue;
		if (!isBy(by.init) && isSettled(by.init.arguments[0], by.start)) continue;
		for (const it of bindings)
			it.code =
				by.id.type === 'Identifier'
					? `${it.name}()`
					: `$derived${by.start}().${it.name}`;
		lazy.push([by, bindings]);
	}
	for (const { name, code, uses } of names.all)
		if (code)
			for (const { node, parent, key } of uses) {
				const isShort = parent?.type === 'Property' && parent.shorthand;
				const isMade = parent?.type === 'NewExpression' && key === 'callee';
				edits.replace(
					node.start,
					node.end,
					isShort ? `${name}: ${code}` : isMade ? `(${code})` : code
				);
			}
	for (const [{ id, init, start, end }, bindings] of lazy) {
		done.add(init);
		const [value] = init.arguments;
		const [open, close] = isBy(init) ? ['', ''] : ['() => (', ')'];
		const isWhole = id.type === 'Identifier';
		// Of a pattern, each name is one of what a single function gives.
		const pick = isWhole
			? ''
			: `, (${edits.read(id)}) => ({ ${bindings.map(({ name }) => name).join(', ')} })`;
		const cell = isWhole ? id.name : `$derived${start}`;
		edits.replace(start, value.start, `${cell} = $.once(${open}`);
		edits.replace(value.end, end, `${close}${pick})`);
	}
	return done;
}

/** Whether to leave out a declaration changes nothing but what it declares. */
function isQuiet(node: Node): boolean {
	if (node.type === 'FunctionDeclaration') return true;
	if (node.type !== 'VariableDeclaration') return false;
	let quiet = true;
	walk(node, (inner) => {
		if (/^(Arrow)?Function/.test(inner.type)) return false;
		if (/^(New|Assignment|Update|TaggedTemplate)Expression$/.test(inner.type))
			quiet = false;
		if (inner.type === 'CallExpression')
			quiet &&= /^\$(state|derived|props$)/.test(calleeOf(inner));
	});
	return quiet;
}

export interface Script {
	/** Imports and what the module declares */
	module: string;
	/** What runs each time it is drawn, given the names its markup reads */
	instance: (reads: Set<string>) => string;
}

export function compileScript(component: Component, edits: Edits): Script {
	const { root, refuse } = component;
	const module = (root.module?.content.body ?? []) as unknown as Node[];
	const body = ((root.instance?.content.body ?? []) as unknown as Node[]).map(
		(node) => {
			if (node.type !== 'ExportNamedDeclaration') return node;
			if (!node.declaration || /^let|var/.test(node.declaration.kind ?? ''))
				refuse(
					node,
					'A component takes no `export let`',
					'read it from $props()'
				);
			// A method for whoever holds the instance, which a page has not.
			return node.declaration as Node;
		}
	);
	const inMarkup: Node[] = [];
	walk(root.fragment, (node) => {
		if (node.type === 'DeclarationTag') inMarkup.push(node.declaration);
	});
	plainRunes([module, body, inMarkup], edits, component);

	const imports = body.filter(({ type }) => type === 'ImportDeclaration');
	const statements = body.filter(
		({ type }) => type !== 'ImportDeclaration' && !type.startsWith('TS')
	);
	return {
		module: [...module, ...imports].map((node) => edits.read(node)).join('\n'),
		instance(reads) {
			const kept = new Set<Node>();
			const names = new Set(reads);
			for (let grown = true; grown;) {
				grown = false;
				for (const node of statements) {
					if (kept.has(node)) continue;
					if (isQuiet(node) && !namesOf(node).some((name) => names.has(name)))
						continue;
					kept.add(node);
					readsOf(node, names);
					grown = true;
				}
			}
			return statements
				.filter((node) => kept.has(node))
				.map((node) => edits.read(node))
				.join('\n');
		}
	};
}

/** A module of runes, `name.svelte.ts`, as a plain one. */
export function compileModule(
	source: string,
	path: string,
	runtime: string
): string {
	// Svelte only parses modules on its way to compile them; a component with
	// nothing but a script is the same program.
	const open = '<script lang="ts">';
	const wrapped = `${open}${source}</script>`;
	const { instance } = parse(wrapped, { modern: true });
	const edits = new Edits(wrapped);
	const body = instance!.content.body as unknown as Node[];
	plainRunes(body, edits, {
		names: new Names(wrapped, body),
		refuse(_, problem) {
			throw new Error(`${path}: ${problem}`);
		},
		blame() {}
	});
	const code = edits.read({
		start: open.length,
		end: open.length + source.length
	});
	return `import * as $ from ${JSON.stringify(runtime)};\n${code}`;
}
