<script lang="ts">
	import '../../styles/choice.css';
	import type { CheckboxProps } from './types';
	import './Checkbox.css';

	let {
		checked = $bindable(false),
		indeterminate = $bindable(false),
		id,
		name,
		value,
		label = '',
		size = 'md',
		color = 'primary',
		disabled = false,
		required = false,
		class: className,
		children,
		onchange,
		'aria-label': ariaLabel
	}: CheckboxProps = $props();

	function handleChange(event: Event): void {
		checked = (event.currentTarget as HTMLInputElement).checked;
		indeterminate = false;
		onchange?.(checked, event);
	}
</script>

<label
	class={[
		'ren-choice ren-checkbox',
		`ren-choice--${size}`,
		`ren-tone ren-tone--${color}`,
		className
	]}
>
	<input
		type="checkbox"
		class="ren-choice__mark"
		{id}
		{name}
		{value}
		{checked}
		{disabled}
		{required}
		aria-label={ariaLabel}
		onchange={handleChange}
		bind:indeterminate
	/>
	{#if label || children}
		<span class="ren-choice__label">
			{#if children}{@render children()}{:else}{label}{/if}
		</span>
	{/if}
</label>
