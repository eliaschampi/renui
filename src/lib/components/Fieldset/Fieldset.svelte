<script lang="ts">
	import type { FieldsetProps } from './types';

	const { legend = '', class: className, children }: FieldsetProps = $props();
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
	/* A group inside a card is a well, and its fields sink one step deeper. */
	.ren-fieldset {
		min-inline-size: 0;
		padding: var(--ren-space-md);
		background: var(--ren-color-surface-inset);
		border: var(--ren-border-width-thin) solid var(--ren-color-edge);
		border-radius: var(--ren-radius-panel);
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
