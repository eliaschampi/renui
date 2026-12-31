import { parse } from 'svelte/compiler';
import { Edits } from './edits';
import { type Component, ISLAND, isLabel, type Node, walk } from './parse';

/** The full name of what a call calls: `$state.raw`. */
export function calleeOf({ callee }: Node): string {
	if (callee.type === 'Identifier') return callee.name;
	if (callee.type === 'MemberExpression' && !callee.computed)
		return `${calleeOf({ callee: callee.object } as unknown as Node)}.${callee.property.name}`;
	return '';
}

const isDerived = (node?: Node): boolean =>
	node?.type === 'CallExpression' && /^\$derived(\.by)?$/.test(calleeOf(node));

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
	{ refuse, blame }: Pick<Component, 'refuse' | 'blame'>
): void {
	walk(nodes, (node, parent) => {
		if (waits(node)) {
			blame(node, 'A page has no effects', ISLAND);
			edits.replace(node.start, node.end);
			return false;
		}
		if (node.type === 'PropertyDefinition' && isDerived(node.value)) {
			// A field that follows others is read again each time.
			const isBy = calleeOf(node.value) === '$derived.by';
			const [value] = node.value.arguments;
			edits.replace(node.start, node.start, 'get ');
			edits.replace(node.key.end, value.start, '() { return (');
			edits.replace(value.end, node.end, isBy ? ')(); }' : '); }');
		}
		if (node.type !== 'CallExpression' || isDerived(parent?.value)) return;
		const rune = calleeOf(node);
		if (!rune.startsWith('$')) return;
		const [value] = node.arguments as Node[];
		if (/^\$(state(\.raw)?|bindable)$/.test(rune)) {
			blame(node, `A page has no ${rune}`, ISLAND);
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
		if (!isLabel(parent, key)) into.add(node.name);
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

/** Visits the code that runs with a statement, and not what it only declares. */
const walkNow = (node: Node, visit: (node: Node) => void): void =>
	walk(node, (inner) => {
		if (/^(Arrow)?Function/.test(inner.type)) return false;
		visit(inner);
	});

/**
 * What derives is computed once, where it is written: Svelte would wait until
 * somebody reads it, so what it reads has to be settled by then.
 */
function checkDerived(statements: Node[], { refuse }: Component): void {
	/** Names that are not ready, from the last statement to the first. */
	const pending = new Set<string>();
	for (let i = statements.length - 1; i >= 0; i--) {
		const node = statements[i];
		walkNow(node, (inner) => {
			if (!isDerived(inner)) return;
			const own = new Set<string>();
			walk(inner, ({ type, params, id }) => {
				if (params) for (const name of params.flatMap(namesOf)) own.add(name);
				if (type === 'VariableDeclarator')
					for (const name of namesOf(id)) own.add(name);
			});
			const late = [...readsOf(inner.arguments)].find(
				(name) => pending.has(name) && !own.has(name)
			);
			if (late)
				refuse(
					inner,
					`This derives from \`${late}\`, which changes further down`,
					'write it after that'
				);
		});
		walkNow(node, ({ type, left, argument }) => {
			const target = type === 'UpdateExpression' ? argument : left;
			if (/^(Assignment|Update)Expression$|^For(Of|In)/.test(type))
				for (const name of namesOf(target)) pending.add(name);
		});
		if (node.type !== 'FunctionDeclaration')
			for (const name of namesOf(node)) pending.add(name);
	}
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
	plainRunes([module, body], edits, component);

	const imports = body.filter(({ type }) => type === 'ImportDeclaration');
	const statements = body.filter(
		({ type }) => type !== 'ImportDeclaration' && !type.startsWith('TS')
	);
	checkDerived(statements, component);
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
	plainRunes(instance!.content.body, edits, {
		refuse(_, problem) {
			throw new Error(`${path}: ${problem}`);
		},
		blame() {}
	});
	return edits.read({ start: open.length, end: open.length + source.length });
}
