import { shorthandOf } from './names';
import type { Node } from './parse';
import { attr, attribute, BOOLEAN, classes, styles } from './runtime';
import { type Source, literal } from './source';
import type { Part } from './template';

/** Bindings that show in the HTML. The others tell what the browser measured. */
const SHOWN = new Set(['value', 'checked', 'group', 'open']);
/** Those whose value is not always written as it is. */
const ODD = new Set(['hidden', 'translate']);
/** What an <input> starts with when its value says nothing. */
const FIRST = /^default(Value|Checked)$/;

type Value = { known: unknown } | { code: string };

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
				: { code: this.source.code(expression) };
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
				: `(${this.source.code(value[i].expression)} ?? '')`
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
			: this.source.code(expression);
	}

	/** The value that a control shows. */
	held(node: Node): string | undefined {
		const [value, first] = ['value', 'defaultValue'].map((name) => {
			const own = node.attributes.find((it: Node) => it.name === name);
			return own?.type === 'BindDirective'
				? this.bound(own)
				: own && this.code(own);
		});
		return value && first
			? `[${value}, ${first}].find((it) => it !== undefined)`
			: (value ?? first);
	}
	/** Whether a <select> takes several, when something says so. */
	several(node: Node): string {
		const says: string[] = [];
		for (const it of node.attributes as Node[])
			if (it.name === 'multiple') says.unshift(this.code(it));
			else if (it.type === 'SpreadAttribute')
				says.unshift(`${this.source.code(it.expression)}?.multiple`);
		return says.join(' ?? ');
	}

	draw(node: Node, name: string, svg: boolean): Drawn {
		const { scope } = this.source.component;
		const hash = scope?.elements.has(node.start) ? scope.hash : undefined;
		const { written, styles, switches, content } = this.#sort(node, name);
		// What is written after a spread wins: the spread leaves it out, and the
		// rest is drawn as if there were none.
		const last = written.map(({ type }) => type).lastIndexOf('SpreadAttribute');
		// The value of a field and what it starts with are for the page to weigh.
		const isWeighed = written.some((it) => FIRST.test(it.name));
		const isAfter = (it: Node, index: number): boolean =>
			index > last && (!isWeighed || /^(class|style)$/.test(it.name));
		const after = written.filter(isAfter);
		const given = written.filter((it, index) => !isAfter(it, index));
		const own = after.find((it) => it.name === 'class');
		const style = after.find((it) => it.name === 'style');
		const parts: Part[] = [];
		const isWhole = last < 0;
		if (given.length) {
			if (switches && !own && !isWhole)
				this.source.component.refuse(
					node,
					'A spread may bring the classes that class: adds to',
					'write class={[...]} after it'
				);
			const leaves = after.map((it) => {
				const [asked] = this.#pair(it, node);
				return svg ? asked : asked.toLowerCase();
			});
			const all = node.attributes as Node[];
			const spread = all.map(({ type }) => type).lastIndexOf('SpreadAttribute');
			const value = all.findIndex((it) => it.name === 'value');
			const isShown =
				name === 'select' || (value >= 0 && /^(option|textarea)$/.test(name));
			if (isShown && value < spread)
				this.source.component.refuse(
					node,
					'A spread may bring the value that this shows',
					'write value={...} after it'
				);
			if (content || name === 'select') leaves.push('value');
			if (isWhole) leaves.push('class', 'style');
			const extra = object([
				...(svg ? ['svg: true'] : []),
				...(name === 'input' ? ['input: true'] : []),
				...(hash && !own && !isWhole ? [`scope: ${literal(hash)}`] : []),
				...(styles && !style && !isWhole ? [`styles: ${styles}`] : [])
			]);
			parts.push(this.#spread(node, given, svg, leaves, extra));
		}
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
					styles.push(
						`${literal(it.name)}: ${it.value === true ? this.source.read(shorthandOf(it)) : this.code(it)}`
					);
					break;
				case 'ClassDirective':
					switches.push(
						`${literal(it.name)}: ${this.source.code(it.expression)}`
					);
					break;
				case 'SpreadAttribute':
					written.push(it);
					break;
				case 'Attribute':
				case 'BindDirective': {
					const isBound = it.type === 'BindDirective';
					if (isBound && /^(inner(HTML|Text)|textContent)$/.test(it.name))
						this.source.component.refuse(
							it,
							`A page has nobody to edit what bind:${it.name} follows`,
							'write its value inside'
						);
					if (isBound ? !SHOWN.has(it.name) : /^on[a-z]/.test(it.name)) break;
					// Only a field has them.
					if (FIRST.test(it.name) && name !== 'input') break;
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
				return `...${this.source.code(it.expression)}`;
			const [key, code] = this.#pair(it, node);
			return `${literal(svg ? key : key.toLowerCase())}: ${code}`;
		});
		this.leaves.push(literal(leaves));
		const code = [
			given.length > 1 || !given[0].expression
				? object(pairs)
				: this.source.code(given[0].expression),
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
			const code = `${given}, ${literal(hash)}, ${switches}`;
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
		const list = node && source.listOf(node);
		if (list?.type !== 'ArrayExpression') return undefined;
		const isOpen = (it: Node | null) => !it || it.type === 'SpreadElement';
		if (list.elements.some(isOpen)) return undefined;
		const always = (it: Node): string | undefined => {
			const known = source.known(it)?.value;
			if (/^(string|number)$/.test(typeof known))
				return literal(known ? ` ${known}` : '');
			return it.type === 'TemplateLiteral' && it.quasis[0].value.raw
				? `\` ${source.read(it).slice(1)}`
				: undefined;
		};
		const [first, ...rest] = list.elements as Node[];
		const text = first && source.known(first)?.value;
		const isNamed = first?.type === 'TemplateLiteral' && always(first);
		if (!isNamed && !(text && typeof text === 'string')) return undefined;
		const all = rest.reduce(
			(all, it) => {
				const own = always(it);
				if (own) return `${all} + ${own}`;
				if (it.type === 'LogicalExpression' && it.operator === '&&') {
					const name = always(it.right);
					if (name) return `${all} + (${source.code(it.left)} ? ${name} : '')`;
				}
				// It may take away some of those before.
				return `$.join(${all}, ${source.code(it)})`;
			},
			text ? literal(text) : source.read(first)
		);
		// Whoever takes away the first one leaves a blank.
		return all.includes('$.join(') ? `(${all}).trimStart()` : all;
	}

	#style(style: Node | undefined, set: string | undefined): Part {
		const value: Value = style ? this.value(style) : { known: undefined };
		if ('known' in value && !set) return styles(value.known);
		const code = 'known' in value ? literal(value.known) : value.code;
		return {
			is: 'html',
			code: `$.styles(${set ? `${code}, ${set}` : code})`
		};
	}

	/** One that is only its name and its value. */
	#plain(it: Node, node: Node, svg: boolean): Part {
		const [asked, code] = this.#pair(it, node);
		const name = svg ? asked : asked.toLowerCase();
		// An option without a value would stand for its text.
		if (node.name === 'option' && name === 'value')
			return { is: 'html', code: `$.attr('value', ${code} ?? '')` };
		if (it.type === 'Attribute') {
			if (it.value === true) return ` ${name}=""`;
			const value = this.value(it);
			// What is written as text is there, whatever it says.
			const isText = [it.value].flat().some(({ type }) => type === 'Text');
			if ('known' in value)
				return isText
					? attr(name, value.known)
					: attribute(name, value.known, svg);
		}
		const isFlag = !svg && BOOLEAN.has(name);
		const kind = ODD.has(name) ? 'attribute' : isFlag ? 'flag' : 'attr';
		return { is: 'html', code: `$.${kind}(${literal(name)}, ${code})` };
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
			several ? `(${group} ?? []).includes(${own})` : `${group} === ${own}`
		];
	}
}
