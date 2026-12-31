<script lang="ts">
	import DropdownItem from '../Dropdown/DropdownItem.svelte';
	import type { ContextItemProps } from './types';

	const { title = '', shortcut = '', ...item }: ContextItemProps = $props();
</script>

<DropdownItem {...item}>
	<span class="ren-context-item__title">{title}</span>
	{#if shortcut}
		<kbd class="ren-context-item__shortcut">{shortcut}</kbd>
	{/if}
</DropdownItem>

<style>
	.ren-context-item__title {
		flex: 1;
	}

	.ren-context-item__shortcut {
		color: var(--ren-color-text-muted);
		font-size: var(--ren-font-size-xs);
	}
</style>
