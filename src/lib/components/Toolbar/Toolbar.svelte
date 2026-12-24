<script lang="ts">
	import '../../styles/fade.css';
	import { walkTools } from '../../utils/roving';
	import type { ToolbarProps } from './types';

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

<style>
	/* A strip of glass as wide as its tools; it scrolls where they do not fit. Its
	   corners go around those of a small button. */
	.ren-toolbar {
		--ren-divider-space: var(--ren-space-2xs);
		display: flex;
		align-items: center;
		gap: var(--ren-space-3xs);
		inline-size: fit-content;
		max-inline-size: 100%;
		padding: var(--ren-space-2xs);
		overflow: auto hidden;
		border-radius: calc(var(--ren-radius-base) + var(--ren-space-2xs));
		scrollbar-width: none;
	}

	.ren-toolbar--vertical {
		flex-direction: column;
		max-block-size: 100%;
		overflow: hidden auto;
	}

	.ren-toolbar > :global(*) {
		flex-shrink: 0;
	}

	/* Between two groups, a thread that touches neither edge. */
	.ren-toolbar > :global(.ren-divider) {
		align-self: center;
		block-size: var(--ren-icon-md);
	}

	.ren-toolbar--vertical > :global(.ren-divider) {
		inline-size: var(--ren-icon-md);
		block-size: 0;
	}

	.ren-toolbar__name {
		padding-inline: var(--ren-space-sm);
		color: var(--ren-color-text-muted);
		font-size: var(--ren-font-size-sm);
		line-height: var(--ren-line-height-tight);
		white-space: nowrap;

		strong {
			margin-inline-end: var(--ren-space-2xs);
			color: var(--ren-color-text);
			font-size: var(--ren-font-size-base);
			font-weight: var(--ren-font-weight-semibold);
		}
	}
</style>
