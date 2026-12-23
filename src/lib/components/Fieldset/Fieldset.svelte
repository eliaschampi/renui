<script lang="ts">
	import type { FieldsetProps } from './types';

	const {
		legend = '',
		class: className = '',
		children
	}: FieldsetProps = $props();
</script>

<fieldset class={['ren-fieldset', className]}>
	{#if legend}
		<legend class="ren-fieldset__legend">{legend}</legend>
	{/if}
	<div class="ren-fieldset__content">
		{@render children?.()}
	</div>
</fieldset>

<style>
	/* A group is a name and a line, not a box: it lives inside a surface. */
	.ren-fieldset {
		min-inline-size: 0;
		border: 0;
	}

	:global(.ren-fieldset) + .ren-fieldset {
		padding-block-start: var(--ren-space-md);
		border-block-start: var(--ren-border-width-thin) solid
			var(--ren-color-border);
	}

	/* Floated: the browser stops drawing it over the border. */
	.ren-fieldset__legend {
		float: inline-start;
		inline-size: 100%;
		margin-block-end: var(--ren-space-sm);
		font-size: var(--ren-font-size-base);
		font-weight: var(--ren-font-weight-semibold);
		line-height: var(--ren-line-height-snug);
	}

	.ren-fieldset__content {
		clear: both;
		display: flex;
		flex-direction: column;
		gap: var(--ren-space-md);
	}
</style>
