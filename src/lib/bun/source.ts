import type { Edits } from './edits';
import { type Component, type Node, walk } from './parse';
import { calleeOf, readsOf } from './script';

export const literal = (value: unknown): string =>
	JSON.stringify(value) ?? 'undefined';

/** What no operator beside it can take apart. */
const WHOLE = new Set([
	'ArrayExpression',
	'CallExpression',
	'Identifier',
	'Literal',
	'MemberExpression',
	'TemplateLiteral'
]);

/** What the source of a component tells before anything is drawn. */
export class Source {
	/** Names of the script its markup reads: what no drawing needs stays out. */
	readonly reads = new Set<string>();

	constructor(
		readonly component: Component,
		readonly edits: Edits
	) {}

	/** A piece of the markup as it goes in the code. */
	read(node: Node): string {
		readsOf(node, this.reads);
		return this.edits.read(node);
	}

	/** An expression of the markup, whatever stands around it. */
	code(node: Node): string {
		const code = this.read(node);
		return WHOLE.has(node.type) ? code : `(${code})`;
	}

	/** The list of classes that a name stands for. */
	listOf(node: Node): Node | undefined {
		if (node.type !== 'Identifier') return node;
		const { names } = this.component;
		const binding = names.of(node);
		const value = binding?.by.init?.arguments?.[0];
		if (
			!value ||
			binding.changes ||
			binding.by.id.type !== 'Identifier' ||
			!/^\$derived(\.deep)?$/.test(calleeOf(binding.by.init))
		)
			return undefined;
		// It is written where it is used, so each name has to mean the same there.
		let isSame = true;
		walk(value, (it) => {
			const own = names.of(it);
			if (own) isSame &&= names.isOnly(own);
		});
		return isSame ? value : undefined;
	}

	/** The value of an expression when the source alone decides it. */
	known(node: Node): { value: unknown } | undefined {
		switch (node.type) {
			case 'Literal':
				return node.regex || node.bigint ? undefined : { value: node.value };
			case 'Identifier':
				if (node.name === 'undefined') return { value: undefined };
				return this.#constant(node);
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

	/** What a name holds in every drawing. */
	#constant(node: Node): { value: unknown } | undefined {
		const { isConst, by } = this.component.names.of(node) ?? {};
		return isConst && by?.id?.type === 'Identifier' && by.init
			? this.known(by.init)
			: undefined;
	}
}
