<script lang="ts">
	import '../../styles/skeleton.css';
	import type { SkeletonProps } from './types';
	import './Skeleton.css';

	const {
		shape = 'text',
		width,
		height,
		lines = 1,
		class: className
	}: SkeletonProps = $props();

	const count = $derived(
		shape === 'text' ? Math.max(1, Math.floor(lines) || 1) : 1
	);
</script>

<!-- Decorative: the region being loaded carries aria-busy="true". -->
{#if count > 1}
	<span
		class={['ren-skeleton-lines', className]}
		style:inline-size={width}
		aria-hidden="true"
	>
		{#each { length: count }, index (index)}
			<span class="ren-skeleton ren-skeleton--text" style:block-size={height}
			></span>
		{/each}
	</span>
{:else}
	<span
		class={['ren-skeleton', `ren-skeleton--${shape}`, className]}
		style:inline-size={width ?? (shape === 'circle' ? height : undefined)}
		style:block-size={shape === 'circle' ? undefined : height}
		aria-hidden="true"
	></span>
{/if}
