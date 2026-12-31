<script lang="ts">
	import Icon from '../Icon/Icon.svelte';
	import type { ListHeaderProps } from './types';
	import './ListHeader.css';

	const { title, icon, actions, class: className }: ListHeaderProps = $props();
</script>

<li class={['ren-list-header', className]}>
	{#if icon}<Icon {icon} size="sm" />{/if}
	<span class="ren-list-header__title">{title}</span>
	{#if actions}
		<span class="ren-list-header__actions">{@render actions()}</span>
	{/if}
</li>
