import { on } from 'svelte/events';

/**
 * The one list-navigation model: Home/End jump, arrows move and wrap. Returns
 * the next index among `count` items, or `undefined` when the key is not a
 * navigation key. From `current = -1` (nothing active yet) both arrows land on
 * an end of the list.
 */
export function rovingIndex(
	event: KeyboardEvent,
	current: number,
	count: number,
	vertical: boolean
): number | undefined {
	if (!count) return undefined;
	const { key } = event;
	if (key === 'Home') return 0;
	if (key === 'End') return count - 1;

	const forward = vertical ? 'ArrowDown' : 'ArrowRight';
	const back = vertical ? 'ArrowUp' : 'ArrowLeft';
	if (key === forward)
		return current < 0 || current >= count - 1 ? 0 : current + 1;
	if (key === back)
		return current <= 0 || current >= count ? count - 1 : current - 1;
	return undefined;
}

/** Moves the focus along `stops` if it is on one, and tells whether it did. */
function walk(
	event: KeyboardEvent,
	stops: HTMLElement[],
	vertical: boolean
): boolean {
	const { target, altKey, ctrlKey, metaKey, defaultPrevented } = event;
	if (defaultPrevented || altKey || ctrlKey || metaKey) return false;
	const current = stops.indexOf(target as HTMLElement);
	if (current < 0) return false;
	const next = rovingIndex(event, current, stops.length, vertical);
	if (next === undefined) return false;
	event.preventDefault();
	stops[next].focus();
	return true;
}

/**
 * Attachment of a list whose rows lead somewhere (styles/row.css): Up, Down, Home
 * and End walk their links and buttons, beside Tab, which keeps stopping at each.
 * Rows folded away are skipped, and what else a row holds keeps its own keys.
 */
export function walkRows(list: HTMLElement): () => void {
	return on(list, 'keydown', (event) => {
		const rows = [
			...list.querySelectorAll<HTMLElement>('.ren-row__target')
		].filter((row) => row.checkVisibility());
		walk(event, rows, true);
	});
}

/** What is typed in keeps its arrows, and a tab stop of its own. */
const TOOLS =
	'button, a[href], summary, input:is([type=radio], [type=checkbox], [readonly])';

/**
 * Attachment of a toolbar: Tab stops once, at the tool that was used last, and the
 * arrows reach the rest, whatever group they are in. Passing over a choice does
 * not make it; tools that are off are passed over.
 */
export function walkTools(vertical: boolean): (bar: HTMLElement) => () => void {
	return (bar) => {
		let last: HTMLElement | undefined;

		const tools = () =>
			[...bar.querySelectorAll<HTMLInputElement>(TOOLS)].filter(
				(tool) =>
					!tool.matches(':disabled') &&
					// A menu hangs from its tool and has its own keys.
					!bar.contains(tool.closest('[popover]')) &&
					tool.checkVisibility()
			);

		function settle(): void {
			const all = tools();
			const stop = all.find((tool) => tool === last) ?? all[0];
			for (const tool of all) {
				// Of the radios that share a name, the browser stops at the chosen one.
				const twin =
					tool.type === 'radio' && tool.name && tool.name === stop.name;
				const index = tool === stop || twin ? 0 : -1;
				if (tool.tabIndex !== index) tool.tabIndex = index;
			}
		}

		settle();
		const observer = new MutationObserver(settle);
		observer.observe(bar, {
			subtree: true,
			childList: true,
			attributeFilter: ['disabled', 'tabindex']
		});
		const stops = [
			() => observer.disconnect(),
			on(bar, 'focusin', ({ target }) => {
				if (!tools().includes(target as HTMLInputElement)) return;
				last = target as HTMLElement;
				settle();
			}),
			// Before a group in it hears of the key, which would keep it inside.
			on(
				bar,
				'keydown',
				(event) => {
					if ((event.target as Element).ariaExpanded === 'true') return;
					if (walk(event, tools(), vertical)) event.stopPropagation();
				},
				{ capture: true }
			)
		];
		return () => stops.forEach((stop) => stop());
	};
}

/**
 * Attachment of a track or a column that may scroll: its option at `index` stays
 * in the middle. Only the track moves; `scrollIntoView` would move the page too.
 */
export function centerOn(index: number): (track: HTMLElement) => void {
	return (track) => {
		const option = track.children[index];
		const { scrollWidth, clientWidth, scrollHeight, clientHeight } = track;
		if (!option || (scrollWidth <= clientWidth && scrollHeight <= clientHeight))
			return;
		const box = option.getBoundingClientRect();
		const frame = track.getBoundingClientRect();
		track.scrollBy({
			left: box.x - frame.x + (box.width - frame.width) / 2,
			top: box.y - frame.y + (box.height - frame.height) / 2
		});
	};
}
