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
		--ren-icon-tile-size: var(--ren-space-2xl);
		inline-size: var(--ren-icon-tile-size);
		block-size: var(--ren-icon-tile-size);
		border-radius: var(--ren-radius-full);
		background: var(--ren-control-solid);
		box-shadow: var(--ren-tone-glow);
		color: var(--ren-control-foreground);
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
		--ren-icon-tile-size: var(--ren-space-xl);
	}

	.ren-icon-tile--lg {
		--ren-icon-tile-size: var(--ren-space-3xl);
	}

	.ren-icon-tile--xl {
		--ren-icon-tile-size: var(--ren-space-4xl);
	}
</style>
