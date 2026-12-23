<script lang="ts">
	import Field from '../Field/Field.svelte';
	import type { TextareaProps } from './types';

	let {
		value = $bindable(''),
		label = '',
		placeholder = '',
		error = false,
		hint = '',
		maxlength,
		disabled = false,
		required = false,
		rows = 3,
		size = 'md',
		color = 'primary',
		showCount = false,
		id: idProp,
		'aria-label': ariaLabel,
		'aria-describedby': describedBy,
		class: className,
		...rest
	}: TextareaProps = $props();

	let textarea: HTMLTextAreaElement | undefined = $state();

	const uid = $props.id();
	const id = $derived(idProp ?? `ren-textarea-${uid}`);
	const counted = $derived(Boolean(showCount && maxlength));

	export function focus(): void {
		textarea?.focus();
	}
</script>

<Field
	for={id}
	{label}
	{disabled}
	{error}
	{hint}
	{size}
	{color}
	{describedBy}
	class={className}
>
	{#snippet children(field, name)}
		<div class="ren-field__control">
			{@render name()}

			<textarea
				{...rest}
				{...field}
				bind:this={textarea}
				bind:value
				{rows}
				{maxlength}
				{placeholder}
				{disabled}
				{required}
				class={[
					'ren-field__input ren-autofill',
					counted && 'ren-textarea--count'
				]}
				style:--ren-textarea-rows={rows}
				aria-label={ariaLabel ?? (label ? undefined : placeholder || undefined)}
			></textarea>

			{#if counted}
				<span class="ren-textarea__count" aria-hidden="true">
					{value?.length ?? 0}/{maxlength}
				</span>
			{/if}
		</div>
	{/snippet}
</Field>

<style>
	/* `rows` is the minimum height; the field grows with its content. */
	textarea {
		--ren-textarea-start: calc(
			(var(--ren-field-height) - 1lh) / 2 - var(--ren-border-width-thin)
		);
		--ren-textarea-end: var(--ren-textarea-start);
		field-sizing: content;
		padding: var(--ren-textarea-start) var(--ren-field-pad-x)
			var(--ren-textarea-end);
		min-block-size: calc(
			var(--ren-textarea-rows) * 1lh + var(--ren-textarea-start) +
				var(--ren-textarea-end)
		);
		resize: none;
	}

	:global(.ren-field__label) ~ textarea {
		--ren-textarea-start: var(--ren-space-2xs);
	}

	.ren-textarea--count {
		--ren-textarea-end: var(--ren-space-xl);
	}

	.ren-textarea__count {
		position: absolute;
		inset-block-end: var(--ren-space-xs);
		inset-inline-end: var(--ren-field-pad-x);
		font-size: var(--ren-font-size-xs);
		font-variant-numeric: tabular-nums;
		line-height: var(--ren-line-height-tight);
		pointer-events: none;
	}
</style>
