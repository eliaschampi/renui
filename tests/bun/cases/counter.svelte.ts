export class Counter {
	static readonly start = 1;
	from = $state(Counter.start);
	readonly next = $derived([this.from + 1]);
	#twice = $derived.by(() => this.next[0] * 2);
	own = $derived(this.#twice + 1);
}
export const closing = '</script>';
export default function (count: number) {
	const all = $derived(Array.from({ length: count }, (_, i) => i));
	return { size: () => all.length };
}
