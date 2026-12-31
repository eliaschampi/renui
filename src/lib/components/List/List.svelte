<script lang="ts">
	import { walkRows } from '../../utils/roving';
	import type { ListProps } from './types';

	const {
		size = 'md',
		color = 'primary',
		disabled = false,
		maxHeight,
		class: className,
		children
	}: ListProps = $props();
</script>

<!-- role="list" keeps list semantics in Safari once list-style is removed. -->
<ul
	class={[
		'ren-list',
		size === 'sm' && 'ren-list--sm',
		maxHeight && `ren-list--max-${maxHeight} ren-scroll-contain`,
		`ren-tone ren-tone--${color}`,
		className
	]}
	role="list"
	inert={disabled || undefined}
	{@attach walkRows}
>
	{@render children?.()}
</ul>

<style>
	/* A group of rows is one tile of glass. */
	.ren-list {
		--ren-list-name: var(--ren-font-size-base);
		--ren-list-detail: var(--ren-font-size-sm);
		display: flex;
		flex-direction: column;
		inline-size: 100%;
		padding: calc(var(--ren-space-2xs) + var(--ren-space-3xs));
		list-style: none;
		background: var(--ren-color-tile);
		border: var(--ren-border-width-thin) solid var(--ren-color-edge);
		border-radius: var(--ren-radius-panel);
	}

	.ren-list--sm {
		--ren-list-name: var(--ren-font-size-sm);
		--ren-list-detail: var(--ren-font-size-xs);
	}

	/* The header and the rows, pressed or not, start on the same line. In a capped
	   list they scroll at their own height instead of being squeezed into it. Those
	   out of view are not laid out: a list of hundreds costs what is seen of it. */
	.ren-list > :global(li) {
		flex-shrink: 0;
		content-visibility: auto;
		contain-intrinsic-block-size: auto
			calc(var(--ren-space-3xl) + var(--ren-space-xs));
	}

	/* Inner scroller only when capped; unbounded lists stay in the parent. */
	.ren-list--max-sm,
	.ren-list--max-md,
	.ren-list--max-lg {
		overflow: hidden auto;
	}

	.ren-list--max-sm {
		max-block-size: calc(var(--ren-space-3xl) * 3);
	}

	.ren-list--max-md {
		max-block-size: calc(var(--ren-space-3xl) * 4);
	}

	.ren-list--max-lg {
		max-block-size: calc(var(--ren-space-3xl) * 5);
	}

	.ren-list[inert] {
		opacity: var(--ren-opacity-disabled);
	}
</style>
