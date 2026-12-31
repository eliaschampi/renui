<script module lang="ts">
	/** Useless without script: a page of `@renui/svelte/bun` refuses it. */
	export const client = true;
</script>

<script lang="ts">
	import type { TooltipProps } from './types';
	import './Tooltip.css';

	const {
		text = '',
		color,
		placement = 'top',
		delay = 0,
		class: className,
		children,
		content
	}: TooltipProps = $props();

	const uid = $props.id();
	const tooltipId = `ren-tooltip-${uid}`;
	const FOCUSABLE =
		'a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"])';

	let timer: ReturnType<typeof setTimeout> | undefined;
	let root: HTMLSpanElement | undefined = $state();
	let bubble: HTMLSpanElement | undefined = $state();
	/** Undefined until somebody asks for it. */
	let open: boolean | undefined = $state();

	// The bubble describes the first focusable element inside, else a focusable
	// ancestor, else the wrapper, which becomes focusable. Re-attached when the
	// child rewrites its ids.
	function attach(): void {
		if (!root) return;
		const target =
			root.querySelector<HTMLElement>(FOCUSABLE) ??
			root.parentElement?.closest<HTMLElement>(FOCUSABLE);
		if (!target) root.tabIndex = 0;
		const node = target ?? root;
		const ids = node.getAttribute('aria-describedby')?.split(' ') ?? [];
		// Writing an unchanged value would still notify the observer.
		if (!ids.includes(tooltipId))
			node.setAttribute('aria-describedby', [...ids, tooltipId].join(' '));
	}

	$effect(() => {
		if (!root) return;
		attach();
		const observer = new MutationObserver(attach);
		observer.observe(root, {
			subtree: true,
			childList: true,
			attributeFilter: ['aria-describedby']
		});
		return () => {
			observer.disconnect();
			clearTimeout(timer);
		};
	});

	function toggle(next: boolean, wait = 0): void {
		clearTimeout(timer);
		timer = setTimeout(() => {
			if (next !== open && (!next || content || text))
				bubble?.togglePopover(next);
		}, wait);
	}

	// A finger covers what it touches, and focus by press says nothing new: a
	// tooltip answers a pointer that rests and focus that a person has to see.
	function handleFocus({ target }: FocusEvent): void {
		if (target === root || (target as Element).matches(':focus-visible'))
			toggle(true);
	}

	$effect(() => {
		if (!open) return;
		// Capture runs before an enclosing dialog hears Escape. An open menu or
		// listbox owns its Escape; the tooltip yields to it.
		const onkeydown = (event: KeyboardEvent): void => {
			const target = event.target as Element;
			if (
				event.key !== 'Escape' ||
				target.closest('[role="menu"], [role="listbox"]') ||
				target.getAttribute('aria-expanded') === 'true'
			)
				return;
			event.preventDefault();
			event.stopPropagation();
			toggle(false);
		};
		document.addEventListener('keydown', onkeydown, true);
		return () => document.removeEventListener('keydown', onkeydown, true);
	});
</script>

<!-- svelte-ignore a11y_no_static_element_interactions (Hover mirrors focus; the description reaches assistive tech through aria-describedby.) -->
<span
	bind:this={root}
	class="ren-tooltip"
	data-placement={open === undefined ? undefined : placement}
	onpointerenter={(event) => {
		if (event.pointerType !== 'touch') toggle(true, delay);
	}}
	onpointerleave={() => toggle(false, 100)}
	onfocusin={handleFocus}
	onfocusout={() => toggle(false)}
>
	{@render children?.()}
	<!-- Inside the wrapper, so a pointer can travel onto it (WCAG 1.4.13). -->
	<span
		bind:this={bubble}
		id={tooltipId}
		class={[
			'ren-tooltip__bubble',
			color && `ren-tone ren-tone--${color}`,
			className
		]}
		data-theme="dark"
		role="tooltip"
		popover="manual"
		onbeforetoggle={(event) => (open = event.newState === 'open')}
	>
		{#if content}{@render content()}{:else}{text}{/if}
	</span>
</span>
