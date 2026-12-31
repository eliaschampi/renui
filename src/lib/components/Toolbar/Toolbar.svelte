<script lang="ts">
	import '../../styles/fade.css';
	import { walkTools } from '../../utils/roving';
	import type { ToolbarProps } from './types';
	import './Toolbar.css';

	const {
		title,
		description,
		orientation = 'horizontal',
		'aria-label': ariaLabel = title,
		children,
		class: className
	}: ToolbarProps = $props();

	const vertical = $derived(orientation === 'vertical');
</script>

<div
	{@attach walkTools(vertical)}
	class={[
		'ren-toolbar ren-surface ren-fade',
		vertical && 'ren-toolbar--vertical ren-fade--block',
		className
	]}
	role="toolbar"
	aria-label={ariaLabel}
	aria-orientation={orientation}
>
	{#if title}
		<p class="ren-toolbar__name">
			<strong>{title}</strong>
			{#if description}{description}{/if}
		</p>
	{/if}
	{@render children?.()}
</div>
