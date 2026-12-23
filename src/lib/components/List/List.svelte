<script lang="ts">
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
>
	{@render children?.()}
</ul>

<style>
	/* Rows on whatever surface holds them; the list draws no box of its own. */
	.ren-list {
		--ren-list-name: var(--ren-font-size-base);
		--ren-list-detail: var(--ren-font-size-sm);
		--ren-list-pad: var(--ren-space-xs);
		display: flex;
		flex-direction: column;
		inline-size: 100%;
		list-style: none;
	}

	.ren-list--sm {
		--ren-list-name: var(--ren-font-size-sm);
		--ren-list-detail: var(--ren-font-size-xs);
		--ren-list-pad: calc(var(--ren-space-2xs) + var(--ren-space-3xs));
	}

	/* A row that is pressed is wider than what it says: the header and the rows
	   beside it, pressed or not, start on the same line. */
	.ren-list:has(> :global(.ren-list-item--target)) > :global(li) {
		padding-inline: var(--ren-space-xs);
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
