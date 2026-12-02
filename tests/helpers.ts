import { flushSync, mount, unmount, type Component } from 'svelte';

const mounted: ReturnType<typeof mount>[] = [];

export function render<Props extends Record<string, any>>(
	component: Component<Props, any, any>,
	props: Props
): HTMLDivElement {
	const target = document.body.appendChild(document.createElement('div'));
	const instance = mount(component, { target, props });
	mounted.push(instance);
	flushSync();
	return target;
}

/** jsdom has no layout, so a zero-sized viewport would clamp every surface. */
export function stubViewport(width = 1000, height = 800): void {
	for (const [side, value] of [
		['clientWidth', width],
		['clientHeight', height]
	] as const) {
		Object.defineProperty(document.documentElement, side, {
			configurable: true,
			value
		});
	}
}

export function press(
	element: Element,
	key: string,
	init: KeyboardEventInit = {}
): KeyboardEvent {
	const event = new KeyboardEvent('keydown', {
		key,
		bubbles: true,
		cancelable: true,
		...init
	});
	element.dispatchEvent(event);
	return event;
}

export function cleanupRendered(): void {
	while (mounted.length) unmount(mounted.pop()!);
	document.body.innerHTML = '';
	const root = document.documentElement as unknown as Record<string, unknown>;
	delete root.clientWidth;
	delete root.clientHeight;
}
