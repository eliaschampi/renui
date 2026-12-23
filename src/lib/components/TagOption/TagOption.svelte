<script lang="ts">
	import type { TagOptionProps } from './types';

	const {
		label,
		color = 'primary',
		selected = false,
		disabled = false,
		class: className = '',
		onclick
	}: TagOptionProps = $props();
</script>

<button
	type="button"
	class={[
		'ren-tag-option',
		selected && 'ren-tag-option--selected',
		`ren-tone ren-tone--${color}`,
		className
	]}
	aria-pressed={selected}
	{disabled}
	{onclick}
>
	<span class="ren-tag-option__dot" aria-hidden="true"></span>
	<span class="ren-tag-option__label">{label}</span>
</button>

<style>
	.ren-tag-option {
		display: flex;
		align-items: center;
		gap: var(--ren-space-xs);
		inline-size: 100%;
		min-block-size: var(--ren-row-height);
		padding: var(--ren-space-2xs) var(--ren-space-xs);
		border: 0;
		border-radius: var(--ren-radius-control);
		background: transparent;
		color: var(--ren-color-text);
		font-size: var(--ren-font-size-sm);
		line-height: var(--ren-line-height-tight);
		text-align: start;
		cursor: pointer;
		transition: background-color var(--ren-duration-fast)
			var(--ren-easing-default);
	}

	.ren-tag-option:hover {
		background: var(--ren-color-hover);
	}

	.ren-tag-option--selected {
		background: var(--ren-tone-soft);
		color: var(--ren-tone-ink);
		font-weight: var(--ren-font-weight-semibold);
	}

	.ren-tag-option--selected:hover {
		background: var(--ren-tone-strong);
	}

	.ren-tag-option:disabled {
		opacity: var(--ren-opacity-disabled);
		pointer-events: none;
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

	.ren-tag-option__label {
		flex: 1;
		min-inline-size: 0;
		overflow-wrap: anywhere;
	}
</style>
