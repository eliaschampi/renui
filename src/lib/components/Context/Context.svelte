<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = { contextMenu: en.contextMenu };
</script>

<script lang="ts">
	import MenuSurface from '../Dropdown/MenuSurface.svelte';
	import { useRenLocale } from '../../i18n';
	import type { ContextProps } from './types';

	const {
		size = 'md',
		'aria-label': ariaLabel,
		class: className,
		onopen,
		onclose,
		children
	}: ContextProps = $props();

	const i18n = useRenLocale(COPY);

	let isOpen = $state(false);
	let pointer = $state.raw({ x: 0, y: 0 });
	let contextData = $state<unknown>(null);
	let previousFocus: HTMLElement | null = null;

	/** Open at the pointer of `event`; `data` reaches the children snippet. */
	export function open(event: MouseEvent, data?: unknown): void {
		event.preventDefault();
		event.stopPropagation();
		if (!isOpen) previousFocus = document.activeElement as HTMLElement | null;
		pointer = { x: event.clientX, y: event.clientY };
		contextData = data;
		isOpen = true;
		onopen?.(event, data);
	}

	export function close(): void {
		isOpen = false;
	}

	function handleClose(): void {
		onclose?.();
		// A press elsewhere already moved the focus; anything else gives it back.
		const menu = document.activeElement?.closest('[role="menu"]');
		if (menu) previousFocus?.focus({ preventScroll: true });
	}
</script>

<!-- The menu hangs from a point: an empty anchor under the pointer. -->
<div
	class="ren-context ren-anchor"
	style:--ren-context-x="{pointer.x}px"
	style:--ren-context-y="{pointer.y}px"
>
	<MenuSurface
		bind:open={isOpen}
		manual
		{size}
		class={className}
		aria-label={ariaLabel || i18n.t.contextMenu}
		onclose={handleClose}
		onclick={(event) => {
			if (
				!event.defaultPrevented &&
				(event.target as Element).closest('[role^="menuitem"]')
			)
				close();
		}}
	>
		{@render children?.({ data: contextData })}
	</MenuSurface>
</div>

<style>
	.ren-context {
		position: fixed;
		inset-block-start: var(--ren-context-y);
		left: var(--ren-context-x);
	}
</style>
