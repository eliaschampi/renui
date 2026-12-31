import { relative } from 'node:path';
import { parse } from 'svelte/compiler';
import { Edits } from './edits';
import { type Binding, isLabel, Names, namesOf } from './names';
import { type Component, ISLAND, type Node, reportOn, walk } from './parse';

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
		if (node.type === 'ClassBody') deriveMembers(node, edits);
		if (node.type !== 'CallExpression') return;
		if (lazy.has(node) || (isDerived(node) && parent && isMember(parent)))
			return;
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

/** A field of a class, or what its constructor puts in one. */
const isMember = ({ type, left }: Node): boolean =>
	type === 'PropertyDefinition' ||
	(type === 'AssignmentExpression' && left.object?.type === 'ThisExpression');

/** What derives in a class is two members: one holds it, the other reads it. */
function deriveMembers({ body }: Node, edits: Edits): void {
	const read = (cell: string, name: string, at = '') => `
${at}get ${name}() { return this.${cell}.value; }
${at}set ${name}($value) { this.${cell}.value = $value; }`;
	const nameOf = ({ key, computed }: Node): string =>
		computed ? `[${edits.read(key)}]` : edits.read(key);
	for (const node of body as Node[]) {
		if (node.type === 'PropertyDefinition' && isDerived(node.value)) {
			const at = node.static ? 'static ' : '';
			const cell = `#$derived${node.start}`;
			edits.replace(
				node.start,
				node.end,
				() =>
					`${at}${cell} = ${derivedBy(node.value, edits)};${read(cell, nameOf(node), at)}`
			);
		}
		if (node.kind !== 'constructor') continue;
		for (const { expression: it } of node.value.body.body) {
			if (it?.operator !== '=' || !isMember(it) || !isDerived(it.right))
				continue;
			const cell = `#$derived${it.start}`;
			const name = edits.read(it.left.property);
			const field = body.find(
				(other: Node) =>
					other.type === 'PropertyDefinition' &&
					!other.computed &&
					edits.source.slice(other.key.start, other.key.end) === name
			);
			const { start, end } = field ?? { start: node.start, end: node.start };
			edits.replace(start, end, `${cell};${read(cell, name)}\n`);
			edits.replace(
				it.start,
				it.end,
				() => `this.${cell} = ${derivedBy(it.right, edits)}`
			);
		}
	}
}

/** What makes a value of a call to `$derived`, from which a pattern may pick. */
function derivedBy(call: Node, edits: Edits, pick?: Node, names = ''): string {
	const value = edits.read(call.arguments[0]);
	if (pick) {
		const all = isBy(call) ? `(${value})()` : value;
		return `$.derived(() => { const ${edits.read(pick)} = ${all}; return { ${names} }; })`;
	}
	return `$.derived(${isBy(call) ? value : `() => (${value})`})`;
}

/** Expressions that cannot fail, and give the same until a name changes. */
const PLAIN =
	/^(Literal|TemplateElement|(Array|Object|Conditional|Logical)Expression|Property|TS(As|Satisfies|NonNull)Expression)$/;
/** Operators that take whatever they are given. */
const SAFE = new Set('=== !== ! typeof void'.split(' '));

/**
 * Svelte computes what derives when somebody reads it, and once. So does a
 * page: `total` becomes `total.value`. Where nothing could tell the difference
 * it stays a plain value.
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
			} else
				settled &&=
					PLAIN.test(node.type) ||
					SAFE.has(node.operator) ||
					node.expressions?.length === 0;
		});
		return settled;
	};
	const lazy: [declarator: Node, bindings: Binding[]][] = [];
	for (const by of new Set(names.all.map((it) => it.by))) {
		if (by.type !== 'VariableDeclarator' || !isDerived(by.init)) continue;
		const isWhole = by.id.type === 'Identifier';
		const [value] = by.init.arguments;
		if (isWhole && !isBy(by.init) && isSettled(value, by.start)) continue;
		const bindings = names.all.filter((it) => it.by === by);
		for (const it of bindings)
			it.code =
				isWhole || it.changes
					? `${it.name}.value`
					: `$derived${by.start}.value.${it.name}`;
		lazy.push([by, bindings]);
	}
	for (const { name, code, uses, by } of names.all)
		if (code)
			for (const { node, parent } of uses) {
				// A pattern may read its own names, which it has at hand.
				if (node.start >= by.id.start && node.end <= by.id.end) continue;
				const isShort = parent?.type === 'Property' && parent.shorthand;
				edits.replace(
					node.start,
					node.end,
					isShort ? `${name}: ${code}` : code
				);
			}
	for (const [{ id, init, start, end }, bindings] of lazy) {
		done.add(init);
		const all = bindings.map(({ name }) => name).join(', ');
		const cell = `$derived${start}`;
		// One that takes another value does so without asking for its own.
		const own = bindings
			.filter(({ changes }) => changes)
			.map(({ name }) => `, ${name} = $.derived(() => ${cell}.value.${name})`);
		edits.replace(start, end, () =>
			id.type === 'Identifier'
				? `${id.name} = ${derivedBy(init, edits)}`
				: `${cell} = ${derivedBy(init, edits, id, all)}${own.join('')}`
		);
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
		if (
			/^(New|Assignment|Update|TaggedTemplate)Expression$/.test(inner.type) ||
			inner.operator === 'delete'
		)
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
		module: [...module, ...imports].map((node) => edits.read(node)).join(';\n'),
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
				.join(';\n');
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
	// nothing but a script is the same program. Its line is before those of the
	// module, and a text that says it ends has to say something else as long.
	const open = '<script lang="ts">\n';
	const wrapped = `${open}${source}\n</script>`;
	const { instance } = parse(
		`${open}${source.replaceAll('</script', '<_script')}\n</script>`,
		{ modern: true }
	);
	const edits = new Edits(wrapped);
	const body = instance!.content.body as unknown as Node[];
	const report = reportOn(relative(process.cwd(), path), source);
	plainRunes(body, edits, {
		names: new Names(wrapped, body),
		refuse({ start, ...node }, ...found) {
			throw new Error(
				report({ ...node, start: start - open.length } as Node, ...found)
			);
		},
		blame() {}
	});
	const code = edits.read({
		start: open.length,
		end: open.length + source.length
	});
	return `import * as $ from ${JSON.stringify(runtime)};\n${code}`;
}
