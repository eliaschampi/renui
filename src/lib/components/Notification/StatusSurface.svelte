<script lang="ts">
	import type { Snippet } from 'svelte';
	import CloseButton from '../CloseButton/CloseButton.svelte';
	import type { RenColor } from '../config';
	import { STATUS_GLYPHS } from './status';
	import './StatusSurface.css';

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
     same seal: the status glyph on a bead. -->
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
