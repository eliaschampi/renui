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
		...rest
	}: TimePickerProps = $props();

	const i18n = useRenLocale(COPY);
</script>

<Input
	{...rest}
	type="time"
	{defaultValue}
	bind:value={() => value, (next) => (value = next as string)}
	{clearable}
	aria-label={ariaLabel ??
		(rest.label || rest.id ? undefined : i18n.t.timePlaceholder)}
	onchange={(event) => onchange?.(event.currentTarget.value)}
/>
