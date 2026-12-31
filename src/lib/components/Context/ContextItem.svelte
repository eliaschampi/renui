<script lang="ts">
	import DropdownItem from '../Dropdown/DropdownItem.svelte';
	import type { ContextItemProps } from './types';
	import './ContextItem.css';

	const { title = '', shortcut = '', ...item }: ContextItemProps = $props();
</script>

<DropdownItem {...item}>
	<span class="ren-context-item__title">{title}</span>
	{#if shortcut}
		<kbd class="ren-context-item__shortcut">{shortcut}</kbd>
	{/if}
</DropdownItem>
