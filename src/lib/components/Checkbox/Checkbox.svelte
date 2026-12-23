<script lang="ts">
	import '../../styles/choice.css';
	import type { CheckboxProps } from './types';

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
		class: className = '',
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

<style>
	.ren-checkbox {
		--ren-choice-size: var(--ren-icon-md);
	}

	.ren-checkbox:global(.ren-choice--sm) {
		--ren-choice-size: var(--ren-icon-sm);
	}

	input {
		inline-size: var(--ren-choice-size);
		border-radius: calc(var(--ren-radius-2xs) + var(--ren-border-width-thin));
	}

	input:is(:checked, :indeterminate) {
		background: var(--ren-control-solid);
		border-color: var(--ren-control-solid);
	}

	/* Six points: at rest they wait where the pen starts, checked they draw the
	   tick, indeterminate they lie flat. The browser moves them in between. */
	input::before {
		content: '';
		display: block;
		block-size: 100%;
		background: var(--ren-control-foreground);
		clip-path: polygon(17% 57%, 17% 57%, 17% 57%, 26% 48%, 26% 48%, 26% 48%);
		transition: clip-path var(--ren-duration-base) var(--ren-easing-default);
	}

	input:checked::before {
		clip-path: polygon(17% 57%, 41% 81%, 83% 34%, 74% 25%, 40% 63%, 26% 48%);
	}

	input:indeterminate::before {
		clip-path: polygon(22% 57%, 50% 57%, 78% 57%, 78% 43%, 50% 43%, 22% 43%);
	}
</style>
