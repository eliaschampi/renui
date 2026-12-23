<script lang="ts">
	// Imported by a component, not the barrel: bundlers drop CSS imported by a
	// side-effect-free re-export module.
	import './field.css';
	import type { FieldMessageProps } from './types';

	const { id, error = '', hint = '' }: FieldMessageProps = $props();

	const text = $derived(error || hint);
</script>

<!-- Always mounted so the live region announces messages as they appear. -->
<div class="ren-field-message" aria-live="polite">
	{#if text}
		<div
			{id}
			class={['ren-field-message__text', error && 'ren-field-message--error']}
		>
			{text}
		</div>
	{/if}
</div>

<style>
	.ren-field-message {
		display: grid;
		grid-template-rows: 0fr;
		transition: grid-template-rows var(--ren-duration-base)
			var(--ren-easing-default);
	}

	.ren-field-message:has(*) {
		grid-template-rows: 1fr;
	}

	.ren-field-message__text {
		display: flex;
		gap: var(--ren-space-2xs);
		min-block-size: 0;
		overflow: hidden;
		padding-block-start: var(--ren-space-2xs);
		color: var(--ren-color-text-muted);
		font-size: var(--ren-font-size-xs);
		line-height: var(--ren-line-height-tight);
	}

	.ren-field-message--error {
		color: var(--ren-color-danger);
	}

	/* The alert sign, with the line of the icons, centered on the first line. */
	.ren-field-message--error::before {
		content: '';
		flex-shrink: 0;
		inline-size: var(--ren-icon-xs);
		block-size: var(--ren-icon-xs);
		margin-block-start: var(--ren-space-3xs);
		border: var(--ren-icon-stroke) solid;
		border-radius: var(--ren-radius-full);
		background: linear-gradient(currentColor 55%, #0000 0 75%, currentColor 0)
			center / var(--ren-icon-stroke) calc(var(--ren-icon-xs) / 2) no-repeat;
	}
</style>
