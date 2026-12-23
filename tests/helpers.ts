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
}
