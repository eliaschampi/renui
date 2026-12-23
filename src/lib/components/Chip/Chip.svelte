<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = { chipRemove: en.chipRemove };
</script>

<script lang="ts">
	import Glyph, { CROSS } from '../Icon/Glyph.svelte';
	import Icon from '../Icon/Icon.svelte';
	import { useRenLocale } from '../../i18n';
	import type { ChipProps } from './types';

	const {
		color = 'primary',
		size = 'sm',
		icon,
		closable = false,
		class: className,
		children,
		closeLabel,
		onclose,
		onclick
	}: ChipProps = $props();

	const i18n = useRenLocale(COPY);
</script>

{#snippet content()}
	{#if icon}<Icon {icon} />{/if}
	<span class="ren-chip__text">{@render children?.()}</span>
{/snippet}

<!-- The action and the remove control are siblings, never nested. -->
<span
	class={[
		'ren-chip',
		`ren-tone ren-tone--${color}`,
		size === 'md' && 'ren-chip--md',
		onclick && 'ren-chip--interactive',
		className
	]}
>
	{#if onclick}
		<button type="button" class="ren-chip__action" {onclick}>
			{@render content()}
		</button>
	{:else}
		{@render content()}
	{/if}

	{#if closable}
		<button
			type="button"
			class="ren-chip__close"
			aria-label={closeLabel ?? i18n.t.chipRemove}
			onclick={(event) => {
				event.stopPropagation();
				onclose?.(event);
			}}
		>
			<Glyph d={CROSS} />
		</button>
	{/if}
</span>

<style>
	.ren-chip {
		--ren-chip-height: var(--ren-space-lg);
		--ren-chip-pad: var(--ren-space-xs);
		--ren-icon-size: var(--ren-icon-xs);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: var(--ren-space-2xs);
		inline-size: fit-content;
		min-inline-size: var(--ren-chip-height);
		max-inline-size: 100%;
		min-block-size: var(--ren-chip-height);
		padding-inline: var(--ren-chip-pad);
		border-radius: var(--ren-radius-full);
		background: var(--ren-tone-soft);
		color: var(--ren-tone-ink);
		font-size: var(--ren-font-size-xs);
		font-weight: var(--ren-font-weight-medium);
		line-height: var(--ren-line-height-tight);
		white-space: nowrap;
		transition: var(--ren-transition-interactive);
	}

	.ren-chip--md {
		--ren-chip-height: calc(var(--ren-space-lg) + var(--ren-space-2xs));
		--ren-chip-pad: var(--ren-space-sm);
		--ren-icon-size: var(--ren-icon-sm);
		font-size: var(--ren-font-size-sm);
	}

	.ren-chip__text {
		min-inline-size: 0;
		overflow-x: clip;
		text-overflow: ellipsis;
	}

	/* The action covers the chip; its padding moves inside so it is all target. */
	.ren-chip--interactive {
		padding-inline: 0;
	}

	/* Only what is pressed grows for a finger. */
	@media (pointer: coarse) {
		.ren-chip--interactive {
			--ren-chip-height: var(--ren-control-height-xs);
		}
	}

	.ren-chip--interactive:hover {
		background: var(--ren-tone-strong);
	}

	.ren-chip--interactive:active {
		transform: scale(var(--ren-interactive-press-scale));
	}

	.ren-chip__action {
		display: inline-flex;
		align-items: center;
		gap: inherit;
		min-inline-size: 0;
		min-block-size: inherit;
		padding: 0 var(--ren-chip-pad);
		background: none;
		border: 0;
		border-radius: inherit;
		color: inherit;
		cursor: pointer;
	}

	.ren-chip__close {
		--ren-icon-size: var(--ren-icon-xs);
		display: inline-grid;
		flex-shrink: 0;
		place-items: center;
		inline-size: var(--ren-space-md);
		block-size: var(--ren-space-md);
		margin-inline-end: calc(var(--ren-space-2xs) * -1);
		padding: 0;
		background: none;
		border: 0;
		border-radius: var(--ren-radius-full);
		color: inherit;
		cursor: pointer;
	}

	.ren-chip--interactive .ren-chip__close {
		margin-inline: calc(var(--ren-chip-pad) * -1) var(--ren-space-2xs);
	}

	.ren-chip__close:hover {
		background: color-mix(in srgb, currentColor 16%, transparent);
	}
</style>
