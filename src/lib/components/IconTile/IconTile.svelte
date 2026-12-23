<script lang="ts">
	import Icon from '../Icon/Icon.svelte';
	import type { IconTileProps } from './types';

	const {
		icon,
		color = 'primary',
		size = 'md',
		class: className
	}: IconTileProps = $props();
</script>

<span
	class={[
		'ren-icon-tile',
		`ren-icon-tile--${size}`,
		`ren-tone ren-tone--${color}`,
		className
	]}
	aria-hidden="true"
>
	<Icon {icon} {size} />
</span>

<style>
	.ren-icon-tile {
		display: inline-grid;
		flex-shrink: 0;
		place-items: center;
		inline-size: var(--ren-space-2xl);
		aspect-ratio: 1;
		border-radius: var(--ren-radius-tile);
		background: var(--ren-tone-soft);
		color: var(--ren-tone-ink);
	}

	/* It answers the surface it sits on (--ren-surface-hover), never itself: a
	   tile is not a control. Transform only, so motion stays on the compositor. */
	.ren-icon-tile :global(.ren-icon) {
		transform: translateY(
				calc(var(--ren-surface-hover) * var(--ren-interactive-lift) * 2)
			)
			rotate(calc(var(--ren-surface-hover) * var(--ren-motion-scale) * -8deg));
		transition: transform var(--ren-duration-base) var(--ren-easing-spring);
	}

	.ren-icon-tile--sm {
		inline-size: var(--ren-space-xl);
	}

	.ren-icon-tile--lg {
		inline-size: var(--ren-space-3xl);
		border-radius: var(--ren-radius-md);
	}

	.ren-icon-tile--xl {
		inline-size: var(--ren-space-4xl);
		border-radius: var(--ren-radius-xl);
	}
</style>
