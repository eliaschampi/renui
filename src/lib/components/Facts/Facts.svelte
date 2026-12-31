<script lang="ts">
	import { setContext } from 'svelte';
	import { FACTS } from './context';
	import type { FactsProps } from './types';

	const { min, children, class: className }: FactsProps = $props();

	setContext(FACTS, true);
</script>

<dl class={['ren-facts', className]} style:--ren-facts-min={min}>
	{@render children?.()}
</dl>

<style>
	.ren-facts {
		display: grid;
		grid-template-columns: repeat(
			auto-fit,
			minmax(min(100%, var(--ren-facts-min, var(--ren-min-width-sm))), 1fr)
		);
		gap: var(--ren-space-sm);
	}

	/* Leave room for the tile alongside the value. An explicit min still wins. */
	.ren-facts:has(> :global(.ren-fact--icon)) {
		--ren-facts-min: var(--ren-min-width-md);
	}
</style>
