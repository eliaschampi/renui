<script lang="ts">
	import '../../styles/option.css';
	import type { TagOptionProps } from './types';

	const {
		label,
		color = 'primary',
		selected = false,
		disabled = false,
		class: className,
		onclick
	}: TagOptionProps = $props();
</script>

<button
	type="button"
	class={[
		'ren-option ren-tag-option',
		selected && `ren-tone ren-tone--${color}`,
		className
	]}
	aria-pressed={selected}
	aria-disabled={disabled || undefined}
	{disabled}
	{onclick}
>
	<span
		class={['ren-tag-option__dot', `ren-tone ren-tone--${color}`]}
		aria-hidden="true"
	></span>
	<span class="ren-option__label">{label}</span>
</button>

<style>
	.ren-tag-option {
		font-size: var(--ren-font-size-sm);
	}

	/* A key before it is chosen; then it is lit, and so is its light. */
	.ren-tag-option[aria-pressed='false'] {
		background: var(--ren-key-bg);
		box-shadow: var(--ren-key-shadow);

		&:hover {
			background: linear-gradient(var(--ren-color-hover) 0 0) var(--ren-key-bg);
		}
	}

	/* On its own it is a stop of the keyboard, not a row of an open list. */
	.ren-tag-option:focus-visible {
		outline: var(--ren-focus-outline);
	}

	/* In the space an icon would take, so rows line up. */
	.ren-tag-option__dot {
		flex-shrink: 0;
		inline-size: var(--ren-space-sm);
		aspect-ratio: 1;
		margin-inline: calc((var(--ren-icon-sm) - var(--ren-space-sm)) / 2);
		border-radius: var(--ren-radius-full);
		background: var(--ren-control-solid);

		[aria-pressed='true'] > & {
			background: var(--ren-bead);
		}
	}
</style>
