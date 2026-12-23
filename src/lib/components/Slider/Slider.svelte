<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = { slider: en.slider };
</script>

<script lang="ts">
	import { useRenLocale } from '../../i18n';
	import type { SliderProps } from './types';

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

<style>
	/* The track of a meter, and the mark of a radio to move along it. */
	.ren-slider {
		--ren-slider-track: var(--ren-space-xs);
		--ren-slider-thumb: calc(var(--ren-icon-sm) + var(--ren-space-2xs));
		--ren-slider-fill: var(--ren-control-solid);
		/* Where the center of the mark is: it never leaves the track. */
		--ren-slider-x: calc(
			var(--ren-slider-thumb) / 2 + (100% - var(--ren-slider-thumb)) *
				var(--ren-slider-at)
		);
		display: grid;
		gap: var(--ren-space-2xs);
		inline-size: 100%;
	}

	.ren-slider--sm {
		--ren-slider-track: calc(var(--ren-space-2xs) + var(--ren-space-3xs));
		--ren-slider-thumb: var(--ren-icon-sm);
	}

	.ren-slider--lg {
		--ren-slider-track: calc(var(--ren-space-xs) + var(--ren-space-3xs));
		--ren-slider-thumb: var(--ren-icon-lg);
	}

	.ren-slider__header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--ren-space-sm);
		font-size: var(--ren-font-size-sm);
		font-weight: var(--ren-font-weight-medium);
		line-height: var(--ren-line-height-tight);
	}

	.ren-slider__value {
		justify-self: center;
		padding: var(--ren-space-3xs) var(--ren-space-xs);
		background: var(--ren-tone-soft);
		border-radius: var(--ren-radius-full);
		color: var(--ren-tone-ink);
		font-size: var(--ren-font-size-xs);
		font-weight: var(--ren-font-weight-semibold);
		font-variant-numeric: tabular-nums;
		line-height: var(--ren-line-height-tight);
	}

	.ren-slider__control {
		position: relative;
		display: grid;
	}

	.ren-slider__input {
		--ren-slider-halo: 0;
		appearance: none;
		inline-size: 100%;
		block-size: var(--ren-control-height-sm);
		margin: 0;
		background: none;
		outline: none;
		cursor: pointer;
	}

	.ren-slider__input:is(:hover, :focus-visible) {
		--ren-slider-halo: var(--ren-space-2xs);
	}

	.ren-slider__input:active {
		--ren-slider-halo: var(--ren-space-xs);
	}

	/* The same rules twice: one unknown pseudo-element voids a selector list. */
	.ren-slider__input::-webkit-slider-runnable-track {
		block-size: var(--ren-slider-track);
		background:
			linear-gradient(var(--ren-slider-fill) 0 0) 0 / var(--ren-slider-x) 100%
				no-repeat,
			var(--ren-tone-strong);
		border-radius: var(--ren-radius-full);
	}

	.ren-slider__input::-moz-range-track {
		block-size: var(--ren-slider-track);
		background:
			linear-gradient(var(--ren-slider-fill) 0 0) 0 / var(--ren-slider-x) 100%
				no-repeat,
			var(--ren-tone-strong);
		border-radius: var(--ren-radius-full);
	}

	.ren-slider__input::-webkit-slider-thumb {
		appearance: none;
		box-sizing: border-box;
		inline-size: var(--ren-slider-thumb);
		block-size: var(--ren-slider-thumb);
		margin-block-start: calc(
			(var(--ren-slider-track) - var(--ren-slider-thumb)) / 2
		);
		background: var(--ren-control-foreground);
		border: calc(var(--ren-slider-thumb) * 0.3) solid var(--ren-slider-fill);
		border-radius: var(--ren-radius-full);
		box-shadow: 0 0 0 var(--ren-slider-halo) var(--ren-tone-halo);
		transition: box-shadow var(--ren-duration-fast) var(--ren-easing-default);
	}

	.ren-slider__input::-moz-range-thumb {
		box-sizing: border-box;
		inline-size: var(--ren-slider-thumb);
		block-size: var(--ren-slider-thumb);
		background: var(--ren-control-foreground);
		border: calc(var(--ren-slider-thumb) * 0.3) solid var(--ren-slider-fill);
		border-radius: var(--ren-radius-full);
		box-shadow: 0 0 0 var(--ren-slider-halo) var(--ren-tone-halo);
		transition: box-shadow var(--ren-duration-fast) var(--ren-easing-default);
	}

	/* The value, over the mark while it is held. */
	.ren-slider__tooltip {
		position: absolute;
		inset: auto auto 100% var(--ren-slider-x);
		translate: -50% var(--ren-space-2xs);
		padding: var(--ren-space-3xs) var(--ren-space-xs);
		background: var(--ren-color-text);
		border-radius: var(--ren-radius-xs);
		color: var(--ren-color-canvas);
		font-size: var(--ren-font-size-xs);
		font-weight: var(--ren-font-weight-medium);
		font-variant-numeric: tabular-nums;
		line-height: var(--ren-line-height-tight);
		white-space: nowrap;
		opacity: 0;
		pointer-events: none;
		transition:
			opacity var(--ren-duration-fast) var(--ren-easing-default),
			translate var(--ren-duration-fast) var(--ren-easing-default);
	}

	.ren-slider__input:is(:hover, :focus-visible, :active)
		~ .ren-slider__tooltip {
		opacity: 1;
		translate: -50% 0;
	}

	.ren-slider__range-labels {
		display: flex;
		justify-content: space-between;
		color: var(--ren-color-text-muted);
		font-size: var(--ren-font-size-xs);
		font-variant-numeric: tabular-nums;
		line-height: var(--ren-line-height-tight);
	}

	/* The track stays; its fill and its words fade. */
	.ren-slider--disabled {
		--ren-slider-fill: color-mix(
			in srgb,
			var(--ren-control-solid) calc(var(--ren-opacity-disabled) * 100%),
			var(--ren-color-surface)
		);
		pointer-events: none;

		:is(.ren-slider__header, .ren-slider__range-labels),
		> .ren-slider__value {
			opacity: var(--ren-opacity-disabled);
		}
	}

	@media (forced-colors: active) {
		.ren-slider__input {
			appearance: auto;
		}
	}
</style>
