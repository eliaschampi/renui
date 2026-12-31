<script lang="ts">
	import { setContext } from 'svelte';
	import { FACTS } from './context';
	import type { FactsProps } from './types';
	import './Facts.css';

	const { min, children, class: className }: FactsProps = $props();

	setContext(FACTS, true);
</script>

<dl class={['ren-facts', className]} style:--ren-facts-min={min}>
	{@render children?.()}
</dl>
