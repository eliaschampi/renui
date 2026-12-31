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
		overflow: hidden;
		padding: var(--ren-space-2xs) var(--ren-field-pad-x) 0;
		color: var(--ren-color-text-muted);
		font-size: var(--ren-font-size-xs);
		line-height: var(--ren-line-height-tight);
	}

	.ren-field-message--error {
		color: var(--ren-color-danger);
		font-weight: var(--ren-font-weight-medium);
	}
</style>
