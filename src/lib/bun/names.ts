import type { Node } from './parse';

/** A name that the source declares, and every place that means it. */
export interface Binding {
	name: string;
	/** Where it is declared */
	start: number;
	level: 'module' | 'instance' | 'inner';
	/** Ready before anything runs: an import or a function. */
	isHoisted: boolean;
	isConst: boolean;
	/** The module it comes from */
	source?: string;
	/** What declares it: a declarator, a function or a snippet */
	by: Node;
	/** It gets another value somewhere */
	changes: boolean;
	uses: Use[];
	/** What stands for it in the compiled code, when it is not its name */
	code?: string;
}
interface Use {
	node: Node;
	parent?: Node;
	key?: string;
}

/** The names a pattern or a declaration brings. */
export function namesOf(node: Node): string[] {
	return identifiersOf(node).map(({ name }) => name);
}
function identifiersOf(node: Node | null | undefined): Node[] {
	switch (node?.type) {
		case 'Identifier':
			return [node];
		case 'VariableDeclaration':
			return node.declarations.flatMap(({ id }: Node) => identifiersOf(id));
		case 'ObjectPattern':
			return node.properties.flatMap((it: Node) =>
				identifiersOf(it.value ?? it.argument)
			);
		case 'ArrayPattern':
			return node.elements.flatMap(identifiersOf);
		case 'AssignmentPattern':
			return identifiersOf(node.left);
		case 'RestElement':
			return identifiersOf(node.argument);
		case 'FunctionDeclaration':
		case 'ClassDeclaration':
			return node.id ? [node.id] : [];
		default:
			return [];
	}
}

/** Whether an identifier only labels something, and reads nothing. */
export const isLabel = (parent?: Node, key?: string): boolean =>
	parent?.type === 'MetaProperty' ||
	(key === 'property' &&
		parent?.type === 'MemberExpression' &&
		!parent.computed) ||
	(key === 'key' &&
		/^(Property|PropertyDefinition|MethodDefinition)$/.test(parent!.type) &&
		!parent!.computed) ||
	(key === 'label' && !!parent?.type.endsWith('Statement'));

type Scope = { names: Map<string, Binding>; outer?: Scope };
const TYPES = new Set([
	'implements',
	'returnType',
	'superTypeArguments',
	'superTypeParameters',
	'typeAnnotation',
	'typeArguments',
	'typeParameters'
]);
/** Expressions of TypeScript, which hold one that runs. */
const TYPED = /^TS(As|Satisfies|NonNull|Instantiation|TypeAssertion)/;
/** What a tag may have after its name. */
const END_OF_NAME = /^<([\w$]+)/;

/** Who declares each name of a program, and who only says the same word. */
export class Names {
	/** Those that nobody declares */
	readonly loose: Node[] = [];
	readonly all: Binding[] = [];
	readonly #by = new Map<Node, Binding>();
	#level: Binding['level'] = 'module';

	constructor(
		readonly code: string,
		module: Node[],
		instance: Node[] = [],
		fragment?: Node
	) {
		const top: Scope = { names: new Map() };
		this.#vars(module, top);
		this.#block(module, top);
		this.#level = 'instance';
		const own: Scope = { names: new Map(), outer: top };
		this.#vars(instance, own);
		this.#block(instance, own);
		if (fragment) this.#declareFragment(fragment, own);
		this.#level = 'inner';
		this.#visit(module, top);
		this.#visit(instance, own);
		if (fragment) this.#visit(fragment.nodes, own);
	}

	/** The one that a use means, by its node. */
	of(node: Node): Binding | undefined {
		return this.#by.get(node);
	}
	isOnly({ name }: Binding): boolean {
		return this.all.filter((it) => it.name === name).length === 1;
	}

	#declare(
		{ names }: Scope,
		ids: Node[],
		by: Node,
		more: Partial<Binding> = {}
	): void {
		for (const { name, start } of ids) {
			const binding: Binding = {
				name,
				start,
				by,
				level: this.#level,
				isHoisted: false,
				isConst: false,
				changes: false,
				uses: [],
				...more
			};
			names.set(name, binding);
			this.all.push(binding);
		}
	}

	/** A `var` belongs to the function around it, not to its block. */
	#vars(body: unknown, scope: Scope): void {
		if (Array.isArray(body)) for (const it of body) this.#vars(it, scope);
		if (!body || typeof body !== 'object' || !('type' in body)) return;
		const node = body as Node;
		if (node.type.includes('Function') || node.type.startsWith('Class')) return;
		if (node.type === 'VariableDeclaration' && node.kind === 'var')
			for (const it of node.declarations)
				this.#declare(scope, identifiersOf(it.id), it);
		for (const [name, child] of Object.entries(node))
			if (typeof child === 'object' && !NOT_CODE.has(name))
				this.#vars(child, scope);
	}
	/** Takes down what the statements of a block declare. */
	#block(statements: Node[], scope: Scope): void {
		for (const outer of statements) {
			const node = outer.declaration ?? outer;
			if (node.type === 'VariableDeclaration') {
				if (node.kind === 'var') continue;
				for (const it of node.declarations)
					this.#declare(scope, identifiersOf(it.id), it, {
						isConst: node.kind === 'const'
					});
			} else if (node.type === 'ImportDeclaration')
				for (const it of node.specifiers)
					this.#declare(scope, [it.local], it, {
						isHoisted: true,
						source: node.source.value
					});
			else
				this.#declare(scope, identifiersOf(node), node, {
					isHoisted: node.type === 'FunctionDeclaration'
				});
		}
	}
	#declareFragment({ nodes }: Node, scope: Scope): void {
		for (const node of nodes as Node[]) {
			if (node.type === 'SnippetBlock')
				this.#declare(scope, [node.expression], node, { isHoisted: true });
			if (/^(Const|Declaration)Tag$/.test(node.type))
				this.#block([node.declaration], scope);
		}
	}

	#use(name: string, node: Node, scope: Scope, more: Partial<Use> = {}) {
		for (let at: Scope | undefined = scope; at; at = at.outer) {
			const binding = at.names.get(name);
			if (!binding) continue;
			binding.uses.push({ node, ...more });
			this.#by.set(node, binding);
			return binding;
		}
		this.loose.push(node);
		return undefined;
	}

	/** What a pattern reads: the values it falls back to. */
	#pattern(node: Node | null | undefined, scope: Scope): void {
		if (node?.type === 'AssignmentPattern') {
			this.#pattern(node.left, scope);
			this.#visit(node.right, scope);
		} else if (node?.type === 'ObjectPattern')
			for (const it of node.properties) {
				if (it.computed) this.#visit(it.key, scope);
				this.#pattern(it.value ?? it.argument, scope);
			}
		else if (node?.type === 'ArrayPattern')
			for (const it of node.elements) this.#pattern(it, scope);
		else if (node?.type === 'RestElement') this.#pattern(node.argument, scope);
	}

	/** Something on its left takes another value. */
	#assign(target: Node, scope: Scope, parent?: Node): void {
		switch (target?.type) {
			case 'Identifier': {
				const binding = this.#use(target.name, target, scope, { parent });
				if (binding) binding.changes = true;
				return;
			}
			case 'ObjectPattern':
				for (const it of target.properties) {
					if (it.computed) this.#visit(it.key, scope);
					this.#assign(it.value ?? it.argument, scope, it);
				}
				return;
			case 'ArrayPattern':
				for (const it of target.elements) this.#assign(it, scope);
				return;
			case 'AssignmentPattern':
				this.#assign(target.left, scope, parent);
				return this.#visit(target.right, scope);
			case 'RestElement':
				return this.#assign(target.argument, scope);
			default:
				if (target) this.#visit(target, scope);
		}
	}

	#visit(node: unknown, scope: Scope, parent?: Node, key?: string): void {
		if (Array.isArray(node)) {
			for (const it of node) this.#visit(it, scope, parent, key);
			return;
		}
		if (!node || typeof node !== 'object' || !('type' in node)) return;
		const it = node as Node;
		if (it.type.startsWith('TS') && !TYPED.test(it.type)) return;
		const inner = (): Scope => ({ names: new Map(), outer: scope });
		switch (it.type) {
			case 'Identifier':
				if (!isLabel(parent, key))
					this.#use(it.name, it, scope, { parent, key });
				return;
			case 'ImportDeclaration':
			case 'ExportSpecifier':
				return;
			case 'VariableDeclarator':
				this.#pattern(it.id, scope);
				return this.#visit(it.init, scope, it, 'init');
			case 'FunctionDeclaration':
			case 'FunctionExpression':
			case 'ArrowFunctionExpression': {
				const own = inner();
				if (it.type === 'FunctionExpression' && it.id)
					this.#declare(own, [it.id], it, { isHoisted: true });
				this.#declare(own, it.params.flatMap(identifiersOf), it);
				for (const param of it.params) this.#pattern(param, own);
				this.#vars(it.body, own);
				return this.#visit(it.body, own, it, 'body');
			}
			case 'ClassDeclaration':
			case 'ClassExpression':
				this.#visit(it.superClass, scope, it, 'superClass');
				return this.#visit(it.body, scope);
			case 'BlockStatement':
			case 'StaticBlock': {
				const own = inner();
				this.#block(it.body, own);
				return this.#visit(it.body, own);
			}
			case 'SwitchStatement': {
				const own = inner();
				this.#visit(it.discriminant, scope);
				for (const { consequent } of it.cases) this.#block(consequent, own);
				return this.#visit(it.cases, own);
			}
			case 'ForStatement':
			case 'ForInStatement':
			case 'ForOfStatement': {
				const own = inner();
				const first = it.init ?? it.left;
				if (first?.type === 'VariableDeclaration') this.#block([first], own);
				else if (it.left) this.#assign(it.left, scope);
				if (it.left?.type !== 'VariableDeclaration')
					this.#visit(it.init, own, it, 'init');
				else this.#visit(it.left, own);
				for (const part of ['test', 'update', 'right', 'body'])
					this.#visit(it[part], own, it, part);
				return;
			}
			case 'CatchClause': {
				const own = inner();
				this.#declare(own, identifiersOf(it.param), it);
				this.#pattern(it.param, own);
				return this.#visit(it.body, own);
			}
			case 'AssignmentExpression':
				this.#assign(it.left, scope);
				return this.#visit(it.right, scope, it, 'right');
			case 'UpdateExpression':
				return this.#assign(it.argument, scope);
			case 'EachBlock': {
				const own = inner();
				this.#visit(it.expression, scope, it, 'expression');
				this.#declare(own, identifiersOf(it.context), it);
				if (it.index)
					this.#declare(own, [{ ...it, name: it.index } as Node], it);
				this.#pattern(it.context, own);
				this.#visit(it.key, own, it, 'key');
				this.#visit(it.body, own);
				return this.#visit(it.fallback, scope);
			}
			case 'SnippetBlock': {
				const own = inner();
				this.#declare(own, it.parameters.flatMap(identifiersOf), it);
				for (const param of it.parameters) this.#pattern(param, own);
				return this.#visit(it.body, own);
			}
			case 'Fragment': {
				const own = inner();
				this.#declareFragment(it, own);
				return this.#visit(it.nodes, own);
			}
			case 'Component': {
				const id = this.tagOf(it);
				this.#use(id.name, it, scope, { node: id });
				break;
			}
			case 'StyleDirective':
				if (it.value === true) {
					const id = shorthandOf(it);
					this.#use(id.name, it, scope, { node: id });
				}
		}
		for (const [name, child] of Object.entries(it))
			if (typeof child === 'object' && !NOT_CODE.has(name) && !TYPES.has(name))
				this.#visit(child, scope, it, name);
	}

	/** The first name of `<a.b />`. */
	tagOf({ start }: Node): Node {
		const [, name] = END_OF_NAME.exec(this.code.slice(start))!;
		return {
			type: 'Identifier',
			name,
			start: start + 1,
			end: start + 1 + name.length
		};
	}
}

/** The name in `style:name`, which is also its value. */
export function shorthandOf({ name, start }: Node): Node {
	const at = start + 'style:'.length;
	return { type: 'Identifier', name, start: at, end: at + name.length };
}
const NOT_CODE = new Set([
	'comments',
	'loc',
	'leadingComments',
	'metadata',
	'name_loc'
]);
