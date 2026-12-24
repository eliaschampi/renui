<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = { progress: en.progress };
</script>

<script lang="ts">
	import { untrack } from 'svelte';
	import { useRenLocale } from '../../i18n';
	import type { ProgressProps } from './types';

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

<style>
	/* A groove of the tone that fills it. */
	.ren-progress {
		--_track: var(--ren-space-xs);
		display: flex;
		align-items: center;
		gap: var(--ren-space-sm);
		width: 100%;
	}

	.ren-progress__track {
		position: relative;
		flex: 1;
		height: var(--_track);
		overflow: hidden;
		background: var(--ren-tone-groove);
		border-radius: var(--ren-radius-full);
	}

	/* Never resized: it is as wide as the track and slides in, so its cap stays
	   round and the value moves on the compositor. */
	.ren-progress__bar {
		position: relative;
		height: 100%;
		overflow: hidden;
		background: var(--ren-control-solid);
		border-radius: inherit;
		transform: translateX(calc((var(--ren-progress-value, 0) - 1) * 100%));
		transition: transform var(--ren-duration-slow) var(--ren-easing-default);
	}

	.ren-progress__bar--indeterminate {
		inline-size: 35%;
		animation: ren-progress-indeterminate var(--ren-duration-shimmer)
			var(--ren-easing-in-out) infinite;
	}

	/* Work in progress: bands of light run along the fill. They are painted once,
	   a band past its start, and slide by exactly one. */
	.ren-progress--animated .ren-progress__bar::after {
		--ren-progress-band: max(calc(var(--_track) * 2), var(--ren-space-md));
		content: '';
		position: absolute;
		inset: 0 0 0 calc(var(--ren-progress-band) * -1);
		/* Across a slope of 45deg, one band and one gap measure sin(45deg) of what
		   they take along the bar. */
		background: repeating-linear-gradient(
			-45deg,
			color-mix(in srgb, var(--ren-color-white) 30%, transparent) 0
				calc(var(--ren-progress-band) * sin(45deg) / 2),
			transparent 0 calc(var(--ren-progress-band) * sin(45deg))
		);
		animation: ren-progress-bands var(--ren-duration-spin) linear infinite;
	}

	.ren-progress__label {
		min-width: calc(var(--ren-space-md) * 3);
		color: var(--ren-color-text);
		font-size: var(--ren-font-size-sm);
		line-height: var(--ren-line-height-snug);
		font-weight: var(--ren-font-weight-semibold);
		font-variant-numeric: tabular-nums;
		text-align: end;
	}

	.ren-progress--xs {
		--_track: var(--ren-space-2xs);
	}

	.ren-progress--sm {
		--_track: calc(var(--ren-space-2xs) * 1.5);
	}

	.ren-progress--lg {
		--_track: var(--ren-space-sm);
	}

	.ren-progress--xl {
		--_track: var(--ren-space-md);
	}

	@keyframes ren-progress-indeterminate {
		from {
			transform: translateX(-100%);
		}
		to {
			transform: translateX(286%);
		}
	}

	@keyframes ren-progress-bands {
		to {
			transform: translateX(var(--ren-progress-band));
		}
	}

	/* The system paints over every ground, and a bar is nothing but that. */
	@media (forced-colors: active) {
		.ren-progress__track {
			border: var(--ren-border-width-thin) solid;
		}

		.ren-progress__bar {
			background: Highlight;
			forced-color-adjust: none;
		}
	}

	/* base.css stops every animation; the indeterminate bar additionally
	   needs a resting shape, since a frozen sliver reads as a stuck progress. */
	@media (prefers-reduced-motion: reduce) {
		.ren-progress__bar--indeterminate {
			inline-size: 100%;
			transform: none;
			opacity: 0.45;
		}
	}
</style>
