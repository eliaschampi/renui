<script lang="ts">
	import type { Snippet } from 'svelte';
	import '../../styles/floating.css';
	import { createOverlay } from '../../utils/overlay.svelte';
	import { walkRows } from '../../utils/roving';

	const { id, children }: { id: string; children: Snippet } = $props();

	let surface: HTMLDivElement | undefined = $state();

	const overlay = createOverlay(() => surface, { popover: 'auto' });
</script>

<!-- Internal: the links of a group, beside the rail. -->
<div
	bind:this={surface}
	{id}
	{...overlay.props}
	{@attach walkRows}
	class="ren-floating"
	data-placement="right-start"
>
	{#if overlay.mounted}{@render children()}{/if}
</div>
