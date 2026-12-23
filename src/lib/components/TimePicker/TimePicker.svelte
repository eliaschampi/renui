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
		opacity: 1;
		background: var(--ren-color-text-muted);
		mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='red' stroke-width='1.5'%3E%3Ccircle cx='8' cy='8' r='6.7'/%3E%3Cpath d='M8 4v4l2.7 1.3'/%3E%3C/svg%3E")
			center / var(--ren-icon-size) no-repeat;
	}
</style>
