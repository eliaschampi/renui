import { Attributes } from './attributes';
import type { Edits } from './edits';
import { type Component, type Node, walk } from './parse';
import { text, VOID } from './runtime';
import { literal, Source } from './source';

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

/** Where the parser of HTML drops the blanks between two children. */
const NO_BLANKS = new Set(
	'select tr table tbody thead tfoot colgroup datalist'.split(' ')
);
const SVG = new Set(
	`animate circle clipPath defs ellipse filter foreignObject g image line
	linearGradient marker mask path pattern polygon polyline radialGradient rect
	stop svg symbol text textPath tspan use`.split(/\s+/)
);
const HEADS = new Set(['SvelteHead', 'TitleElement']);
const DECLARED = new Set([
	'ConstTag',
	'DeclarationTag',
	'SnippetBlock',
	...HEADS
]);
interface Place {
	svg: boolean;
	/** Blanks are kept as they are */
	exact: boolean;
	/** In the text of a drawing, where a blank counts */
	inText?: boolean;
	parent?: string;
	/** The element around it, whatever blocks are between them */
	within?: string;
}
/** The parser of HTML takes out of these what is not one of their own. */
const HOLDS_ONLY = new Set(
	'table tbody thead tfoot tr colgroup select'.split(' ')
);
const PAGE: Place = { svg: false, exact: false };

const isBlank = (node: Node | undefined): boolean =>
	node?.type === 'Text' && !/[^ \t\r\n]/.test(node.data);

const isSilent = ({ type }: Node): boolean =>
	type === 'Comment' || DECLARED.has(type);

/** The children that draw something, with the blanks HTML would keep. */
function childrenOf(
	nodes: Node[],
	{ exact, svg, inText, parent }: Place
): Node[] {
	const drawn: Node[] = [];
	for (const node of nodes) {
		if (isSilent(node)) continue;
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
		const drops = svg ? !inText : NO_BLANKS.has(parent ?? '');
		return data && !(data === ' ' && drops) ? [{ ...node, data }] : [];
	});
}

export class Template {
	#loops = 0;
	readonly source: Source;
	readonly attributes: Attributes;

	constructor(component: Component, edits: Edits) {
		this.source = new Source(component, edits);
		this.attributes = new Attributes(this.source);
	}

	#read(node: Node): string {
		return this.source.read(node);
	}

	/**
	 * What to draw, and apart from it the snippets that need nothing of one
	 * drawing: those belong to the module, which may export them.
	 */
	page(): { module: Part[]; body: Part[] } {
		const { fragment } = this.source.component.root;
		const nodes = fragment.nodes as unknown as Node[];
		const { all } = this.source.component.names;
		// What each drawing has for itself, and so what a snippet of the module
		// cannot read.
		const own = new Set(
			all.filter(
				({ level, source, by }) =>
					level === 'instance' && !source && by.type !== 'SnippetBlock'
			)
		);
		let shared = nodes.filter(({ type }) => type === 'SnippetBlock');
		for (let count = -1; count !== shared.length;) {
			count = shared.length;
			shared = shared.filter((snippet) => {
				const isWithin = ({ node }: { node: Node }) =>
					node.start > snippet.start && node.end < snippet.end;
				if (![...own].some(({ uses }) => uses.some(isWithin))) return true;
				own.add(all.find(({ by }) => by === snippet)!);
				return false;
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
		// What goes to the head may read any of the names.
		const [own, heads] = [false, true].map((isHead) =>
			declared.filter(({ type }: Node) => HEADS.has(type) === isHead)
		);
		return [
			...[...own, ...heads].flatMap((node: Node) => this.#declare(node)),
			...childrenOf(nodes, place).flatMap((node) => this.#node(node, place))
		];
	}

	#declare(node: Node): Part[] {
		switch (node.type) {
			case 'ConstTag':
			case 'DeclarationTag':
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
						parts: this.#fragment(node.fragment, { ...PAGE, exact: true }),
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
				const known = this.source.known(node.expression);
				if (known) return [text(known.value)];
				return [
					{ is: 'html', code: `$.text(${this.source.code(node.expression)})` }
				];
			}
			case 'HtmlTag':
				return [
					{ is: 'html', code: `$.html(${this.source.code(node.expression)})` }
				];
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
				return this.#component(node, place);
			case 'RegularElement':
			case 'SvelteElement':
				return this.#element(node, place);
		}
		return this.source.component.refuse(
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
				test: this.source.code(node.test),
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
				code: `const ${all} = $.list(${this.source.code(node.expression)});`
			},
			{
				is: 'block',
				open: `for (let ${index} = 0, $end = ${all}.length; ${index} < $end; ${index}++) { ${item}`,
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

	/** An island goes on in the browser with what JSON can carry there. */
	#checkIsland(node: Node, place: Place): void {
		const { names } = this.source.component;
		if (!names.of(node)?.source?.endsWith('.island.svelte')) return;
		const around = place.svg ? 'svg' : place.within;
		if (place.svg || HOLDS_ONLY.has(around ?? ''))
			this.source.component.refuse(
				node,
				`An island has an element of its own, and <${around}> takes none`,
				'make an island of what is around it'
			);
		const strays = [...node.attributes, ...node.fragment.nodes].filter(
			({ type, value }: Node) =>
				type === 'SnippetBlock' ||
				(type === 'Attribute' && /Function/.test(value.expression?.type ?? ''))
		);
		const [stray] = childrenOf(node.fragment.nodes, PAGE).concat(strays);
		if (stray)
			this.source.component.refuse(
				stray,
				'An island takes only data',
				'write what it draws and does inside the island'
			);
	}

	#component(node: Node, place: Place): Part[] {
		this.#checkIsland(node, place);
		const parts: Part[] = [];
		const props: string[] = [];
		for (const attribute of node.attributes as Node[]) {
			if (attribute.type === 'SpreadAttribute') {
				props.push(`...${this.source.code(attribute.expression)}`);
			} else if (attribute.type === 'BindDirective') {
				if (attribute.name !== 'this')
					props.push(
						`${literal(attribute.name)}: ${this.attributes.bound(attribute)}`
					);
			} else if (attribute.type === 'Attribute') {
				if (attribute.name.startsWith('--'))
					this.source.component.refuse(
						attribute,
						'A component takes no custom property',
						'set it with style: on an element around it'
					);
				props.push(
					`${literal(attribute.name)}: ${this.attributes.code(attribute)}`
				);
			}
		}
		const { nodes } = node.fragment;
		const snippets = nodes.filter(({ type }: Node) => type === 'SnippetBlock');
		for (const snippet of snippets) {
			parts.push(...this.#declare(snippet));
			props.push(snippet.expression.name);
		}
		const rest = {
			...node.fragment,
			nodes: nodes.filter((it: Node) => !snippets.includes(it))
		};
		if (childrenOf(rest.nodes, PAGE).length) {
			parts.push({
				is: 'block',
				open: `const $children = () => { let $o = '';`,
				parts: this.#piece(rest),
				close: 'return $o; };'
			});
			props.push('children: $children');
		}
		const name = this.source.component.names.tagOf(node);
		const path = node.name.slice(name.name.length);
		const call = `$.within(${this.source.read(name)}${path}, { ${props.join(', ')} })`;
		if (!parts.length) return [{ is: 'html', code: call }];
		parts.push({ is: 'html', code: call });
		return [{ is: 'block', open: '{', parts, close: '}' }];
	}

	#element(node: Node, place: Place): Part[] {
		const dynamic = node.type === 'SvelteElement';
		const svg = place.svg || node.name === 'svg';
		const name = svg ? node.name : node.name.toLowerCase();
		const inside: Place = {
			svg: svg && name !== 'foreignObject',
			exact: place.exact || name === 'pre' || name === 'textarea',
			inText: svg && (place.inText || name === 'text'),
			parent: dynamic ? undefined : name,
			within: dynamic ? undefined : name
		};
		const { parts: attributes, content } = this.attributes.draw(
			node,
			name,
			svg
		);
		const nodes: Node[] = node.fragment.nodes;
		const drawn =
			name === 'script' || name === 'style'
				? nodes.map(({ data }) => data)
				: (content ?? this.#fragment(node.fragment, inside));
		// A browser drops the first line break of a <pre>. Svelte loses that of an
		// expression too, and keeps that of a block.
		const first = nodes.find((it) => !isSilent(it));
		if (name === 'pre' && first && !/^(Text|ExpressionTag)$/.test(first.type))
			drawn.unshift('\n');
		// What is declared inside ends with it.
		const children: Part[] = nodes.some(({ type }) => DECLARED.has(type))
			? [{ is: 'block', open: '{', parts: drawn, close: '}' }]
			: drawn;

		if (dynamic) {
			const tag =
				typeof node.tag === 'string'
					? literal(node.tag)
					: node.tag.type === 'Literal'
						? literal(node.tag.value)
						: this.source.code(node.tag);
			return [
				{
					is: 'block',
					open: `{ const $tag = $.tag(${tag}); if ($tag) {`,
					parts: [
						'<',
						{ is: 'html', code: '$tag' },
						...attributes,
						'>',
						{
							is: 'block',
							open: 'if (!$.VOID.has($tag)) {',
							parts: [...children, '</', { is: 'html', code: '$tag' }, '>'],
							close: '}'
						}
					],
					close: '} }'
				}
			];
		}
		if (VOID.has(name)) return [`<${name}`, ...attributes, '>'];
		if (name === 'option') return this.#option(node, attributes, children);
		const whole = [`<${name}`, ...attributes, '>', ...children, `</${name}>`];
		const held = name === 'select' && this.attributes.held(node);
		if (!held) return whole;
		const several = this.attributes.several(node);
		return [
			{
				is: 'block',
				open: `{ const $outer = $.choose(${several ? `${held}, ${several}` : held});`,
				parts: whole,
				close: '$.choose($outer); }'
			}
		];
	}

	/** An option without `value` stands for its text. */
	#option(node: Node, attributes: Part[], children: Part[]): Part[] {
		const value = this.attributes.held(node);
		if (value === undefined)
			this.source.component.refuse(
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
}
