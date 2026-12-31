<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = { progress: en.progress };
</script>

<script lang="ts">
	import { untrack } from 'svelte';
	import { useRenLocale } from '../../i18n';
	import type { ProgressProps } from './types';
	import './Progress.css';

	const {
		value = 0,
		color = 'primary',
		size = 'md',
		indeterminate = false,
		animated = false,
		showLabel = false,
		label,
		labelSnippet,
		'aria-label': ariaLabel,
		class: className,
		oncomplete
	}: ProgressProps = $props();

	const i18n = useRenLocale(COPY);
	const clampedValue = $derived(
		Number.isFinite(value) ? Math.min(Math.max(value, 0), 100) : 0
	);

	// Notify once per climb to 100%; dropping below re-arms it.
	let notified = false;
	$effect(() => {
		const complete = !indeterminate && clampedValue >= 100;
		if (complete && !notified) untrack(() => oncomplete?.());
		notified = complete;
	});
</script>

<div
	class={[
		'ren-progress',
		`ren-tone ren-tone--${color}`,
		size !== 'md' && `ren-progress--${size}`,
		animated && 'ren-progress--animated',
		className
	]}
>
	<div
		class="ren-progress__track"
		role="progressbar"
		aria-label={ariaLabel || label || i18n.t.progress}
		aria-valuenow={indeterminate ? undefined : clampedValue}
		aria-valuemin={0}
		aria-valuemax={100}
	>
		<div
			class={[
				'ren-progress__bar',
				indeterminate && 'ren-progress__bar--indeterminate'
			]}
			style:--ren-progress-value={indeterminate
				? undefined
				: clampedValue / 100}
		></div>
	</div>

	{#if showLabel}
		<div class="ren-progress__label">
			{#if labelSnippet}
				{@render labelSnippet({ value: clampedValue, max: 100 })}
			{:else if label}
				{label}
			{:else}
				{Math.round(clampedValue)}%
			{/if}
		</div>
	{/if}
</div>
