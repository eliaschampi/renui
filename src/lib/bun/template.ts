import { Attributes } from './attributes';
import type { Edits } from './edits';
import { type Component, type Node, walk } from './parse';
import { text } from './runtime';
import { namesOf, readsOf } from './script';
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

export class Template {
	/** Components whose props never change, each with a cell for its drawing. */
	stills = 0;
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
		const { instance, fragment } = this.source.component.root;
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
				const known = this.source.known(node.expression);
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

	/** An island goes on in the browser with what JSON can carry there. */
	#checkIsland(node: Node): void {
		if (!this.source.islands.has(node.name)) return;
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
				const value = this.attributes.value(attribute);
				if (
					!('known' in value) &&
					!(value.node && this.source.isFixed(value.node))
				)
					fixed = false;
				props.push(
					`${literal(attribute.name)}: ${this.attributes.code(attribute)}`
				);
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
		this.source.reads.add(node.name.split('.')[0]);
		const call = `$.within(${node.name}, { ${props.join(', ')} })`;
		if (fixed && this.source.fixed.has(node.name))
			return [
				{ is: 'html', code: `$.still($still[${this.stills++}], () => ${call})` }
			];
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
			parent: dynamic ? undefined : name
		};
		const { parts: attributes, content } = this.attributes.draw(
			node,
			name,
			svg
		);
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
		const held = name === 'select' && this.attributes.held(node);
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
