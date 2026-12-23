<script lang="ts">
	import Card from '../Card/Card.svelte';
	import IconTile from '../IconTile/IconTile.svelte';
	import type { StatCardProps } from './types';

	const {
		title,
		value,
		icon,
		color = 'primary',
		description,
		href,
		class: className = ''
	}: StatCardProps = $props();
</script>

<Card {href} spaced={false} class="ren-stat-card {className}">
	<div class="ren-stat-card__body">
		<p class="ren-stat-card__title">{title}</p>
		{#if icon}<IconTile {icon} {color} size="sm" />{/if}
		<p class="ren-stat-card__value">{value}</p>
		{#if description}
			<p class="ren-stat-card__description">{description}</p>
		{/if}
	</div>
</Card>

<style>
	.ren-stat-card__body {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: center;
		column-gap: var(--ren-space-sm);
	}

	.ren-stat-card__title {
		color: var(--ren-color-text-muted);
		font-size: var(--ren-font-size-sm);
		font-weight: var(--ren-font-weight-medium);
		line-height: var(--ren-line-height-tight);
	}

	.ren-stat-card__value,
	.ren-stat-card__description {
		grid-column: 1 / -1;
	}

	.ren-stat-card__value {
		margin-block-start: var(--ren-space-2xs);
		font-size: var(--ren-font-size-3xl);
		font-weight: var(--ren-font-weight-semibold);
		font-variant-numeric: tabular-nums;
		letter-spacing: var(--ren-letter-spacing-tight);
		line-height: var(--ren-line-height-tight);
		overflow-wrap: break-word;
	}

	.ren-stat-card__description {
		margin-block-start: var(--ren-space-2xs);
		color: var(--ren-color-text-muted);
		font-size: var(--ren-font-size-sm);
		line-height: var(--ren-line-height-snug);
	}
</style>
