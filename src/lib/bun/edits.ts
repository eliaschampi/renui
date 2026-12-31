import type { Node } from './parse';

/** Pieces of a source that read differently in what is compiled from it. */
export class Edits {
	#pieces: { start: number; end: number; text: string }[] = [];
	constructor(readonly source: string) {}

	replace(start: number, end: number, text = ''): void {
		this.#pieces.push({ start, end, text });
	}
	/** Keeps only `inner` of `outer`, with something around it. */
	unwrap(outer: Node, inner: Node, before = '(', after = ')'): void {
		this.replace(outer.start, inner.start, before);
		this.replace(inner.end, outer.end, after);
	}
	/** The source of a node with its edits, the outer one of two that overlap. */
	read({ start, end }: { start: number; end: number }): string {
		let text = '';
		let at = start;
		this.#pieces.sort((a, b) => a.start - b.start || b.end - a.end);
		for (const piece of this.#pieces) {
			if (piece.start < at || piece.end > end) continue;
			text += this.source.slice(at, piece.start) + piece.text;
			at = piece.end;
		}
		return text + this.source.slice(at, end);
	}
}
