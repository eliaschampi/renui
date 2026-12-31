import type { Node } from './parse';
import { BOOLEAN, classes, quoted } from './runtime';
import { type Source, literal } from './source';
import type { Part } from './template';

/** Bindings that tell what the browser measured or holds: nothing to draw. */
const READ_BACK =
	/^(this|files|indeterminate|(client|offset|content|scroll)[A-Z]\w+)$/;

type Value = { known: unknown } | { code: string; node?: Node };

/** What the attributes of one element come to. */
interface Drawn {
	parts: Part[];
	/** The text of a text area, which it takes as its value. */
	content?: Part[];
}
interface Sorted extends Pick<Drawn, 'content'> {
	/** Those that are written in the tag, in their order. */
	written: Node[];
	/** An object with what `style:` sets */
	styles?: string;
	/** An object with what `class:` turns on */
	switches?: string;
}

const object = (pairs: string[]): string | undefined =>
	pairs.length ? `{ ${pairs.join(', ')} }` : undefined;

/** Writes the attributes of elements and reads those of components. */
export class Attributes {
	/** For each spread, the attributes it leaves to what is written after it. */
	readonly leaves: string[] = [];

	constructor(readonly source: Source) {}

	/** What an attribute holds: known now, or the code that gives it. */
	value({ value }: Node): Value {
		if (value === true) return { known: true };
		if (!Array.isArray(value)) {
			const { expression } = value;
			const known = this.source.known(expression);
			return known
				? { known: known.value }
				: { code: this.source.read(expression), node: expression };
		}
		if (value.length === 1 && value[0].type !== 'Text')
			return this.value({ ...value[0], value: value[0] });
		const pieces = value.map((it: Node) =>
			it.type === 'Text' ? { value: it.data } : this.source.known(it.expression)
		);
		if (pieces.every(Boolean))
			return { known: pieces.map((it) => it!.value ?? '').join('') };
		const code = pieces.map((it, i) =>
			it
				? literal(`${it.value ?? ''}`)
				: `(${this.source.read(value[i].expression)} ?? '')`
		);
		return { code: `'' + ${code.join(' + ')}` };
	}

	/** What an attribute holds, always as code. */
	code(attribute: Node): string {
		const value = this.value(attribute);
		return 'known' in value ? literal(value.known) : value.code;
	}

	/** What a binding holds: a value, or the first of a pair of functions. */
	bound({ expression }: Node): string {
		return expression.type === 'SequenceExpression'
			? `(${this.source.read(expression.expressions[0])})()`
			: this.source.read(expression);
	}

	/** The value that a control shows. */
	held(node: Node): string | undefined {
		const value = node.attributes.find((it: Node) => it.name === 'value');
		if (!value) return undefined;
		return value.type === 'BindDirective'
			? this.bound(value)
			: this.code(value);
	}

	draw(node: Node, name: string, svg: boolean): Drawn {
		const { scope } = this.source.component;
		const hash = scope?.elements.has(node.start) ? scope.hash : undefined;
		const { written, styles, switches, content } = this.#sort(node, name);
		// What is written after a spread wins: the spread leaves it out, and the
		// rest is drawn as if there were none.
		const last = written.map(({ type }) => type).lastIndexOf('SpreadAttribute');
		const after = written.slice(last + 1);
		const own = after.find((it) => it.name === 'class');
		const style = after.find((it) => it.name === 'style');
		const parts: Part[] = [];
		if (last >= 0) {
			if (switches && !own)
				this.source.component.refuse(
					node,
					'A spread may bring the classes that class: adds to',
					'write class={[...]} after it'
				);
			const leaves = after.map((it) => this.#pair(it, node)[0].toLowerCase());
			if (content || name === 'select') leaves.push('value');
			const more = object([
				...(svg ? ['svg: true'] : []),
				...(hash && !own ? [`scope: ${literal(hash)}`] : []),
				...(styles && !style ? [`styles: ${styles}`] : [])
			]);
			parts.push(
				this.#spread(node, written.slice(0, last + 1), svg, leaves, more)
			);
		}
		const isWhole = last < 0;
		if (own || (isWhole && (hash || switches)))
			parts.push(...this.#class(own, hash, switches));
		if (style || (isWhole && styles)) parts.push(this.#style(style, styles));
		for (const it of after)
			if (it !== own && it !== style) parts.push(this.#plain(it, node, svg));
		return { parts, content };
	}

	/** Each attribute with those that are drawn as it is. */
	#sort(node: Node, name: string): Sorted {
		const written: Node[] = [];
		const styles: string[] = [];
		const switches: string[] = [];
		let content: Part[] | undefined;
		for (const it of node.attributes as Node[]) {
			switch (it.type) {
				case 'StyleDirective':
					if (it.modifiers.length)
						this.source.component.refuse(
							it,
							'A style takes no modifier',
							'let its layer decide'
						);
					if (it.value === true) this.source.reads.add(it.name);
					styles.push(
						`${literal(it.name)}: ${it.value === true ? it.name : this.code(it)}`
					);
					break;
				case 'ClassDirective':
					switches.push(
						`${literal(it.name)}: ${this.source.read(it.expression)}`
					);
					break;
				case 'SpreadAttribute':
					written.push(it);
					break;
				case 'Attribute':
				case 'BindDirective': {
					const isBound = it.type === 'BindDirective';
					if (isBound ? READ_BACK.test(it.name) : /^on[a-z]/.test(it.name))
						break;
					// The options of a select show it, and the text of a text area.
					if (it.name === 'value' && name === 'select') break;
					if (it.name === 'value' && name === 'textarea') {
						const code = isBound ? this.bound(it) : this.code(it);
						content = [{ is: 'html', code: `$.text(${code})` }];
					} else written.push(it);
				}
			}
		}
		return {
			written,
			content,
			styles: object(styles),
			switches: object(switches)
		};
	}

	/** A spread, with what is written before it. */
	#spread(
		node: Node,
		given: Node[],
		svg: boolean,
		leaves: string[],
		more?: string
	): Part {
		const pairs = given.map((it) => {
			if (it.type === 'SpreadAttribute')
				return `...${this.source.read(it.expression)}`;
			const [key, code] = this.#pair(it, node);
			return `${literal(svg ? key : key.toLowerCase())}: ${code}`;
		});
		this.leaves.push(literal(leaves));
		const code = [
			given.length > 1
				? object(pairs)
				: `(${this.source.read(given[0].expression)})`,
			`$leaves[${this.leaves.length - 1}]`,
			...(more ? [more] : [])
		];
		return { is: 'html', code: `$.attributes(${code.join(', ')})` };
	}

	#class(
		own: Node | undefined,
		hash: string | undefined,
		switches: string | undefined
	): Part[] {
		const value: Value = own ? this.value(own) : { known: '' };
		if (switches) {
			const given = 'known' in value ? literal(value.known) : value.code;
			const code = `[${given}, ${literal(hash)}, ${switches}]`;
			return [{ is: 'html', code: `$.classes(${code})` }];
		}
		const list = this.#list(own?.value.expression);
		if (list)
			return [
				' class="',
				{ is: 'html', code: `$.quoted(${list})` },
				hash ? ` ${hash}"` : '"'
			];
		if ('known' in value) {
			const { known } = value;
			return [
				classes(
					typeof known === 'string' ? known.replace(/\s+/g, ' ').trim() : known,
					hash
				)
			];
		}
		const code = hash ? `${value.code}, ${literal(hash)}` : value.code;
		return [{ is: 'html', code: `$.classes(${code})` }];
	}

	/**
	 * The classes of a list as one text, written out when it starts with a name
	 * that is always there: most lists do, and nothing is left to go through.
	 */
	#list(node: Node | undefined): string | undefined {
		const { source } = this;
		const list =
			node?.type === 'Identifier' ? source.lists.get(node.name) : node;
		if (list?.type !== 'ArrayExpression') return undefined;
		const always = (it: Node): string | undefined => {
			const known = source.known(it);
			if (known) return known.value ? literal(` ${known.value}`) : `''`;
			return it.type === 'TemplateLiteral' && it.quasis[0].value.raw
				? `\` ${source.read(it).slice(1)}`
				: undefined;
		};
		const [first, ...rest] = list.elements as Node[];
		const start = source.known(first)?.value;
		if (!start || typeof start !== 'string') return undefined;
		const pieces = rest.map((it) => {
			const own = always(it);
			if (own) return own;
			if (it.type === 'LogicalExpression' && it.operator === '&&') {
				const name = always(it.right);
				if (name) return `(${source.read(it.left)} ? ${name} : '')`;
			}
			return `$.more(${source.read(it)})`;
		});
		return [literal(start), ...pieces].join(' + ');
	}

	#style(style: Node | undefined, styles: string | undefined): Part {
		const value: Value = style ? this.value(style) : { known: undefined };
		if ('known' in value && !styles) return ` style="${quoted(value.known)}"`;
		const code = 'known' in value ? literal(value.known) : value.code;
		return {
			is: 'html',
			code: `$.styles(${styles ? `${code}, ${styles}` : code})`
		};
	}

	/** One that is only its name and its value. */
	#plain(it: Node, node: Node, svg: boolean): Part {
		const key = svg ? it.name : it.name.toLowerCase();
		const value = it.type === 'Attribute' ? this.value(it) : undefined;
		if (value && 'known' in value) {
			const { known } = value;
			if (BOOLEAN.has(key)) return known ? ` ${key}=""` : '';
			if (it.value === true) return ` ${key}=""`;
			return known == null ? '' : ` ${key}="${quoted(known)}"`;
		}
		const [name, code] = this.#pair(it, node);
		const kind = BOOLEAN.has(name) ? 'flag' : 'attr';
		return {
			is: 'html',
			code: `$.${kind}(${literal(svg ? name : name.toLowerCase())}, ${code})`
		};
	}

	/** An attribute as its name and the code of its value. */
	#pair(it: Node, node: Node): [string, string] {
		if (it.type === 'Attribute') return [it.name, this.code(it)];
		if (it.name !== 'group') return [it.name, this.bound(it)];
		const own = this.held(node);
		const type = node.attributes.find((other: Node) => other.name === 'type');
		const several = type && this.code(type) === '"checkbox"';
		const group = this.bound(it);
		return [
			'checked',
			several ? `${group}.includes(${own})` : `${group} === ${own}`
		];
	}
}
