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

	/* It takes a value, so it has a ground before it is chosen, deeper on hover. */
	.ren-tag-option[aria-pressed='false'] {
		background: var(--ren-color-surface-inset);

		&:hover {
			background: var(--ren-color-background-secondary);
		}
	}

	/* On its own it is a stop of the keyboard, not a row of an open list. */
	.ren-tag-option:focus-visible {
		outline: var(--ren-focus-outline);
	}

	/* The dot sits in the space an icon would take, so rows line up. */
	.ren-tag-option__dot {
		flex-shrink: 0;
		inline-size: var(--ren-space-xs);
		aspect-ratio: 1;
		margin-inline: calc((var(--ren-icon-sm) - var(--ren-space-xs)) / 2);
		border-radius: var(--ren-radius-full);
		background: var(--ren-control-accent);
	}
</style>
