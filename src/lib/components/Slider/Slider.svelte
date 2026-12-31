<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = { slider: en.slider };
</script>

<script lang="ts">
	import { useRenLocale } from '../../i18n';
	import type { SliderProps } from './types';
	import './Slider.css';

	let {
		name,
		id,
		value = $bindable(0),
		min = 0,
		max = 100,
		step = 1,
		label = '',
		color = 'primary',
		size = 'md',
		disabled = false,
		showValue = false,
		showTooltip = true,
		'aria-label': ariaLabel,
		class: className,
		onchange
	}: SliderProps = $props();

	const i18n = useRenLocale(COPY);
	const uid = $props.id();
	const sliderId = $derived(id ?? `ren-slider-${uid}`);

	const position = $derived.by(() => {
		const range = max - min;
		if (!Number.isFinite(value) || !Number.isFinite(range) || range <= 0)
			return 0;
		return Math.min(1, Math.max(0, (value - min) / range));
	});
</script>

<div
	class={[
		'ren-slider',
		`ren-slider--${size}`,
		`ren-tone ren-tone--${color}`,
		disabled && 'ren-slider--disabled',
		className
	]}
	style:--ren-slider-at={position}
>
	{#if label}
		<div class="ren-slider__header">
			<label for={sliderId}>{label}</label>
			{#if showValue}
				<span class="ren-slider__value">{value}</span>
			{/if}
		</div>
	{/if}

	<div class="ren-slider__control">
		<input
			id={sliderId}
			{name}
			class="ren-slider__input"
			type="range"
			bind:value
			{min}
			{max}
			{step}
			{disabled}
			onchange={() => onchange?.(value)}
			aria-label={ariaLabel ?? (label ? undefined : i18n.t.slider)}
		/>

		{#if showTooltip}
			<span class="ren-slider__tooltip" aria-hidden="true">{value}</span>
		{/if}

		<div class="ren-slider__range-labels" aria-hidden="true">
			<span>{min}</span>
			<span>{max}</span>
		</div>
	</div>

	{#if showValue && !label}
		<div class="ren-slider__value">{value}</div>
	{/if}
</div>
