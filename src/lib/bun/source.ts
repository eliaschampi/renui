import type { Edits } from './edits';
import { type Component, type Node, walk } from './parse';
import { namesOf, readsOf } from './script';

export const literal = (value: unknown): string =>
	JSON.stringify(value) ?? 'undefined';

/** What the source of a component tells before anything is drawn. */
export class Source {
	/** Names of the module, the same thing for the whole process. */
	readonly fixed = new Set<string>();
	/** Lists of classes that a name stands for. */
	readonly lists = new Map<string, Node>();
	readonly islands = new Set<string>();
	/** Names of the script its markup reads: what no drawing needs stays out. */
	readonly reads = new Set<string>();
	/** Names that hold the same value in every drawing. */
	readonly #constants = new Map<string, unknown>();

	constructor(
		readonly component: Component,
		readonly edits: Edits
	) {
		this.#collectNames();
	}

	/** The code of an expression of the markup. */
	read(node: Node): string {
		readsOf(node, this.reads);
		return this.edits.read(node);
	}

	#collectNames(): void {
		const { module, instance, fragment } = this.component.root;
		const times = new Map<string, number>();
		const count = (names: string[]) => {
			for (const name of names) times.set(name, (times.get(name) ?? 0) + 1);
		};
		walk([module, instance, fragment], (node) => {
			if (node.type === 'VariableDeclarator') count(namesOf(node.id));
			if (node.params) count(node.params.flatMap(namesOf));
			if (node.type === 'SnippetBlock') count(node.parameters.flatMap(namesOf));
			if (node.type === 'EachBlock')
				count([...(node.context ? namesOf(node.context) : []), node.index]);
			if (node.type.startsWith('Import') && node.local)
				count([node.local.name]);
		});
		const top = (nodes: Node[], inModule: boolean) => {
			for (const outer of nodes) {
				const node = outer.declaration ?? outer;
				if (node.type === 'ImportDeclaration')
					for (const { local } of node.specifiers) {
						this.fixed.add(local.name);
						if (node.source.value.endsWith('.island.svelte'))
							this.islands.add(local.name);
					}
				if (node.type !== 'VariableDeclaration' || node.kind !== 'const')
					continue;
				for (const { id, init } of node.declarations) {
					if (id.type !== 'Identifier' || times.get(id.name) !== 1) continue;
					if (inModule) this.fixed.add(id.name);
					const list = init?.arguments?.[0];
					if (
						list?.type === 'ArrayExpression' &&
						init.callee.name === '$derived'
					)
						this.lists.set(id.name, list);
					const known = init && this.known(init);
					if (known) this.#constants.set(id.name, known.value);
				}
			}
		};
		top((module?.content.body ?? []) as unknown as Node[], true);
		top((instance?.content.body ?? []) as unknown as Node[], false);
		for (const name of this.fixed)
			if (times.get(name) !== 1) this.fixed.delete(name);
	}

	/** The value of an expression when the source alone decides it. */
	known(node: Node): { value: unknown } | undefined {
		switch (node.type) {
			case 'Literal':
				return node.regex ? undefined : { value: node.value };
			case 'Identifier':
				if (node.name === 'undefined') return { value: undefined };
				return this.#constants.has(node.name)
					? { value: this.#constants.get(node.name) }
					: undefined;
			case 'TemplateLiteral': {
				const values = node.expressions.map((it: Node) => this.known(it));
				if (!values.every(Boolean)) return undefined;
				return {
					value: node.quasis
						.map(
							({ value }: Node, i: number) =>
								value.cooked + (i in values ? `${values[i].value}` : '')
						)
						.join('')
				};
			}
			case 'ConditionalExpression': {
				const test = this.known(node.test);
				return (
					test && this.known(test.value ? node.consequent : node.alternate)
				);
			}
			case 'TSAsExpression':
			case 'TSSatisfiesExpression':
			case 'TSNonNullExpression':
				return this.known(node.expression);
		}
		return undefined;
	}

	/** Whether every drawing passes the same thing here. */
	isFixed(node: Node): boolean {
		return (
			Boolean(this.known(node)) ||
			(node.type === 'Identifier' && this.fixed.has(node.name))
		);
	}
}
