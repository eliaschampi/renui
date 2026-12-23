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
		{#if icon}<IconTile {icon} {color} size="sm" />{/if}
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
	.ren-fact {
		position: relative;
		display: grid;
		align-content: start;
		gap: var(--ren-space-2xs);
		min-inline-size: 0;
		padding: var(--ren-space-sm) var(--ren-space-md);
		background: color-mix(
			in srgb,
			var(--ren-color-canvas) 65%,
			var(--ren-color-surface)
		);
		border: var(--ren-border-width-thin) solid var(--ren-color-border);
		border-radius: var(--ren-radius-panel);
		overflow-wrap: anywhere;
	}

	.ren-fact--icon {
		padding-inline-start: calc(var(--ren-space-xl) + 2 * var(--ren-space-sm));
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
		font-weight: var(--ren-font-weight-semibold);
		line-height: var(--ren-line-height-tight);
		letter-spacing: var(--ren-letter-spacing-wider);
		text-transform: uppercase;
	}

	.ren-fact:has(> dt > button) {
		cursor: pointer;
	}

	.ren-fact:has(> dt > button):hover {
		border-color: var(--ren-color-border-strong);
	}

	.ren-fact__label button {
		cursor: inherit;
		text-transform: inherit;
		letter-spacing: inherit;
		border-radius: var(--ren-radius-panel);
	}

	.ren-fact__value {
		min-inline-size: 0;
		font-weight: var(--ren-font-weight-bold);
		font-variant-numeric: tabular-nums;
		line-height: var(--ren-line-height-snug);
	}
</style>
