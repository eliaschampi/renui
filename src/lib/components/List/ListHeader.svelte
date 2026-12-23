<script lang="ts">
	import Icon from '../Icon/Icon.svelte';
	import type { ListHeaderProps } from './types';

	const { title, icon, actions, class: className }: ListHeaderProps = $props();
</script>

<li class={['ren-list-header', className]}>
	{#if icon}<Icon {icon} size="sm" />{/if}
	<span class="ren-list-header__title">{title}</span>
	{#if actions}
		<span class="ren-list-header__actions">{@render actions()}</span>
	{/if}
</li>

<style>
	.ren-list-header {
		display: flex;
		align-items: center;
		gap: var(--ren-space-xs);
		min-block-size: var(--ren-row-height);
		color: var(--ren-color-text-muted);
	}

	/* On the same line as the names of the rows it heads. */
	.ren-list-header:has(+ :global(.ren-list-item--target)) {
		padding-inline: var(--ren-space-xs);
	}

	.ren-list-header__title {
		flex: 1;
		min-inline-size: 0;
		font-size: var(--ren-font-size-sm);
		font-weight: var(--ren-font-weight-semibold);
		line-height: var(--ren-line-height-tight);
	}

	.ren-list-header__actions {
		display: inline-flex;
		align-items: center;
		gap: var(--ren-space-xs);
	}
</style>
