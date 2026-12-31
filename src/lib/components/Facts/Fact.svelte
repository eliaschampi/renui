<script lang="ts">
	import '../../styles/identity.css';
	import { hasContext } from 'svelte';
	import IconTile from '../IconTile/IconTile.svelte';
	import { FACTS } from './context';
	import type { FactProps } from './types';
	import './Fact.css';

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
				aria-label={ariaLabel}
			>
				{label}
			</button>
		{:else}
			{label}
		{/if}
	</dt>
	<dd class="ren-fact__value">
		{#if children}{@render children()}{:else}{value}{/if}
	</dd>
</svelte:element>
