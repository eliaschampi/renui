<script module lang="ts">
	import { getContext, setContext } from 'svelte';

	const KEY = Symbol('ren-menu');

	/** Closes the menu an item sits in; undefined outside of one. */
	export const useMenuClose = () => getContext<(() => void) | undefined>(KEY);
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import '../../styles/floating.css';
	import type { FloatingPlacement } from '../../types/placement';
	import { createOverlay } from '../../utils/overlay.svelte';
	import { rovingIndex } from '../../utils/roving';

	interface Props {
		id?: string;
		open?: boolean;
		/** Context menus open at the pointer, where the browser would dismiss them */
		manual?: boolean;
		placement?: FloatingPlacement;
		size?: 'sm' | 'md' | 'lg';
		'aria-label'?: string;
		'aria-labelledby'?: string;
		class?: string;
		onopen?: () => void;
		onclose?: () => void;
		onclick?: (event: MouseEvent) => void;
		children?: Snippet;
	}

	let {
		open = $bindable(false),
		manual = false,
		placement,
		size = 'md',
		class: className,
		onopen,
		onclose,
		onclick,
		children,
		...rest
	}: Props = $props();

	const ITEM = '[role^="menuitem"]:not([aria-disabled="true"])';

	let surface: HTMLDivElement | undefined = $state();
	let focusAt: 'first' | 'last' | undefined;

	// svelte-ignore state_referenced_locally (A menu never changes its kind.)
	const overlay = createOverlay(() => surface, {
		popover: manual ? 'manual' : 'auto',
		closeOnScroll: manual,
		onopen() {
			open = true;
			onopen?.();
			// The browser focuses it as it shows it, so arrows work at once. In the
			// markup, Svelte would focus every closed menu of the page as it mounts.
			surface!.autofocus = true;
			// A keyboard user lands on an item; a pointer user on the menu itself.
			if (document.activeElement?.matches(':focus-visible'))
				focusAt ??= 'first';
		},
		onshown() {
			if (focusAt) focusItem(focusAt);
			focusAt = undefined;
		},
		onclose() {
			open = false;
			onclose?.();
		}
	});

	setContext(KEY, overlay.hide);

	$effect(() => (open ? overlay.show() : overlay.hide()));

	const enabledItems = () => [
		...(surface?.querySelectorAll<HTMLElement>(ITEM) ?? [])
	];

	function focusItem(at: 'first' | 'last'): void {
		enabledItems()
			.at(at === 'first' ? 0 : -1)
			?.focus();
	}

	/** Open with the focus on an end of the list (arrow keys on the trigger). */
	export function openAt(at: 'first' | 'last'): void {
		if (overlay.open) return focusItem(at);
		focusAt = at;
		overlay.show();
	}

	// One keyboard model for every menu: roving focus, Home/End, Escape and Tab.
	function handleKeydown(event: KeyboardEvent): void {
		// Closing first hands the focus back, so Tab moves on from the trigger.
		if (event.key === 'Tab') return overlay.hide();
		if (event.key === 'Escape') overlay.hide();
		else {
			const items = enabledItems();
			const active = items.indexOf(document.activeElement as HTMLElement);
			const at = rovingIndex(event, active, items.length, true);
			if (at === undefined) return;
			items[at].focus();
		}
		// Handled here, so an enclosing dialog must not also react.
		event.preventDefault();
		event.stopPropagation();
	}
</script>

<!-- Internal: the one menu surface shared by Dropdown and Context. -->
<div
	bind:this={surface}
	{...rest}
	{...overlay.props}
	class={[
		'ren-floating ren-menu ren-tone ren-tone--primary',
		`ren-menu--${size}`,
		className
	]}
	data-placement={placement}
	role="menu"
	tabindex="-1"
	onkeydown={handleKeydown}
	{onclick}
>
	{#if overlay.mounted}{@render children?.()}{/if}
</div>

<style>
	.ren-menu {
		--ren-menu-width: var(--ren-min-width-md);
	}

	.ren-menu--sm {
		--ren-menu-width: var(--ren-min-width-sm);
	}

	.ren-menu--lg {
		--ren-menu-width: var(--ren-min-width-lg);
	}

	@media (min-width: 40rem) {
		.ren-menu {
			min-inline-size: var(--ren-menu-width);
		}
	}

	/* Whose menu it is: a Person at the top, over a line. */
	.ren-menu > :global(.ren-person) {
		margin-block-end: var(--ren-space-2xs);
		padding: var(--ren-space-xs) var(--ren-space-xs) var(--ren-space-sm);
		border-block-end: var(--ren-border-width-thin) solid var(--ren-color-border);
		border-radius: 0;
	}
</style>
