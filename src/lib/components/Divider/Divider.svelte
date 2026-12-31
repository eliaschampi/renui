<script lang="ts">
	import type { DividerProps } from './types';
	import './Divider.css';

	const {
		orientation = 'horizontal',
		align = 'center',
		label,
		variant = 'solid',
		spacing = 'md',
		class: className
	}: DividerProps = $props();

	const classes = $derived([
		'ren-divider',
		orientation === 'vertical' && 'ren-divider--vertical',
		variant === 'dashed' && 'ren-divider--dashed',
		className
	]);
	// The default spacing lives in CSS; only a change is written inline.
	const space = $derived(
		spacing === 'md'
			? undefined
			: spacing === 'none'
				? '0'
				: `var(--ren-space-${spacing})`
	);
	const vertical = $derived(
		orientation === 'vertical' ? 'vertical' : undefined
	);
</script>

{#if label}
	<div
		class={[classes, `ren-divider--labeled ren-divider--${align}`]}
		style:--ren-divider-space={space}
		role="separator"
		aria-orientation={vertical}
		aria-label={label}
	>
		<span class="ren-divider__label">{label}</span>
	</div>
{:else}
	<hr
		class={classes}
		style:--ren-divider-space={space}
		aria-orientation={vertical}
	/>
{/if}
