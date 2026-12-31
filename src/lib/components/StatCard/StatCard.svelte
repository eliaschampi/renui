<script lang="ts">
	import Card from '../Card/Card.svelte';
	import IconTile from '../IconTile/IconTile.svelte';
	import type { StatCardProps } from './types';
	import './StatCard.css';

	const {
		title,
		value,
		icon,
		color = 'primary',
		description,
		href,
		class: className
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
