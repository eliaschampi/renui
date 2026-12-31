<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = {
		chartDonut: en.chartDonut,
		chartEmpty: en.chartEmpty
	};
</script>

<script lang="ts">
	import { chartColor } from '../../utils/chartCoordinates';
	import {
		formatChartPercent,
		formatChartValue
	} from '../../utils/chartFormat';
	import { useChartInteraction } from '../../utils/chartLayout.svelte';
	import '../../styles/charts.css';
	import ChartTooltip from '../DashboardChart/ChartTooltip.svelte';
	import { useRenLocale } from '../../i18n';
	import type { DashboardDonutChartProps } from './types';
	import './DashboardDonutChart.css';

	const {
		data,
		height = 220,
		centerLabel = '',
		centerValue = '',
		valueFormat = 'number',
		emptyMessage,
		'aria-label': ariaLabel,
		class: className
	}: DashboardDonutChartProps = $props();

	const i18n = useRenLocale(COPY);

	const VIEWBOX_SIZE = 100;
	const CENTER = VIEWBOX_SIZE / 2;
	const OUTER_RADIUS = 48;
	const INNER_RADIUS = OUTER_RADIUS * 0.74;
	const RING_RADIUS = (OUTER_RADIUS + INNER_RADIUS) / 2;
	const RING_WIDTH = OUTER_RADIUS - INNER_RADIUS;
	const CENTER_SIZE = (INNER_RADIUS * Math.SQRT2 * 100) / VIEWBOX_SIZE;
	const MAX_HALF_GAP = 1 / 360;
	const MIN_DISPLAY_SHARE = 0.0001;

	const instanceId = $props.id();

	const hover = useChartInteraction(() => arcs.length);
	const centerId = $derived(
		centerLabel || centerValue ? `${instanceId}-center` : undefined
	);
	const tooltipId = `${instanceId}-tooltip`;

	const entries = $derived(
		data.map((slice) => ({
			...slice,
			value: Number.isFinite(slice.value) ? Math.max(0, slice.value) : 0
		}))
	);
	const positiveCount = $derived(
		entries.filter((slice) => slice.value > 0).length
	);
	const largestValue = $derived(
		entries.reduce((max, slice) => Math.max(max, slice.value), 0)
	);
	// Scaling before summation keeps finite slices proportional if their total overflows.
	const total = $derived(
		entries.reduce((sum, slice) => sum + slice.value / (largestValue || 1), 0)
	);
	const hasValues = $derived(largestValue > 0);

	const legend = $derived(
		entries.map((slice, sourceIndex) => {
			const ratio = total > 0 ? slice.value / largestValue / total : 0;
			return {
				...slice,
				sourceIndex,
				fill: chartColor(slice.color),
				formattedValue: formatChartValue(
					slice.value,
					valueFormat,
					'tooltip',
					i18n
				),
				ratio,
				share: formatShare(slice.value, ratio)
			};
		})
	);

	const arcs = $derived.by(() => {
		const positive = legend.filter((slice) => slice.ratio > 0);
		if (positive.length === 1)
			return [{ ...positive[0], length: 1, offset: 0 }];

		let start = 0;
		return positive.map((slice, index) => {
			const previous = positive[index - 1] ?? positive[positive.length - 1];
			const next = positive[(index + 1) % positive.length];
			const startGap = halfGap(slice.ratio, previous.ratio);
			const endGap = halfGap(slice.ratio, next.ratio);
			const offset = -(start + startGap);
			start += slice.ratio;

			return {
				...slice,
				length: slice.ratio - startGap - endGap,
				offset
			};
		});
	});

	const hovered = $derived(
		hover.index !== null ? (arcs[hover.index] ?? null) : null
	);
	const descriptions = $derived(
		[centerId, hovered ? tooltipId : undefined].filter(Boolean).join(' ') ||
			undefined
	);

	/** Halfway along a slice, which starts at the top and goes clockwise. */
	function middle({ offset, length }: { offset: number; length: number }) {
		const angle = (length / 2 - offset - 0.25) * 2 * Math.PI;
		const radius = RING_RADIUS / VIEWBOX_SIZE;
		return {
			x: 0.5 + radius * Math.cos(angle),
			y: 0.5 + radius * Math.sin(angle)
		};
	}

	function formatShare(value: number, ratio: number): string {
		if (value > 0 && ratio < MIN_DISPLAY_SHARE) {
			return `<${formatChartPercent(MIN_DISPLAY_SHARE, i18n)}`;
		}
		if (ratio > 1 - MIN_DISPLAY_SHARE && positiveCount > 1) {
			return `>${formatChartPercent(1 - MIN_DISPLAY_SHARE, i18n)}`;
		}
		return formatChartPercent(ratio, i18n);
	}

	function halfGap(left: number, right: number): number {
		// Cap both halves by the smaller neighbor so separators leave tiny slices visible.
		return Math.min(MAX_HALF_GAP, Math.min(left, right) / 4);
	}
</script>

<div class={['ren-donut-chart', className]}>
	<div class="ren-donut-chart__plot" style:--ren-donut-height="{height}px">
		{#if !hasValues}
			<div class="ren-chart-empty">
				<p class="ren-chart-empty__text">
					{emptyMessage ?? i18n.t.chartEmpty}
				</p>
			</div>
		{:else}
			<div class="ren-donut-chart__ring">
				<svg
					viewBox="0 0 {VIEWBOX_SIZE} {VIEWBOX_SIZE}"
					class="ren-chart-svg"
					role="img"
					aria-label={ariaLabel ?? i18n.t.chartDonut}
					aria-describedby={descriptions}
					{...hover.props}
				>
					<g transform="rotate(-90 {CENTER} {CENTER})">
						{#each arcs as arc, index (arc.sourceIndex)}
							<circle
								cx={CENTER}
								cy={CENTER}
								r={RING_RADIUS}
								pathLength="1"
								fill="none"
								stroke={arc.fill}
								stroke-width={RING_WIDTH}
								stroke-dasharray="{arc.length} {1 - arc.length}"
								stroke-dashoffset={arc.offset}
								class={[
									'ren-donut-chart__slice',
									hovered &&
										hover.index !== index &&
										'ren-donut-chart__slice--muted'
								]}
								aria-hidden="true"
								onpointerenter={() => hover.set(index)}
								onpointerleave={hover.clear}
							/>
						{/each}
					</g>
				</svg>
				{#if centerId}
					<div
						id={centerId}
						class="ren-donut-chart__center"
						aria-hidden="true"
						style:--ren-donut-center-size="{CENTER_SIZE}%"
					>
						{#if centerLabel}
							<span class="ren-donut-chart__center-label" title={centerLabel}
								>{centerLabel}</span
							>
						{/if}
						{#if centerValue}
							<span class="ren-donut-chart__center-value" title={centerValue}
								>{centerValue}</span
							>
						{/if}
					</div>
				{/if}
				{#if hovered}
					<ChartTooltip
						id={tooltipId}
						at={middle(hovered)}
						title={hovered.label}
						rows={[
							{
								color: hovered.fill,
								value: `${hovered.formattedValue} · ${hovered.share}`
							}
						]}
					/>
				{/if}
			</div>
		{/if}
	</div>

	{#if hasValues}
		<ul class="ren-donut-chart__legend" role="list">
			{#each legend as item (item.sourceIndex)}
				<li
					class={[
						'ren-donut-chart__legend-item',
						hovered?.sourceIndex === item.sourceIndex &&
							'ren-donut-chart__legend-item--active'
					]}
				>
					<span
						class="ren-chart-swatch"
						style:background={item.fill}
						aria-hidden="true"
					></span>
					<span>{item.label}</span>
					<span class="ren-donut-chart__legend-value"
						>{item.formattedValue}</span
					>
					<span class="ren-donut-chart__legend-share">{item.share}</span>
				</li>
			{/each}
		</ul>
	{/if}
</div>
