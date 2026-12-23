<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = { timePlaceholder: en.timePlaceholder };
</script>

<script lang="ts">
	import { useRenLocale } from '../../i18n';
	import Input from '../Input/Input.svelte';
	import type { TimePickerProps } from './types';

	let {
		defaultValue,
		value = $bindable(defaultValue ?? ''),
		clearable = true,
		onchange,
		'aria-label': ariaLabel,
		class: className,
		...rest
	}: TimePickerProps = $props();

	const i18n = useRenLocale(COPY);
</script>

<Input
	{...rest}
	class={`ren-time-picker ${className ?? ''}`}
	type="time"
	{defaultValue}
	bind:value={() => value, (next) => (value = next as string)}
	{clearable}
	aria-label={ariaLabel ??
		(rest.label || rest.id ? undefined : i18n.t.timePlaceholder)}
	onchange={(event) => onchange?.(event.currentTarget.value)}
/>

<style>
	/* The same clock as the rest of the icons, over the platform's own picker. */
	:global(
		.ren-time-picker .ren-field__input::-webkit-calendar-picker-indicator
	) {
		background: currentColor;
		mask: url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='red' stroke-width='1.5'><circle cx='8' cy='8' r='6.7'/><path d='M8 4v4l2.7 1.3'/></svg>")
			right var(--ren-field-pad-x) center / var(--ren-icon-size) no-repeat;
	}
</style>
