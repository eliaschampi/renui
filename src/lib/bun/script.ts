import { parse } from 'svelte/compiler';
import { Edits } from './edits';
import { type Component, type Node, walk } from './parse';

const ISLAND =
	'move the state into a component whose name ends in .island.svelte';

/** The full name of what a call calls: `$state.raw`. */
export function calleeOf({ callee }: Node): string {
	if (callee.type === 'Identifier') return callee.name;
	if (callee.type === 'MemberExpression' && !callee.computed)
		return `${calleeOf({ callee: callee.object } as unknown as Node)}.${callee.property.name}`;
	return '';
}

const EFFECT = /^\$effect(\.pre)?$/;
/** A statement that waits for a browser: it leaves with all it holds. */
const waits = (node: Node): boolean =>
	node.type === 'ExpressionStatement' &&
	node.expression.type === 'CallExpression' &&
	/^(\$effect(\.pre)?|onMount)$/.test(calleeOf(node.expression));

/**
 * Turns runes into the plain values they are while a page is drawn: nothing
 * changes until it is over, so state is its first value and what derives from
 * it is computed once.
 */
export function plainRunes(
	nodes: unknown,
	edits: Edits,
	refuse: Component['refuse'],
	own = false
): void {
	walk(nodes, (node) => {
		if (waits(node)) {
			if (own) refuse(node, 'A page has no effects', ISLAND);
			edits.replace(node.start, node.end);
			return false;
		}
		if (node.type !== 'CallExpression') return;
		const rune = calleeOf(node);
		if (!rune.startsWith('$')) return;
		const [value] = node.arguments as Node[];
		if (/^\$(state(\.raw)?|bindable)$/.test(rune)) {
			if (own) refuse(node, `A page has no ${rune}`, ISLAND);
			if (value) edits.unwrap(node, value);
			else edits.replace(node.start, node.end, 'undefined');
		} else if (rune === '$derived') edits.unwrap(node, value);
		else if (rune === '$derived.by') edits.unwrap(node, value, '(', ')()');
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
		if (node.type !== 'Identifier') return;
		const isLabel =
			(parent?.type === 'MemberExpression' &&
				key === 'property' &&
				!parent.computed) ||
			(parent?.type === 'Property' && key === 'key' && !parent.shorthand);
		if (!isLabel) into.add(node.name);
	});
	return into;
}

/** The names a pattern or a declaration brings. */
export function namesOf(node: Node): string[] {
	if (node.type === 'Identifier') return [node.name];
	if (node.type === 'VariableDeclaration')
		return node.declarations.flatMap(({ id }: Node) => namesOf(id));
	if (node.type === 'ObjectPattern')
		return node.properties.flatMap((it: Node) =>
			namesOf(it.value ?? it.argument)
		);
	if (node.type === 'ArrayPattern')
		return node.elements.flatMap((it: Node | null) => (it ? namesOf(it) : []));
	if (node.type === 'AssignmentPattern') return namesOf(node.left);
	if (node.type === 'RestElement') return namesOf(node.argument);
	return node.id ? [node.id.name] : [];
}

/** Whether to leave out a declaration changes nothing but what it declares. */
function isQuiet(node: Node): boolean {
	if (node.type === 'FunctionDeclaration') return true;
	if (node.type !== 'VariableDeclaration') return false;
	let quiet = true;
	walk(node, (inner) => {
		if (/^(Arrow)?Function/.test(inner.type)) return false;
		if (inner.type === 'NewExpression') quiet = false;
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

export function compileScript(
	{ root, refuse }: Component,
	edits: Edits,
	own: boolean
): Script {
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
	plainRunes([module, body], edits, refuse, own);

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
export function compileModule(source: string, path: string): string {
	// Svelte only parses modules on its way to compile them; a component with
	// nothing but a script is the same program.
	const open = '<script lang="ts">';
	const wrapped = `${open}${source}</script>`;
	const { instance } = parse(wrapped, { modern: true });
	const edits = new Edits(wrapped);
	plainRunes(instance!.content.body, edits, (_, problem) => {
		throw new Error(`${path}: ${problem}`);
	});
	return edits.read({ start: open.length, end: open.length + source.length });
}
