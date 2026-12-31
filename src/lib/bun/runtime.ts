/**
 * What a drawn page needs while it is drawn. A page is one call that returns a
 * string and never waits, so what belongs to it lives in this module and starts
 * again with each `draw`.
 */
type Props = Record<string, unknown>;
/** A component or a snippet, compiled. */
export type Draw<P = Props> = (props: P) => string;

let isDrawing = false;
let ids = 0;
let title: string | undefined;
let head = '';
let context: Entry | undefined;
/** A select that says nothing holds none of its options. */
const NONE = Symbol();
let chosen: unknown = NONE;
/** The values that a select holds when it takes several. */
class Several extends Set {}
/** The scripts of the islands drawn so far. */
let scripts: Set<string>;

interface Entry {
	key: unknown;
	value: unknown;
	outer: Entry | undefined;
}

export interface Drawn {
	head: string;
	body: string;
	/** What its islands load */
	scripts: Set<string>;
}

export function draw<P>(component: Draw<P>, props: P): Drawn {
	ids = 0;
	head = '';
	title = context = undefined;
	chosen = NONE;
	scripts = new Set();
	isDrawing = true;
	let body: string;
	try {
		body = component(props);
	} finally {
		isDrawing = false;
	}
	return {
		head: title === undefined ? head : `${head}<title>${title}</title>`,
		body,
		scripts
	};
}

/** The document takes the last title: the page speaks after its layout. */
export function setTitle(text: string): void {
	title = text;
}
export function addHead(html: string): void {
	head += html;
}

/**
 * What derives: computed when it is first read, and kept until it is set. One
 * that no page made, but a module, outlives them, so it is computed each time.
 */
class Derived<T> {
	#read?: () => T;
	#value?: T;
	readonly #isKept = isDrawing;
	constructor(read: () => T) {
		this.#read = read;
	}
	get value(): T {
		if (!this.#read) return this.#value!;
		const value = this.#read();
		if (this.#isKept) this.#keep(value);
		return value;
	}
	set value(value: T) {
		this.#keep(value);
	}
	#keep(value: T): void {
		this.#value = value;
		this.#read = undefined;
	}
}
export const derived = <T>(read: () => T): Derived<T> => new Derived(read);

/** An id of its own for an instance: the same page always gets the same ones. */
export function uid(): string {
	return `s${++ids}`;
}

export function getContext<T>(key: unknown): T | undefined {
	for (let entry = context; entry; entry = entry.outer)
		if (entry.key === key) return entry.value as T;
	return undefined;
}
export function hasContext(key: unknown): boolean {
	for (let entry = context; entry; entry = entry.outer)
		if (entry.key === key) return true;
	return false;
}
export function setContext<T>(key: unknown, value: T): T {
	context = { key, value, outer: context };
	return value;
}
export function createContext<T>(): [() => T, (value: T) => T] {
	const key = {};
	return [() => getContext<T>(key) as T, (value) => setContext(key, value)];
}

/** Draws a component: what it puts in the context ends with it. */
export function within<P>(
	component: Draw<P> | null | undefined,
	props: P
): string {
	if (!component) return '';
	const outer = context;
	const html = component(props);
	context = outer;
	return html;
}

/** An island as its server module draws it. */
export interface Island {
	src: string;
	render: (props: unknown, idPrefix: string) => { head: string; body: string };
}

/** Stops at what the browser would get as something else. */
function onlyData(this: Props, key: string, value: unknown): unknown {
	const given = this[key];
	const kind = typeof given;
	const isPlain =
		given === null ||
		(kind === 'object'
			? Array.isArray(given) ||
				[Object.prototype, null].includes(Object.getPrototypeOf(given))
			: kind !== 'function' && kind !== 'symbol' && kind !== 'bigint');
	if (isPlain) return value;
	const name = kind === 'object' ? given!.constructor?.name : kind;
	throw new Error(
		`An island takes only data that JSON carries, and \`${key}\` is a ${name}`
	);
}

/**
 * What Svelte draws for an island, with what it needs to go on in the browser.
 * Both draw from the same data, and its ids are not those of the page.
 */
export function island({ src, render }: Island, props: unknown): string {
	scripts.add(src);
	const data = JSON.stringify(props, onlyData);
	const drawn = render(JSON.parse(data), uid());
	head += drawn.head;
	const quote = data.replace(/[&']/g, (at) => (at === '&' ? '&amp;' : '&#39;'));
	return `<ren-island style="display: contents" data-src="${src}" data-props='${quote}'>${drawn.body}</ren-island>`;
}

const TEXT = /[&<]/;
const VALUE = /[&"<]/;
/** Text between tags. */
export function text(value: unknown): string {
	if (typeof value === 'number') return `${value}`;
	const string = typeof value === 'string' ? value : `${value ?? ''}`;
	return TEXT.test(string)
		? string.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
		: string;
}
/** Text between the quotes of an attribute. */
export function quoted(value: unknown): string {
	const string = typeof value === 'string' ? value : `${value}`;
	return VALUE.test(string)
		? string
				.replaceAll('&', '&amp;')
				.replaceAll('"', '&quot;')
				.replaceAll('<', '&lt;')
		: string;
}
export const VOID = new Set(
	`area base br col command embed hr img input keygen link meta param source
	track wbr`.split(/\s+/)
);
const TAG = /^[a-z][a-z0-9]*(-[\w.\-\u00b7-\u{effff}]*)?$/iu;
/** The name of an element that the data chooses, or nothing to draw. */
export function tag(name: unknown): string {
	if (!name) return '';
	if (typeof name === 'string' && TAG.test(name)) return name;
	throw new Error(`<svelte:element> takes the name of a tag, not ${name}`);
}

/** HTML the source vouches for. */
export const html = (value: unknown): string => `${value ?? ''}`;

export const list = (value: unknown): ArrayLike<unknown> =>
	Array.isArray(value)
		? value
		: value == null
			? []
			: Array.from(value as Iterable<unknown>);

/** Attributes that are there or not, whatever their value. */
export const BOOLEAN = new Set(
	`allowfullscreen async autofocus autoplay checked controls default defer
	disabled disablepictureinpicture disableremoteplayback formnovalidate
	hidden indeterminate inert ismap loop multiple muted nomodule novalidate open
	playsinline readonly required reversed seamless selected webkitdirectory`.split(
		/\s+/
	)
);

export function attr(name: string, value: unknown): string {
	return value == null ? '' : ` ${name}="${quoted(value)}"`;
}
export const flag = (name: string, value: unknown): string =>
	value || value === '' ? ` ${name}=""` : '';
/** Any of them, with the two whose value reads another way. */
export function attribute(name: string, value: unknown, svg = false): string {
	if (name === 'hidden' && value === 'until-found') return attr(name, value);
	if (name === 'translate' && typeof value === 'boolean')
		return attr(name, value ? 'yes' : 'no');
	return !svg && BOOLEAN.has(name) ? flag(name, value) : attr(name, value);
}

/**
 * Classes after those there are: a string, a list, or an object, whose keys
 * come with what holds and go with `false`.
 */
export function join(all: string, value: unknown): string {
	if (!value) return all;
	if (typeof value === 'string' || typeof value === 'number')
		return all ? `${all} ${value}` : `${value}`;
	if (Array.isArray(value)) return value.reduce(join, all);
	if (typeof value === 'object')
		for (const [key, holds] of Object.entries(value))
			if (holds) all = join(all, key);
			else if (holds === false) all = leave(all, key);
	return all;
}
function leave(all: string, key: string): string {
	const gone = new Set(key.split(/\s+/));
	const names = all.split(/\s+/);
	return names.some((name) => gone.has(name))
		? names.filter((name) => !gone.has(name)).join(' ')
		: all;
}
export function classes(value: unknown, scope = '', switches?: Props): string {
	const own = typeof value === 'object' ? join('', value) : `${value ?? ''}`;
	let all = own && scope ? `${own} ${scope}` : own || scope;
	if (switches) {
		const on = new Set(all.split(/\s+/).filter(Boolean));
		for (const name in switches)
			if (switches[name]) on.add(name);
			else on.delete(name);
		all = [...on].join(' ');
	}
	return all && ` class="${quoted(all)}"`;
}

/** A declaration of CSS, with whatever its quotes and brackets hold. */
const DECLARATION = /(?:"[^"]*"|'[^']*'|\([^)]*\)|[^;"'(])+/g;
/** CSS reads its own names without their capitals, and yours with them. */
const property = (name: string): string =>
	name.startsWith('--') ? name : name.toLowerCase();
/** `style` with its directives, which take the place of what the text says. */
export function styles(value: unknown, directives?: Props): string {
	if (!directives) return attr('style', value);
	let all = value ? without(`${value}`, Object.keys(directives)) : '';
	for (const name in directives) {
		const it = directives[name];
		if (it != null && it !== '') all += `${property(name)}: ${it}; `;
	}
	return all && attr('style', all.trimEnd());
}
/** The declarations of a style but for those with one of these names. */
function without(style: string, names: string[]): string {
	const gone = new Set(names.map(property));
	let kept = '';
	for (const it of style.replace(/\/\*.*?\*\//gs, '').match(DECLARATION) ??
		[]) {
		const [name, value] = it.trim().split(':', 2);
		if (value !== undefined && !gone.has(property(name.trim())))
			kept += `${it.trim()}; `;
	}
	return kept;
}

const UNSAFE_NAME = /^$|[\s'">/=]|\p{Noncharacter_Code_Point}/u;
const FIRST: Record<string, string> = {
	defaultvalue: 'value',
	defaultchecked: 'checked'
};
interface Around {
	/** Names keep their capitals */
	svg?: boolean;
	/** A field, whose first value may come by another name */
	input?: boolean;
	/** A class to add */
	scope?: string;
	/** Style directives */
	styles?: Props;
}
/** The attributes an object brings, but for those the source writes itself. */
export function attributes(
	given: Props | null | undefined | false,
	leaves: ReadonlySet<string>,
	around: Around = {}
): string {
	const all = given || {};
	let written = '';
	for (const key in all) {
		const value = all[key];
		if (value == null || typeof value === 'function') continue;
		const lower = key.toLowerCase();
		if (/^(on.|\$\$)/.test(lower) || UNSAFE_NAME.test(key)) continue;
		let name = around.svg ? key : lower;
		if (around.input && lower in FIRST) {
			name = FIRST[lower];
			const own = Object.keys(all).find((it) => it.toLowerCase() === name);
			if (own && all[own] != null) continue;
		}
		if (name === 'class' || name === 'style' || leaves.has(name)) continue;
		written += attribute(name, value, around.svg);
	}
	if (!leaves.has('class')) written += classes(all.class, around.scope);
	return leaves.has('style')
		? written
		: written + styles(all.style, around.styles);
}

/** Names of attributes, for a spread to leave out. */
export const leaving = (names: string[]): ReadonlySet<string> => new Set(names);

/** What a `<select>` holds while its options are drawn; answers what was there. */
export function choose(value: unknown, several?: unknown): unknown {
	const outer = chosen;
	const isList = Array.isArray(value) && (several || several === '');
	chosen = isList ? new Several(value) : value;
	return outer;
}
export function option(value: unknown): string {
	const on =
		chosen instanceof Several ? chosen.has(value) : Object.is(chosen, value);
	return on ? ' selected=""' : '';
}

// What a component of Svelte asks of it, and a page has no use for.
export const onMount = (): void => {};
export const onDestroy = onMount;
export const tick = async (): Promise<void> => {};
export const untrack = <T>(read: () => T): T => read();
export const createAttachmentKey = (): symbol => Symbol();

/** A copy as deep as that of `$state.snapshot`, to change without its source. */
export function snapshot<T>(value: T, copies = new Map<unknown, unknown>()): T {
	if (copies.has(value)) return copies.get(value) as T;
	const keep = <C>(copy: C): C => {
		copies.set(value, copy);
		return copy;
	};
	if (value instanceof Map) return new Map(value) as T;
	if (value instanceof Set) return new Set(value) as T;
	if (Array.isArray(value)) {
		const copy = keep<unknown[]>(Array(value.length));
		value.forEach((it, index) => void (copy[index] = snapshot(it, copies)));
		return copy as T;
	}
	if (value && Object.getPrototypeOf(value) === Object.prototype) {
		const copy = keep({});
		// One named `__proto__` is a property like the rest.
		for (const [name, it] of Object.entries(value))
			Object.defineProperty(copy, name, {
				value: snapshot(it, copies),
				configurable: true,
				enumerable: true,
				writable: true
			});
		return copy as T;
	}
	const { toJSON } = (value ?? {}) as { toJSON?: () => T };
	if (typeof toJSON === 'function' && !(value instanceof Date))
		return keep(snapshot(toJSON.call(value), copies));
	try {
		return structuredClone(value);
	} catch {
		return value;
	}
}
