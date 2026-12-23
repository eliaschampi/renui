<script lang="ts">
	import './field.css';
	import type { FieldProps } from './types';

	const {
		for: id,
		label,
		disabled,
		error,
		hint,
		describedBy,
		size,
		color,
		width,
		class: className,
		children
	}: FieldProps = $props();

	const invalid = $derived(Boolean(error));
	const problem = $derived(typeof error === 'string' && error);
	const message = $derived(problem || hint);
	const description = $derived(
		[describedBy, message && `${id}-message`].filter(Boolean).join(' ') ||
			undefined
	);
</script>

{#snippet name()}
	{#if label}<label for={id} class="ren-field__label">{label}</label>{/if}
{/snippet}

<!-- Internal: what every text field has around its control, and the name the
     control writes inside its well. -->
<div
	class={[
		'ren-field',
		`ren-field--${size}`,
		invalid && 'ren-field--invalid',
		disabled && 'ren-field--disabled',
		`ren-tone ren-tone--${invalid ? 'danger' : color}`,
		className
	]}
	style:width
>
	{@render children(
		{
			id,
			'aria-invalid': invalid || undefined,
			'aria-describedby': description
		},
		name
	)}

	<!-- Always mounted so the live region announces messages as they appear. -->
	<div class="ren-field-message" aria-live="polite">
		{#if message}
			<div
				id={`${id}-message`}
				class={[
					'ren-field-message__text',
					problem && 'ren-field-message--error'
				]}
			>
				{message}
			</div>
		{/if}
	</div>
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
		padding: var(--ren-space-2xs) var(--ren-field-pad-x) 0;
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
