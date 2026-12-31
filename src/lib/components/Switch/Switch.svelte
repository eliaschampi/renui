<script lang="ts">
	import '../../styles/choice.css';
	import type { SwitchProps } from './types';
	import './Switch.css';

	let {
		checked = $bindable(false),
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
	}: SwitchProps = $props();

	function handleChange(event: Event): void {
		checked = (event.currentTarget as HTMLInputElement).checked;
		onchange?.(checked, event);
	}
</script>

<label
	class={[
		'ren-choice ren-switch',
		`ren-choice--${size}`,
		`ren-tone ren-tone--${color}`,
		className
	]}
>
	<input
		type="checkbox"
		role="switch"
		class="ren-choice__mark"
		{id}
		{name}
		{value}
		{checked}
		{disabled}
		{required}
		aria-label={ariaLabel}
		onchange={handleChange}
	/>
	{#if label || children}
		<span class="ren-choice__label">
			{#if children}{@render children()}{:else}{label}{/if}
		</span>
	{/if}
</label>
