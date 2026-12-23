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
	{required}
	{disabled}
	{error}
	{hint}
	{size}
	{color}
	{describedBy}
	class={className}
>
	{#snippet children(field)}
		<div class="ren-field__control">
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
		--ren-field-pad-y: var(--ren-space-xs);
		field-sizing: content;
		padding-block: var(--ren-field-pad-y);
		min-block-size: calc(
			var(--ren-textarea-rows) * 1lh + 2 * var(--ren-field-pad-y)
		);
		resize: none;
	}

	.ren-textarea--count {
		padding-block-end: calc(var(--ren-field-pad-y) + var(--ren-space-md));
	}

	.ren-textarea__count {
		position: absolute;
		inset-block-end: var(--ren-space-2xs);
		inset-inline-end: var(--ren-space-xs);
		padding-inline: var(--ren-space-2xs);
		font-size: var(--ren-font-size-xs);
		font-variant-numeric: tabular-nums;
		color: var(--ren-color-text-muted);
		background: var(--ren-color-surface);
		line-height: var(--ren-line-height-tight);
		pointer-events: none;
	}
</style>
