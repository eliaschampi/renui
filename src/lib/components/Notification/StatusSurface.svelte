<script lang="ts">
	import type { Snippet } from 'svelte';
	import CloseButton from '../CloseButton/CloseButton.svelte';
	import type { RenColor } from '../config';
	import { STATUS_GLYPHS } from './status';

	interface Props {
		color: RenColor;
		title?: string;
		message?: string;
		icon?: boolean;
		/** Toast look: raised, with a beam-lit tile */
		floating?: boolean;
		role?: 'alert' | 'status';
		closeLabel?: string;
		/** Closes itself after ms (0 = never); pauses on hover and focus */
		duration?: number;
		class?: string;
		children?: Snippet;
		/** On its way out: fades while the owner still renders it */
		leaving?: boolean;
		node?: HTMLElement;
		onclose?: () => void;
	}

	let {
		color,
		title,
		message,
		icon = true,
		floating = false,
		role,
		closeLabel,
		duration = 0,
		class: className,
		children,
		leaving = false,
		node = $bindable(),
		onclose
	}: Props = $props();

	// Countdown that pauses while hovered or focused; restarts when `duration` changes.
	let hovered = $state(false);
	let focused = $state(false);
	const held = $derived(hovered || focused);
	let elapsed = 0;
	let counted = 0;
	$effect(() => {
		if (duration !== counted) {
			counted = duration;
			elapsed = 0;
		}
		if (duration <= 0 || held) return;
		const start = Date.now();
		const timer = setTimeout(() => onclose?.(), duration - elapsed);
		return () => {
			clearTimeout(timer);
			elapsed += Date.now() - start;
		};
	});
</script>

<!-- Internal: the one status shell shared by Alert, Notification and Toaster.
     In flow it is a tinted panel; floating it is a raised card. Both carry the
     same seal: the status glyph on a solid tile. -->
<div
	bind:this={node}
	class={[
		'ren-status',
		`ren-tone ren-tone--${color}`,
		floating && 'ren-status--floating',
		duration > 0 && 'ren-status--timed',
		held && 'ren-status--held',
		leaving && 'ren-status--leaving',
		className
	]}
	style:--ren-status-duration={duration > 0 ? `${duration}ms` : undefined}
	{role}
	aria-atomic={role && 'true'}
	onpointerenter={() => (hovered = true)}
	onpointerleave={() => (hovered = false)}
	onfocusin={() => (focused = true)}
	onfocusout={(event) => {
		if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
			focused = false;
		}
	}}
>
	{#if icon}
		<svg class="ren-status__seal" viewBox="0 0 24 24" aria-hidden="true">
			{#each STATUS_GLYPHS[color] as d (d)}<path {d} />{/each}
		</svg>
	{/if}

	<div class="ren-status__body">
		{#if title}<p class="ren-status__title">{title}</p>{/if}
		{#if message}<p class="ren-status__text">{message}</p>{/if}
		{#if children}<div class="ren-status__text">{@render children()}</div>{/if}
	</div>

	{#if closeLabel}
		<CloseButton label={closeLabel} onclick={onclose} />
	{/if}
</div>

<style>
	.ren-status {
		--ren-status-seal: var(--ren-icon-lg);
		position: relative;
		display: flex;
		align-items: flex-start;
		gap: var(--ren-space-sm);
		padding: var(--ren-space-sm);
		overflow: hidden;
		color: var(--ren-tone-ink);
		background: var(--ren-tone-soft);
		border-radius: var(--ren-radius-panel);
		font-size: var(--ren-font-size-sm);
		line-height: var(--ren-line-height-normal);
		transition:
			opacity var(--ren-duration-base) var(--ren-easing-default),
			translate var(--ren-duration-base) var(--ren-easing-default);
	}

	.ren-status--leaving {
		opacity: 0;
	}

	.ren-status--floating {
		--ren-status-seal: var(--ren-icon-2xl);
		inline-size: min(100%, var(--ren-max-width-md));
		color: var(--ren-color-text);
		background: var(--ren-color-surface-raised);
		border: var(--ren-border-width-thin) solid var(--ren-color-edge);
		border-radius: var(--ren-radius-floating);
		box-shadow: var(--ren-shadow-lg);
	}

	/* The seal: a disc in flow, a tile on a toast. */
	.ren-status__seal {
		flex-shrink: 0;
		inline-size: var(--ren-status-seal);
		block-size: var(--ren-status-seal);
		padding: calc(var(--ren-status-seal) * 0.2);
		background: var(--ren-control-solid);
		border-radius: var(--ren-radius-full);
	}

	.ren-status__seal path {
		fill: none;
		stroke: var(--ren-control-foreground);
		stroke-width: 2.5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.ren-status--floating .ren-status__seal {
		border-radius: var(--ren-radius-control);
	}

	/* One line centers on the seal; more lines start level with it. */
	.ren-status__body {
		flex: 1;
		align-self: center;
		min-inline-size: 0;
		overflow-wrap: anywhere;
	}

	.ren-status__title {
		font-weight: var(--ren-font-weight-semibold);
	}

	.ren-status--floating .ren-status__title {
		font-size: var(--ren-font-size-base);
	}

	.ren-status--floating .ren-status__text {
		color: var(--ren-color-text-muted);
	}

	/* The button is taller than the line it shares; it does not stretch the row. */
	.ren-status > :global(.ren-close-button) {
		margin-block: calc(
			(var(--ren-status-seal) - var(--ren-control-height-sm)) / 2
		);
	}

	/* The countdown mirrors the timer, clear of the round corners. */
	.ren-status--timed::after {
		content: '';
		position: absolute;
		inset: auto var(--ren-space-sm) var(--ren-space-2xs);
		block-size: var(--ren-space-3xs);
		border-radius: var(--ren-radius-full);
		background: var(--ren-control-solid);
		transform-origin: left;
		animation: ren-status-countdown var(--ren-status-duration) linear forwards;
	}

	.ren-status--held::after {
		animation-play-state: paused;
	}

	@keyframes ren-status-countdown {
		to {
			transform: scaleX(0);
		}
	}

	/* The timer still dismisses; the line cannot animate truthfully in 1ms. */
	@media (prefers-reduced-motion: reduce) {
		.ren-status--timed::after {
			display: none;
		}
	}
</style>
