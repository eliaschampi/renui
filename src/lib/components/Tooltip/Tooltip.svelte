<script lang="ts">
	import type { TooltipProps } from './types';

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
			if (next !== open && (content || text)) bubble?.togglePopover(next);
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

<style>
	.ren-tooltip {
		position: relative;
		display: inline-flex;
		align-items: center;
	}

	/* Anchor and place cost the browser more than all the rest of a tooltip: one
	   that nobody has asked for yet has neither. */
	.ren-tooltip[data-placement] {
		--ren-tooltip-area: block-start;
		--ren-tooltip-else: flip-block;
		anchor-name: --ren-tooltip;
		anchor-scope: --ren-tooltip;

		/* A stretched wrapper is wider than the one control it describes. */
		> :global(:first-child:nth-last-child(2)) {
			anchor-name: --ren-tooltip, --ren-anchor;
		}

		> .ren-tooltip__bubble {
			position-anchor: --ren-tooltip;
			position-area: var(--ren-tooltip-area);
			position-visibility: anchors-visible;
			position-try-fallbacks: var(--ren-tooltip-else);
		}
	}

	.ren-tooltip[data-placement='bottom'] {
		--ren-tooltip-area: block-end;
	}

	.ren-tooltip[data-placement='left'] {
		--ren-tooltip-area: inline-start;
		--ren-tooltip-else: flip-inline, --ren-tooltip-above;
	}

	.ren-tooltip[data-placement='right'] {
		--ren-tooltip-area: inline-end;
		--ren-tooltip-else: flip-inline, --ren-tooltip-above;
	}

	.ren-tooltip__bubble {
		position: fixed;
		inset: auto;
		max-inline-size: var(--ren-max-width-xs);
		margin: var(--ren-space-xs);
		padding: var(--ren-space-2xs) var(--ren-space-xs);
		border: 0;
		border-radius: var(--ren-radius-tooltip);
		background: var(--ren-color-surface-elevated);
		color: var(--ren-color-text);
		box-shadow: var(--ren-shadow-md);
		font-family: var(--ren-font-family-sans);
		font-size: var(--ren-font-size-xs);
		font-weight: var(--ren-font-weight-medium);
		line-height: var(--ren-line-height-tight);
		letter-spacing: normal;
		text-align: center;
		text-transform: none;
		text-wrap: balance;
		white-space: normal;
		pointer-events: auto;
		transition:
			opacity var(--ren-duration-fast) var(--ren-easing-default),
			display var(--ren-duration-fast) allow-discrete,
			overlay var(--ren-duration-fast) allow-discrete;
	}

	.ren-tooltip__bubble:global(.ren-tone) {
		background: var(--ren-tone-strong);
		color: var(--ren-tone-ink);
	}

	.ren-tooltip__bubble:not(:popover-open) {
		opacity: 0;
	}

	@starting-style {
		.ren-tooltip__bubble:popover-open {
			opacity: 0;
		}
	}

	@position-try --ren-tooltip-above {
		position-area: block-start;
	}
</style>
