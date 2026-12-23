<script lang="ts">
	// Imported here, not in the barrel: bundlers drop CSS imported by a
	// side-effect-free re-export module.
	import './field.css';
	import FieldLabel from './FieldLabel.svelte';
	import FieldMessage from './FieldMessage.svelte';
	import type { FieldProps } from './types';

	let {
		for: id,
		root = $bindable(),
		label = '',
		required = false,
		disabled = false,
		error,
		hint = '',
		describedBy,
		size,
		color,
		width,
		class: className,
		children
	}: FieldProps = $props();

	const messageId = $derived(`${id}-message`);
	const invalid = $derived(Boolean(error));
	const errorText = $derived(typeof error === 'string' ? error : '');
	const description = $derived(
		[describedBy, errorText || hint ? messageId : undefined]
			.filter(Boolean)
			.join(' ') || undefined
	);
</script>

<!-- Internal: what every text field has around its control. -->
<div
	bind:this={root}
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
	{#if label}
		<FieldLabel for={id} {label} {required} />
	{/if}

	{@render children({
		id,
		'aria-invalid': invalid || undefined,
		'aria-describedby': description
	})}

	<FieldMessage id={messageId} error={errorText} {hint} />
</div>
