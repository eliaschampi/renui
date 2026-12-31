<script lang="ts">
	import Field from '../Field/Field.svelte';
	import type { TextareaProps } from './types';
	import './Textarea.css';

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
		<div
			class={[
				'ren-field__control ren-textarea',
				counted && 'ren-textarea--count'
			]}
		>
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
				class="ren-field__input ren-autofill"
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
