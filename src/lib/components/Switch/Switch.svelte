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

<style>
	/* A white bead on a track; the track lights up under it. */
	.ren-switch {
		--ren-choice-size: var(--ren-icon-lg);
	}

	.ren-switch:global(.ren-choice--sm) {
		--ren-choice-size: calc(var(--ren-icon-sm) + var(--ren-space-2xs));
	}

	.ren-switch:global(.ren-choice--lg) {
		--ren-choice-size: calc(var(--ren-icon-lg) + var(--ren-space-2xs));
	}

	input {
		inline-size: calc(var(--ren-choice-size) * 1.7);
		padding: var(--ren-space-3xs);
		background: var(--ren-color-text-light);
		border: 0;
		border-radius: var(--ren-radius-full);
	}

	input::before {
		content: '';
		display: block;
		block-size: 100%;
		aspect-ratio: 1;
		border-radius: var(--ren-radius-full);
		background: var(--ren-color-white);
		box-shadow: var(--ren-shadow-sm);
		transition:
			translate var(--ren-duration-base) var(--ren-easing-spring),
			scale var(--ren-duration-fast) var(--ren-easing-default);
	}

	input:checked {
		background: var(--ren-control-solid);
	}

	input:checked::before {
		translate: calc(var(--ren-choice-size) * 0.7);
	}

	/* The system draws a box to check, which is as wide as it is tall. */
	@media (forced-colors: active) {
		input {
			inline-size: var(--ren-choice-size);
		}

		input::before {
			display: none;
		}
	}

	/* Pressing a switch presses its bead, not the track. */
	.ren-switch:active > input:enabled {
		transform: none;
	}

	.ren-switch:active > input:enabled::before {
		scale: 0.88;
	}
</style>
