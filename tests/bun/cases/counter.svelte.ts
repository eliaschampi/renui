import { visitor, welcome } from './visitor';

export class Counter {
	static readonly start = 1;
	from = $state(Counter.start);
	readonly next = $derived([this.from + 1]);
	#twice = $derived.by(() => this.next[0] * 2);
	own = $derived(this.#twice + 1) as number;
	last: number;
	constructor();
	constructor(more: number);
	constructor(more = 0) {
		this.last = $derived(this.own + more);
	}
}
export class Sizes {
	static zero = 5;
	zero: number;
	'odd one';
	constructor() {
		this.zero = $derived(1 + 1);
		this['odd one'] = $derived(this.zero + 1);
	}
	toJSON = () => [Sizes.zero, $state.snapshot(this.zero), this['odd one']];
	watch = () => {
		$effect(() => {});
	};
	stop = $effect.root(() => {});
	still = $effect.tracking();
}
const blank = $state({ names: [] as string[] });
$effect.root(() => {});
/** A copy to write on, which no other visitor sees. */
export function sign(name: string): string {
	const page = $state.snapshot(blank);
	page.names.push(name);
	return page.names.join();
}
export const closing = '</script>';
export default function (count: number) {
	const all = $derived(Array.from({ length: count }, (_, i) => i));
	return { size: () => all.length };
}

const cart = $state({ items: [] as number[] });
const size = $derived(cart.items.length);
class Store {
	total = $derived(cart.items.reduce((a, b) => a + b, 0));
}
const store = new Store();
const who = $derived(visitor);
/** What it says of a visitor and their items. */
export function say(name: string, items: number[]): string {
	welcome(name);
	cart.items = items;
	return `${who} ${size}: ${store.total}`;
}
