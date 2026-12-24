<script lang="ts">
	import '../../styles/identity.css';
	import { hasContext } from 'svelte';
	import IconTile from '../IconTile/IconTile.svelte';
	import { FACTS } from './context';
	import type { FactProps } from './types';

	const {
		label,
		value,
		icon,
		color,
		children,
		onclick,
		'aria-label': ariaLabel,
		class: className
	}: FactProps = $props();

	const tag = hasContext(FACTS) ? 'div' : 'dl';
</script>

<svelte:element
	this={tag}
	class={['ren-fact', icon && 'ren-fact--icon', className]}
>
	<dt class="ren-fact__label">
		{#if icon}<IconTile {icon} {color} />{/if}
		{#if onclick}
			<button
				class="ren-identity__link"
				type="button"
				{onclick}
				aria-label={ariaLabel}>{label}</button
			>
		{:else}
			{label}
		{/if}
	</dt>
	<dd class="ren-fact__value">
		{#if children}{@render children()}{:else}{value}{/if}
	</dd>
</svelte:element>

<style>
	/* The read-only twin of a field: a small name over its value, on a ground of
	   its own. */
	.ren-fact {
		--ren-identity-corner: calc(
			var(--ren-radius-panel) - var(--ren-border-width-thin)
		);
		position: relative;
		display: grid;
		align-content: center;
		gap: var(--ren-space-3xs);
		min-inline-size: 0;
		padding: var(--ren-space-sm) var(--ren-space-md);
		background: var(--ren-color-tile);
		border: var(--ren-border-width-thin) solid var(--ren-color-edge);
		border-radius: var(--ren-radius-panel);
		overflow-wrap: break-word;
	}

	.ren-fact--icon {
		padding-inline-start: calc(var(--ren-space-2xl) + 2 * var(--ren-space-sm));
	}

	.ren-fact:has(> dt > button) {
		cursor: pointer;
	}

	.ren-fact:has(> dt > button):hover {
		background:
			linear-gradient(var(--ren-color-hover) 0 0), var(--ren-color-tile);
	}

	.ren-fact__label :global(.ren-icon-tile) {
		position: absolute;
		inset-inline-start: var(--ren-space-sm);
		inset-block: 0;
		margin-block: auto;
	}

	.ren-fact__label {
		color: var(--ren-color-text-muted);
		font-size: var(--ren-font-size-xs);
		font-weight: var(--ren-font-weight-medium);
		line-height: var(--ren-line-height-snug);
	}

	.ren-fact__label button {
		cursor: inherit;
	}

	.ren-fact__value {
		min-inline-size: 0;
		font-weight: var(--ren-font-weight-semibold);
		font-variant-numeric: tabular-nums;
		line-height: var(--ren-line-height-snug);
	}
</style>
