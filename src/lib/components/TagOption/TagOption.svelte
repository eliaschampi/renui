<script module lang="ts">
	/** Useless without script: a page of `@renui/svelte/bun` refuses it. */
	export const client = true;
</script>

<script lang="ts">
	import '../../styles/option.css';
	import type { TagOptionProps } from './types';
	import './TagOption.css';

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
