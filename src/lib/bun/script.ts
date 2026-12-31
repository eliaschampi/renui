import { relative } from 'node:path';
import { parse } from 'svelte/compiler';
import { Edits } from './edits';
import { type Binding, isLabel, Names, namesOf } from './names';
import {
	asking,
	type Component,
	ISLAND,
	type Node,
	reportOn,
	walk
} from './parse';

/** The full name of what a call calls: `$state.raw`. */
export function calleeOf({ callee }: Node): string {
	if (callee.type === 'Identifier') return callee.name;
	if (callee.type === 'MemberExpression' && !callee.computed)
		return `${calleeOf({ callee: callee.object } as unknown as Node)}.${callee.property.name}`;
	return '';
}

const DERIVED = /^\$derived(\.deep)?(\.by)?$/;
/** A value without what TypeScript says of it. */
const bare = (node?: Node): Node | undefined =>
	node && /^TS\w+Expression$/.test(node.type) ? bare(node.expression) : node;
/** The call that makes a value derive. */
function derivedOf(value?: Node): Node | undefined {
	const node = bare(value);
	return node?.type === 'CallExpression' && DERIVED.test(calleeOf(node))
		? node
		: undefined;
}
/** One that takes a function, not an expression. */
const isBy = (call: Node): boolean => calleeOf(call).endsWith('.by');

/** What reads a state, and may stand anywhere. */
const OF_NOW: Record<string, [before: string, after: string]> = {
	'$state.eager': ['(', ')'],
	'$state.snapshot': ['$.snapshot((', '))']
};
/** What a rune is on a server, where nothing changes. */
const STILL: Record<string, string> = {
	'$effect.root': '$.onMount',
	'$effect.tracking': 'false'
};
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
	const done = deriveLazily(names, edits);
	/** The calls that stand where a rune may. */
	const placed = new Set<Node | undefined>();
	walk(nodes, (node) => {
		if (waits(node)) {
			blame(node, 'A page has no effects', ISLAND);
			edits.replace(node.start, node.end, ';');
			return false;
		}
		if (node.type === 'VariableDeclarator') placed.add(bare(node.init));
		if (node.type === 'ClassBody') deriveMembers(node, edits, placed, done);
		if (node.type !== 'CallExpression' || done.has(node)) return;
		const rune = calleeOf(node);
		if (!rune.startsWith('$')) return;
		if (rune in OF_NOW) {
			edits.unwrap(node, node.arguments[0], ...OF_NOW[rune]);
			return;
		}
		if (/^\$(state|derived)/.test(rune) && !placed.has(node))
			refuse(
				node,
				`${rune} makes no value here`,
				'give it to a variable, a field of a class or, at the top of a constructor, to `this.name`'
			);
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
		else if (rune in STILL) edits.replace(node.start, node.end, STILL[rune]);
		else refuse(node, `A page has no ${rune}`, 'use a plain value');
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

/** What derives in a class is two members: one holds it, the other reads it. */
function deriveMembers(
	{ body }: Node,
	edits: Edits,
	placed: Set<Node | undefined>,
	done: Set<Node>
): void {
	const read = (cell: string, name: string, at = '') => `
${at}get ${name}() { return this.${cell}.value; }
${at}set ${name}($value) { this.${cell}.value = $value; }`;
	const labelOf = ({ type, name, value }: Node): string =>
		`${type === 'PrivateIdentifier' ? '#' : ''}${name ?? value}`;
	const nameOf = ({ key, computed }: Node): string =>
		computed ? `[${edits.read(key)}]` : edits.read(key);
	for (const node of body as Node[]) {
		if (node.type === 'PropertyDefinition') {
			placed.add(bare(node.value));
			const call = derivedOf(node.value);
			if (!call) continue;
			done.add(call);
			const at = node.static ? 'static ' : '';
			const cell = `#$derived${node.start}`;
			edits.replace(
				node.start,
				node.end,
				() =>
					`${at}${cell} = ${derivedBy(call, edits)};${read(cell, nameOf(node), at)}`
			);
		}
		// One that only says what it takes has no body.
		if (node.kind !== 'constructor' || !node.value.body) continue;
		for (const { expression: it } of node.value.body.body) {
			if (
				it?.operator !== '=' ||
				it.left.object?.type !== 'ThisExpression' ||
				(it.left.computed && it.left.property.type !== 'Literal')
			)
				continue;
			placed.add(bare(it.right));
			const call = derivedOf(it.right);
			if (!call) continue;
			done.add(call);
			const cell = `#$derived${it.start}`;
			const name = edits.read(it.left.property);
			const field = body.find(
				(other: Node) =>
					other.type === 'PropertyDefinition' &&
					!other.computed &&
					!other.static &&
					labelOf(other.key) === labelOf(it.left.property)
			);
			const { start, end } = field ?? { start: node.start, end: node.start };
			edits.replace(start, end, `${cell};${read(cell, name)}\n`);
			edits.replace(
				it.start,
				it.end,
				() => `this.${cell} = ${derivedBy(call, edits)}`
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
					? !it.changes &&
						!it.code &&
						(it.isHoisted || it.start < start) &&
						!it.source
					: node.name === 'undefined';
			} else
				settled &&=
					PLAIN.test(node.type) ||
					SAFE.has(node.operator) ||
					node.expressions?.length === 0;
		});
		return settled;
	};
	const lazy: [declarator: Node, call: Node, bindings: Binding[]][] = [];
	for (const by of new Set(names.all.map((it) => it.by))) {
		const call = by.type === 'VariableDeclarator' && derivedOf(by.init);
		if (!call) continue;
		const isWhole = by.id.type === 'Identifier';
		const [value] = call.arguments;
		if (isWhole && !isBy(call) && isSettled(value, by.start)) continue;
		const bindings = names.all.filter((it) => it.by === by);
		for (const it of bindings)
			it.code =
				isWhole || it.changes
					? `${it.name}.value`
					: `$derived${by.start}.value.${it.name}`;
		lazy.push([by, call, bindings]);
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
	for (const [{ id, start, end }, call, bindings] of lazy) {
		done.add(call);
		const all = bindings.map(({ name }) => name).join(', ');
		const cell = `$derived${start}`;
		// One that takes another value does so without asking for its own.
		const own = bindings
			.filter(({ changes }) => changes)
			.map(({ name }) => `, ${name} = $.derived(() => ${cell}.value.${name})`);
		edits.replace(start, end, () =>
			id.type === 'Identifier'
				? `${id.name} = ${derivedBy(call, edits)}`
				: `${cell} = ${derivedBy(call, edits, id, all)}${own.join('')}`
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
	plainRunes([module, body, root.fragment], edits, component);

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
	const { instance } = asking(
		path,
		() =>
			parse(`${open}${source.replaceAll('</script', '<_script')}\n</script>`, {
				modern: true
			}),
		(line, column) => [line - 1, column]
	);
	const edits = new Edits(wrapped);
	const body = instance!.content.body as unknown as Node[];
	const report = reportOn(relative(process.cwd(), path), source);
	const names = new Names(wrapped, body);
	const refuse: Component['refuse'] = ({ start, ...node }, ...found) => {
		throw new Error(
			report({ ...node, start: start - open.length } as Node, ...found)
		);
	};
	for (const node of body) {
		if (!node.type.startsWith('Export') || node.source) continue;
		const given = node.specifiers?.map(({ local }: Node) => local.name) ?? [];
		given.push(...namesOf(node.declaration));
		for (const { name, level, by } of names.all)
			if (level === 'module' && given.includes(name) && derivedOf(by.init))
				refuse(
					node,
					`${name} derives, and no module can give that away`,
					'export a function that returns it'
				);
	}
	plainRunes(body, edits, { names, refuse, blame() {} });
	const code = edits.read({
		start: open.length,
		end: open.length + source.length
	});
	return `import * as $ from ${JSON.stringify(runtime)};\n${code}`;
}
