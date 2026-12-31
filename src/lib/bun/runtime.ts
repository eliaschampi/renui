/**
 * What a drawn page needs while it is drawn. A page is one call that returns a
 * string and never waits, so what belongs to it lives in this module and starts
 * again with each `draw`.
 */
type Props = Record<string, unknown>;
/** A component or a snippet, compiled. */
export type Draw<P = Props> = (props: P) => string;

let ids = 0;
let title = '';
let head = '';
let context: Entry | undefined;
let chosen: unknown;
/** The scripts of the islands drawn so far. */
let scripts: Set<string>;
/** Grows whenever something outside the props of a component is read. */
let reads = 0;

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
	title = head = '';
	context = chosen = undefined;
	scripts = new Set();
	const body = component(props);
	return {
		head: title ? `${head}<title>${title}</title>` : head,
		body,
		scripts
	};
}

/** The document takes the last title: the page speaks after its layout. */
export function setTitle(text: string): void {
	reads++;
	title = text;
}
export function addHead(html: string): void {
	reads++;
	head += html;
}

/** An id of its own for an instance: the same page always gets the same ones. */
export function uid(): string {
	reads++;
	return `s${++ids}`;
}

export function getContext<T>(key: unknown): T | undefined {
	reads++;
	for (let entry = context; entry; entry = entry.outer)
		if (entry.key === key) return entry.value as T;
	return undefined;
}
export const hasContext = (key: unknown): boolean =>
	getContext(key) !== undefined;
export function setContext<T>(key: unknown, value: T): T {
	reads++;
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

/**
 * A component whose props never change is drawn once for the whole process, as
 * long as nothing but its props had a say in it.
 */
export function still(cell: { html?: string }, render: () => string): string {
	if (cell.html !== undefined) return cell.html;
	const before = reads;
	const html = render();
	if (reads === before) cell.html = html;
	return html;
}

/** An island as its server module draws it, and the last time it did. */
export interface Island {
	src: string;
	render: (props: unknown) => { head: string; body: string };
	last?: { data: string; head: string; html: string };
}

/**
 * What Svelte draws for an island, with what it needs to go on in the browser.
 * Its data is all it knows, so the same data is the same HTML.
 */
export function island(it: Island, props: unknown): string {
	reads++;
	scripts.add(it.src);
	const data = JSON.stringify(props);
	if (it.last?.data !== data) {
		const drawn = it.render(props);
		const quote = data.replace(/[&']/g, (at) =>
			at === '&' ? '&amp;' : '&#39;'
		);
		it.last = {
			data,
			head: drawn.head,
			html: `<ren-island style="display: contents" data-src="${it.src}" data-props='${quote}'>${drawn.body}</ren-island>`
		};
	}
	head += it.last!.head;
	return it.last!.html;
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
	value ? ` ${name}=""` : '';

/** The names in a string, a list or the keys of an object that hold. */
function names(value: unknown): string {
	if (typeof value === 'string') return value;
	if (typeof value === 'number') return value ? `${value}` : '';
	if (!value || typeof value !== 'object') return '';
	let all = '';
	for (const item of Array.isArray(value)
		? value
		: Object.keys(value).filter((key) => (value as Props)[key])) {
		const more = names(item);
		if (more) all += all ? ` ${more}` : more;
	}
	return all;
}
/** More of them, after the first. */
export function more(value: unknown): string {
	const all = names(value);
	return all && ` ${all}`;
}
export function classes(value: unknown, scope = ''): string {
	const own = names(value);
	const all = own && scope ? `${own} ${scope}` : own || scope;
	return all && ` class="${quoted(all)}"`;
}

/** `style` with its directives, which win over the text. */
export function styles(value: unknown, directives: Props = {}): string {
	let all = '';
	if (value) {
		const css = String(value).trim();
		all = css.endsWith(';') ? css : `${css};`;
	}
	for (const name in directives) {
		const it = directives[name];
		if (it != null && it !== '') all += `${all && ' '}${name}: ${it};`;
	}
	return all && ` style="${quoted(all)}"`;
}

const UNSAFE_NAME = /^$|[\s'">/=]/;
interface Around {
	/** Names keep their capitals */
	svg?: boolean;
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
		const name = around.svg ? key : key.toLowerCase();
		if (name === 'class' || name === 'style' || leaves.has(name)) continue;
		if (name.startsWith('on') || UNSAFE_NAME.test(name)) continue;
		written += BOOLEAN.has(name) ? flag(name, value) : attr(name, value);
	}
	if (!leaves.has('class')) written += classes(all.class, around.scope);
	return leaves.has('style')
		? written
		: written + styles(all.style, around.styles);
}

/** What a `<select>` holds while its options are drawn; answers what was there. */
export function choose(value: unknown): unknown {
	reads++;
	const outer = chosen;
	chosen = value;
	return outer;
}
export function option(value: unknown): string {
	reads++;
	const on = Array.isArray(chosen) ? chosen.includes(value) : chosen === value;
	return on && value !== undefined ? ' selected=""' : '';
}

// What a component of Svelte asks of it, and a page has no use for.
export const onMount = (): void => {};
export const onDestroy = onMount;
export const tick = async (): Promise<void> => {};
export const untrack = <T>(read: () => T): T => read();
export const createAttachmentKey = (): symbol => Symbol();
