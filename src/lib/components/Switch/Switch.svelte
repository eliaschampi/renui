<script lang="ts">
	import '../../styles/choice.css';
	import type { SwitchProps } from './types';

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
		class: className = '',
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

<style>
	/* Off, an outline and a small dark bead; on, the accent fills it and the bead
	   grows and lights up. The state reads without the color. */
	.ren-switch {
		--ren-choice-size: calc(var(--ren-icon-md) + var(--ren-space-3xs));
	}

	.ren-switch:global(.ren-choice--sm) {
		--ren-choice-size: var(--ren-icon-sm);
	}

	.ren-switch:global(.ren-choice--lg) {
		--ren-choice-size: var(--ren-icon-lg);
	}

	input {
		inline-size: calc(var(--ren-choice-size) * 1.75);
		padding: var(--ren-space-3xs);
		border-radius: var(--ren-radius-full);
	}

	input::before {
		content: '';
		display: block;
		block-size: 100%;
		aspect-ratio: 1;
		border-radius: var(--ren-radius-full);
		background: var(--ren-color-text-muted);
		scale: 0.8;
		transition:
			translate var(--ren-duration-base) var(--ren-easing-spring),
			scale var(--ren-duration-base) var(--ren-easing-default),
			background-color var(--ren-duration-fast) var(--ren-easing-default);
	}

	input:checked {
		background: var(--ren-control-solid);
		border-color: var(--ren-control-solid);
	}

	input:checked::before {
		background: var(--ren-control-foreground);
		translate: calc(var(--ren-choice-size) * 0.75);
		scale: 1;
	}

	/* Pressing a switch presses its bead, not the track. */
	.ren-switch:active > input:enabled {
		transform: none;
	}

	.ren-switch:active > input:enabled::before {
		scale: 0.9;
	}
</style>
