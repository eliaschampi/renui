import type { Edits } from './edits';
import type { Component, Node } from './parse';
import { walk } from './parse';
import { BOOLEAN, classes, quoted, text } from './runtime';
import { namesOf, readsOf } from './script';

/**
 * A drawing is a list of parts: HTML that never changes, an expression that
 * gives HTML, or code around more parts.
 */
export type Part =
	| string
	| { is: 'html'; code: string }
	| { is: 'code'; code: string }
	| { is: 'if'; test: string; yes: Part[]; no: Part[] }
	| { is: 'block'; open: string; parts: Part[]; close: string };

const VOID = new Set(
	'area base br col embed hr img input link meta param source track wbr'.split(
		' '
	)
);
/** Where the parser of HTML drops the blanks between two children. */
const NO_BLANKS = new Set(
	'select tr table tbody thead tfoot colgroup datalist'.split(' ')
);
const SVG = new Set(
	`animate circle clipPath defs ellipse filter foreignObject g image line
	linearGradient marker mask path pattern polygon polyline radialGradient rect
	stop svg symbol text textPath tspan use`.split(/\s+/)
);
const DECLARED = new Set([
	'ConstTag',
	'SnippetBlock',
	'SvelteHead',
	'TitleElement'
]);
/** Bindings that tell what the browser measured or holds: nothing to draw. */
const READ_BACK =
	/^(this|files|indeterminate|(client|offset|content|scroll)[A-Z]\w+)$/;

interface Place {
	svg: boolean;
	/** Blanks are kept as they are */
	exact: boolean;
	parent?: string;
}
const PAGE: Place = { svg: false, exact: false };

const isBlank = (node: Node | undefined): boolean =>
	node?.type === 'Text' && !/\S/.test(node.data);

/** The children that draw something, with the blanks HTML would keep. */
function childrenOf(nodes: Node[], { exact, svg, parent }: Place): Node[] {
	const drawn: Node[] = [];
	for (const node of nodes) {
		if (node.type === 'Comment' || DECLARED.has(node.type)) continue;
		const last = drawn.at(-1);
		// What stood between two texts is gone, so they are one.
		if (node.type === 'Text' && last?.type === 'Text') {
			const data = exact
				? last.data + node.data
				: `${last.data}${node.data}`.replace(/[ \t\r\n]+/g, ' ');
			drawn[drawn.length - 1] = { ...last, data };
		} else drawn.push(node);
	}
	if (exact) return drawn;
	while (isBlank(drawn[0])) drawn.shift();
	while (isBlank(drawn.at(-1))) drawn.pop();
	return drawn.flatMap((node, i) => {
		if (node.type !== 'Text') return [node];
		let { data } = node;
		const [before, after] = [drawn[i - 1], drawn[i + 1]];
		// Next to an expression they are one text, and the blanks are the author's.
		if (before?.type !== 'ExpressionTag')
			data = data.replace(/^[ \t\r\n]+/, before ? ' ' : '');
		if (after?.type !== 'ExpressionTag')
			data = data.replace(/[ \t\r\n]+$/, after ? ' ' : '');
		const drops = svg ? parent !== 'text' : NO_BLANKS.has(parent ?? '');
		return data && !(data === ' ' && drops) ? [{ ...node, data }] : [];
	});
}

const literal = (value: unknown): string =>
	JSON.stringify(value) ?? 'undefined';

export class Template {
	/** Components whose props never change, each with a cell for its drawing. */
	stills = 0;
	/** For each spread, the attributes it leaves to what is written after it. */
	readonly leaves: string[] = [];
	#loops = 0;
	/** Names that hold the same value in every drawing. */
	readonly #constants = new Map<string, unknown>();
	/** Lists of classes that a name stands for. */
	readonly #lists = new Map<string, Node>();
	/** Names of the module, the same thing for the whole process. */
	readonly #fixed = new Set<string>();

	readonly #islands = new Set<string>();
	/** Names of the script its markup reads: what no drawing needs stays out. */
	readonly reads = new Set<string>();

	constructor(
		readonly component: Component,
		readonly edits: Edits
	) {
		this.#collectNames();
	}

	#read(node: Node): string {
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
						this.#fixed.add(local.name);
						if (node.source.value.endsWith('.island.svelte'))
							this.#islands.add(local.name);
					}
				if (node.type !== 'VariableDeclaration' || node.kind !== 'const')
					continue;
				for (const { id, init } of node.declarations) {
					if (id.type !== 'Identifier' || times.get(id.name) !== 1) continue;
					if (inModule) this.#fixed.add(id.name);
					const list = init?.arguments?.[0];
					if (
						list?.type === 'ArrayExpression' &&
						init.callee.name === '$derived'
					)
						this.#lists.set(id.name, list);
					const known = init && this.#known(init);
					if (known) this.#constants.set(id.name, known.value);
				}
			}
		};
		top((module?.content.body ?? []) as unknown as Node[], true);
		top((instance?.content.body ?? []) as unknown as Node[], false);
		for (const name of this.#fixed)
			if (times.get(name) !== 1) this.#fixed.delete(name);
	}

	/** The value of an expression when the source alone decides it. */
	#known(node: Node): { value: unknown } | undefined {
		switch (node.type) {
			case 'Literal':
				return node.regex ? undefined : { value: node.value };
			case 'Identifier':
				if (node.name === 'undefined') return { value: undefined };
				return this.#constants.has(node.name)
					? { value: this.#constants.get(node.name) }
					: undefined;
			case 'TemplateLiteral': {
				const values = node.expressions.map((it: Node) => this.#known(it));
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
				const test = this.#known(node.test);
				return (
					test && this.#known(test.value ? node.consequent : node.alternate)
				);
			}
			case 'TSAsExpression':
			case 'TSSatisfiesExpression':
			case 'TSNonNullExpression':
				return this.#known(node.expression);
		}
		return undefined;
	}

	/** Whether every drawing passes the same thing here. */
	#isFixed(node: Node): boolean {
		return (
			Boolean(this.#known(node)) ||
			(node.type === 'Identifier' && this.#fixed.has(node.name))
		);
	}

	/**
	 * What to draw, and apart from it the snippets that need nothing of one
	 * drawing: those belong to the module, which may export them.
	 */
	page(): { module: Part[]; body: Part[] } {
		const { instance, fragment } = this.component.root;
		const nodes = fragment.nodes as unknown as Node[];
		const own = new Set(
			((instance?.content.body ?? []) as unknown as Node[])
				.filter(({ type }) => type !== 'ImportDeclaration')
				.flatMap((node) => namesOf(node.declaration ?? node))
		);
		let shared = nodes.filter(({ type }) => type === 'SnippetBlock');
		for (let count = -1; count !== shared.length;) {
			count = shared.length;
			shared = shared.filter(({ expression, parameters, body }) => {
				const free = [...readsOf([parameters, body])].every(
					(name) => !own.has(name)
				);
				if (!free) own.add(expression.name);
				return free;
			});
		}
		const rest = nodes.filter((node) => !shared.includes(node));
		return {
			module: shared.flatMap((node) => this.#declare(node)),
			body: this.#piece({ type: 'Fragment', nodes: rest } as unknown as Node)
		};
	}

	/** A piece that is drawn somewhere else is SVG when all its elements are. */
	#piece(fragment: Node): Part[] {
		const outer: string[] = [];
		walk(fragment, (node) => {
			if (node.type === 'RegularElement') outer.push(node.name);
			return !/Element$|^Component$|^SnippetBlock$/.test(node.type);
		});
		const svg = outer.length > 0 && outer.every((name) => SVG.has(name));
		return this.#fragment(fragment, { ...PAGE, svg });
	}

	#fragment({ nodes }: Node, place: Place): Part[] {
		const declared = nodes.filter(({ type }: Node) => DECLARED.has(type));
		return [
			...declared.flatMap((node: Node) => this.#declare(node)),
			...childrenOf(nodes, place).flatMap((node) => this.#node(node, place))
		];
	}

	#declare(node: Node): Part[] {
		switch (node.type) {
			case 'ConstTag':
				return [{ is: 'code', code: `${this.#read(node.declaration)};` }];
			case 'SnippetBlock': {
				const parameters = node.parameters.map((it: Node) => this.#read(it));
				return [
					{
						is: 'block',
						open: `function ${node.expression.name}(${parameters.join(', ')}) { let $o = '';`,
						parts: this.#piece(node.body),
						close: 'return $o; }'
					}
				];
			}
			case 'SvelteHead':
				return [
					{
						is: 'block',
						open: `{ let $o = '';`,
						parts: this.#fragment(node.fragment, PAGE),
						close: '$.addHead($o); }'
					}
				];
			default:
				return [
					{
						is: 'block',
						open: `{ let $o = '';`,
						parts: this.#fragment(node.fragment, PAGE),
						close: '$.setTitle($o); }'
					}
				];
		}
	}

	#node(node: Node, place: Place): Part[] {
		switch (node.type) {
			case 'Text':
				return [text(node.data)];
			case 'ExpressionTag': {
				const known = this.#known(node.expression);
				if (known) return [text(known.value)];
				return [{ is: 'html', code: `$.text(${this.#read(node.expression)})` }];
			}
			case 'HtmlTag':
				return [{ is: 'html', code: `$.html(${this.#read(node.expression)})` }];
			case 'RenderTag': {
				const call = this.#read(node.expression);
				const maybe = node.expression.type === 'ChainExpression';
				return [{ is: 'html', code: maybe ? `(${call} ?? '')` : call }];
			}
			case 'IfBlock':
				return this.#if(node, place);
			case 'EachBlock':
				return this.#each(node, place);
			case 'Component':
				return this.#component(node);
			case 'RegularElement':
			case 'SvelteElement':
				return this.#element(node, place);
		}
		return this.component.refuse(
			node,
			`A page has no ${node.type}`,
			'write it with elements, components and blocks'
		);
	}

	#if(node: Node, place: Place): Part[] {
		const inside = { ...place, parent: undefined };
		return [
			{
				is: 'if',
				test: this.#read(node.test),
				yes: this.#fragment(node.consequent, inside),
				no: node.alternate ? this.#fragment(node.alternate, inside) : []
			}
		];
	}

	#each(node: Node, place: Place): Part[] {
		const at = ++this.#loops;
		const [all, index] = [`$list${at}`, node.index ?? `$i${at}`];
		const item = node.context
			? `const ${this.#read(node.context)} = ${all}[${index}];`
			: '';
		const inside = { ...place, parent: undefined };
		const parts: Part[] = [
			{
				is: 'code',
				code: `const ${all} = $.list(${this.#read(node.expression)});`
			},
			{
				is: 'block',
				open: `for (let ${index} = 0; ${index} < ${all}.length; ${index}++) { ${item}`,
				parts: this.#fragment(node.body, inside),
				close: '}'
			}
		];
		if (node.fallback)
			parts.push({
				is: 'block',
				open: `if (!${all}.length) {`,
				parts: this.#fragment(node.fallback, inside),
				close: '}'
			});
		return [{ is: 'block', open: '{', parts, close: '}' }];
	}

	/** What an attribute holds: known now, or the code that gives it. */
	#value({ value }: Node): { known: unknown } | { code: string; node?: Node } {
		if (value === true) return { known: true };
		if (!Array.isArray(value)) {
			const known = this.#known(value.expression);
			return known
				? { known: known.value }
				: { code: this.#read(value.expression), node: value.expression };
		}
		const pieces = value.map((it: Node) =>
			it.type === 'Text' ? { value: it.data } : this.#known(it.expression)
		);
		if (pieces.length === 1 && value[0].type !== 'Text')
			return this.#value({ ...value[0], value: value[0] });
		if (pieces.every(Boolean))
			return { known: pieces.map((it) => it!.value ?? '').join('') };
		const code = pieces.map((it, i) =>
			it
				? literal(`${it.value ?? ''}`)
				: `(${this.#read(value[i].expression)} ?? '')`
		);
		return { code: `'' + ${code.join(' + ')}` };
	}
	#code(attribute: Node): string {
		const value = this.#value(attribute);
		return 'known' in value ? literal(value.known) : value.code;
	}

	/** An island goes on in the browser with what JSON can carry there. */
	#checkIsland(node: Node): void {
		if (!this.#islands.has(node.name)) return;
		const strays = [...node.attributes, ...node.fragment.nodes].filter(
			({ type, value }: Node) =>
				type === 'SnippetBlock' ||
				(type === 'Attribute' && /Function/.test(value.expression?.type ?? ''))
		);
		const [stray] = childrenOf(node.fragment.nodes, PAGE).concat(strays);
		if (stray)
			this.component.refuse(
				stray,
				'An island takes only data',
				'write what it draws and does inside the island'
			);
	}

	#component(node: Node): Part[] {
		this.#checkIsland(node);
		const parts: Part[] = [];
		const props: string[] = [];
		let fixed = true;
		for (const attribute of node.attributes as Node[]) {
			if (attribute.type === 'SpreadAttribute') {
				fixed = false;
				props.push(`...${this.#read(attribute.expression)}`);
			} else if (attribute.type === 'BindDirective') {
				fixed = false;
				if (attribute.name !== 'this')
					props.push(`${literal(attribute.name)}: ${this.#bound(attribute)}`);
			} else if (attribute.type === 'Attribute') {
				if (attribute.name.startsWith('--'))
					this.component.refuse(
						attribute,
						'A component takes no custom property',
						'set it with style: on an element around it'
					);
				const value = this.#value(attribute);
				if (!('known' in value) && !(value.node && this.#isFixed(value.node)))
					fixed = false;
				props.push(`${literal(attribute.name)}: ${this.#code(attribute)}`);
			}
		}
		const { nodes } = node.fragment;
		const snippets = nodes.filter(({ type }: Node) => type === 'SnippetBlock');
		for (const snippet of snippets) {
			fixed = false;
			parts.push(...this.#declare(snippet));
			props.push(snippet.expression.name);
		}
		const rest = {
			...node.fragment,
			nodes: nodes.filter((it: Node) => !snippets.includes(it))
		};
		if (childrenOf(rest.nodes, PAGE).length) {
			fixed = false;
			parts.push({
				is: 'block',
				open: `const $children = () => { let $o = '';`,
				parts: this.#piece(rest),
				close: 'return $o; };'
			});
			props.push('children: $children');
		}
		this.reads.add(node.name.split('.')[0]);
		const call = `$.within(${node.name}, { ${props.join(', ')} })`;
		if (fixed && this.#fixed.has(node.name))
			return [
				{ is: 'html', code: `$.still($still[${this.stills++}], () => ${call})` }
			];
		if (!parts.length) return [{ is: 'html', code: call }];
		parts.push({ is: 'html', code: call });
		return [{ is: 'block', open: '{', parts, close: '}' }];
	}

	/**
	 * The classes of a list as one text, written out when it starts with a name
	 * that is always there: most lists do, and nothing is left to go through.
	 */
	#classes(node: Node | undefined): string | undefined {
		const list =
			node?.type === 'Identifier' ? this.#lists.get(node.name) : node;
		if (list?.type !== 'ArrayExpression') return undefined;
		const always = (it: Node): string | undefined => {
			const known = this.#known(it);
			if (known) return known.value ? literal(` ${known.value}`) : `''`;
			return it.type === 'TemplateLiteral' && it.quasis[0].value.raw
				? `\` ${this.#read(it).slice(1)}`
				: undefined;
		};
		const [first, ...rest] = list.elements as Node[];
		const start = this.#known(first)?.value;
		if (!start || typeof start !== 'string') return undefined;
		const pieces = rest.map((it) => {
			const own = always(it);
			if (own) return own;
			if (it.type === 'LogicalExpression' && it.operator === '&&') {
				const name = always(it.right);
				if (name) return `(${this.#read(it.left)} ? ${name} : '')`;
			}
			return `$.more(${this.#read(it)})`;
		});
		return [literal(start), ...pieces].join(' + ');
	}

	/** What a binding holds: a value, or the first of a pair of functions. */
	#bound({ expression }: Node): string {
		return expression.type === 'SequenceExpression'
			? `(${this.#read(expression.expressions[0])})()`
			: this.#read(expression);
	}

	#element(node: Node, place: Place): Part[] {
		const dynamic = node.type === 'SvelteElement';
		const svg = place.svg || node.name === 'svg';
		const name = svg ? node.name : node.name.toLowerCase();
		const inside: Place = {
			svg: svg && name !== 'foreignObject',
			exact: place.exact || name === 'pre' || name === 'textarea',
			parent: dynamic ? undefined : name
		};
		const { parts: attributes, content } = this.#attributes(node, name, svg);
		const isRaw = name === 'script' || name === 'style';
		const children = isRaw
			? node.fragment.nodes.map(({ data }: Node) => data)
			: (content ?? this.#fragment(node.fragment, inside));

		if (dynamic) {
			const tag = '$tag';
			return [
				{
					is: 'block',
					open: '{',
					parts: [
						{
							is: 'code',
							code: `const ${tag} = ${typeof node.tag === 'string' ? literal(node.tag) : this.#read(node.tag)};`
						},
						'<',
						{ is: 'html', code: tag },
						...attributes,
						'>',
						...children,
						'</',
						{ is: 'html', code: tag },
						'>'
					],
					close: '}'
				}
			];
		}
		if (VOID.has(name)) return [`<${name}`, ...attributes, '>'];
		if (name === 'option') return this.#option(node, attributes, children);
		const whole = [`<${name}`, ...attributes, '>', ...children, `</${name}>`];
		const held = name === 'select' && this.#held(node);
		if (!held) return whole;
		return [
			{
				is: 'block',
				open: `{ const $outer = $.choose(${held});`,
				parts: whole,
				close: '$.choose($outer); }'
			}
		];
	}

	/** The value a select or a text area shows. */
	#held(node: Node): string | undefined {
		const value = node.attributes.find((it: Node) => it.name === 'value');
		if (!value) return undefined;
		return value.type === 'BindDirective'
			? this.#bound(value)
			: this.#code(value);
	}

	/** An option without `value` stands for its text. */
	#option(node: Node, attributes: Part[], children: Part[]): Part[] {
		const value = this.#held(node);
		if (value === undefined)
			this.component.refuse(
				node,
				'An option says nothing of what it stands for',
				'give it a value'
			);
		return [
			'<option',
			...attributes,
			{ is: 'html', code: `$.option(${value})` },
			'>',
			...children,
			'</option>'
		];
	}

	#attributes(
		node: Node,
		name: string,
		svg: boolean
	): { parts: Part[]; content?: Part[] } {
		const scope = this.component.scope;
		let hash = scope?.elements.has(node.start) ? scope.hash : undefined;
		const all: Node[] = [];
		const directives: string[] = [];
		const switches: string[] = [];
		let spreads = false;
		let content: Part[] | undefined;
		for (const it of node.attributes as Node[]) {
			if (it.type === 'StyleDirective') {
				if (it.modifiers.length)
					this.component.refuse(
						it,
						'A style takes no modifier',
						'let its layer decide'
					);
				if (it.value === true) this.reads.add(it.name);
				directives.push(
					`${literal(it.name)}: ${it.value === true ? it.name : this.#code(it)}`
				);
			} else if (it.type === 'ClassDirective')
				switches.push(`${literal(it.name)}: ${this.#read(it.expression)}`);
			else if (it.type === 'SpreadAttribute') {
				spreads = true;
				all.push(it);
			} else if (it.type === 'Attribute') {
				if (/^on[a-z]/.test(it.name)) continue;
				if (it.name === 'value' && name === 'select') continue;
				if (it.name === 'value' && name === 'textarea')
					content = [{ is: 'html', code: `$.text(${this.#code(it)})` }];
				else all.push(it);
			} else if (it.type === 'BindDirective' && !READ_BACK.test(it.name)) {
				if (it.name === 'value' && name === 'select') continue;
				if (it.name === 'value' && name === 'textarea')
					content = [{ is: 'html', code: `$.text(${this.#bound(it)})` }];
				else all.push(it);
			}
		}
		let styles = directives.length ? `{ ${directives.join(', ')} }` : undefined;
		const parts: Part[] = [];
		if (spreads) {
			// What is written after a spread wins: the spread leaves it out, and the
			// rest is drawn as if there were none.
			const own = all.reduce(
				(at, { type }, i) => (type === 'SpreadAttribute' ? i + 1 : at),
				0
			);
			const given = all.splice(0, own);
			const names = all.map((it) => this.#pair(it, node)[0].toLowerCase());
			const has = (key: string) => names.includes(key);
			if (switches.length && !has('class'))
				this.component.refuse(
					node,
					'A spread may bring the classes that class: adds to',
					'write class={[...]} after it'
				);
			const more = [
				svg && 'svg: true',
				hash && !has('class') && `scope: ${literal(hash)}`,
				styles && !has('style') && `styles: ${styles}`
			].filter(Boolean);
			if (content || name === 'select') names.push('value');
			const object = given.map((it) => {
				if (it.type === 'SpreadAttribute')
					return `...${this.#read(it.expression)}`;
				const [key, code] = this.#pair(it, node);
				return `${literal(svg ? key : key.toLowerCase())}: ${code}`;
			});
			this.leaves.push(literal(names));
			const code = [
				given.length > 1
					? `{ ${object.join(', ')} }`
					: `(${object[0].slice(3)})`,
				`$leaves[${this.leaves.length - 1}]`,
				...(more.length ? [`{ ${more.join(', ')} }`] : [])
			];
			parts.push({ is: 'html', code: `$.attributes(${code.join(', ')})` });
			if (!has('class')) hash = undefined;
			if (!has('style')) styles = undefined;
		}
		const find = (key: string) => all.find((it) => it.name === key);
		const [own, style] = [find('class'), find('style')];
		if (own || hash || switches.length) {
			const value = own ? this.#value(own) : { known: '' };
			const list = switches.length
				? undefined
				: this.#classes(own?.value.expression);
			if (list)
				parts.push(
					' class="',
					{ is: 'html', code: `$.quoted(${list})` },
					hash ? ` ${hash}"` : '"'
				);
			else if ('known' in value && !switches.length)
				parts.push(
					classes(
						typeof value.known === 'string'
							? value.known.replace(/\s+/g, ' ').trim()
							: value.known,
						hash
					)
				);
			else {
				let code = 'known' in value ? literal(value.known) : value.code;
				if (switches.length)
					code = `[${code}, ${literal(hash)}, { ${switches.join(', ')} }]`;
				else if (hash) code += `, ${literal(hash)}`;
				parts.push({ is: 'html', code: `$.classes(${code})` });
			}
		}
		if (style || styles) {
			const value = style ? this.#value(style) : { known: undefined };
			if ('known' in value && !styles)
				parts.push(` style="${quoted(value.known)}"`);
			else {
				const code = 'known' in value ? literal(value.known) : value.code;
				parts.push({
					is: 'html',
					code: `$.styles(${code}${styles ? `, ${styles}` : ''})`
				});
			}
		}
		for (const it of all) {
			if (it === own || it === style) continue;
			const key = svg ? it.name : it.name.toLowerCase();
			const value = it.type === 'Attribute' ? this.#value(it) : { code: '' };
			if (it.type === 'Attribute' && 'known' in value) {
				const { known } = value;
				if (known === true)
					parts.push(
						` ${key}="${BOOLEAN.has(key) || it.value === true ? '' : 'true'}"`
					);
				else if (BOOLEAN.has(key)) parts.push(known ? ` ${key}=""` : '');
				else if (known != null) parts.push(` ${key}="${quoted(known)}"`);
				continue;
			}
			const [asked, code] = this.#pair(it, node);
			parts.push({
				is: 'html',
				code: `$.${BOOLEAN.has(asked) ? 'flag' : 'attr'}(${literal(svg ? asked : asked.toLowerCase())}, ${code})`
			});
		}
		return { parts, content };
	}

	/** An attribute as its name and the code of its value. */
	#pair(it: Node, node: Node): [string, string] {
		if (it.type === 'Attribute') return [it.name, this.#code(it)];
		if (it.name !== 'group') return [it.name, this.#bound(it)];
		const own = this.#held(node);
		const type = node.attributes.find((other: Node) => other.name === 'type');
		const several = type && this.#code(type) === '"checkbox"';
		const group = this.#bound(it);
		return [
			'checked',
			several ? `${group}.includes(${own})` : `${group} === ${own}`
		];
	}
}
