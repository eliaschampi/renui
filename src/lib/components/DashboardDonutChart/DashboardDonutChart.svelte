<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = {
		chartDonut: en.chartDonut,
		chartEmpty: en.chartEmpty
	};
</script>

<script lang="ts">
	import {
		CHART_COLOR_VARS,
		CHART_PADDING
	} from '../../utils/chartCoordinates';
	import {
		formatChartPercent,
		formatChartValue
	} from '../../utils/chartFormat';
	import {
		chartTooltip,
		useChartInteraction,
		useChartWidth
	} from '../../utils/chartLayout.svelte';
	import '../../styles/charts.css';
	import { useRenLocale } from '../../i18n';
	import type { DashboardDonutChartProps } from './types';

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

	const INNER_RADIUS_RATIO = 0.62;
	const FULL_TURN = Math.PI * 2;
	const START_ANGLE = -Math.PI / 2;

	const layout = useChartWidth();
	const instanceId = $props.id();

	const hover = useChartInteraction();

	const chartW = $derived(layout.chartW);
	const chartH = $derived(height);
	const centerX = $derived(chartW / 2);
	const centerY = $derived(chartH / 2);
	const outerRadius = $derived(
		Math.max(24, Math.min(chartW, chartH) / 2 - CHART_PADDING.top)
	);
	const innerRadius = $derived(outerRadius * INNER_RADIUS_RATIO);

	const entries = $derived(
		data.map((slice) => ({
			...slice,
			value: Number.isFinite(slice.value) ? Math.max(0, slice.value) : 0
		}))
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
		entries.map((slice) => {
			const ratio = total > 0 ? slice.value / largestValue / total : 0;
			return {
				...slice,
				fill: CHART_COLOR_VARS[slice.color],
				formattedValue: formatChartValue(
					slice.value,
					valueFormat,
					'tooltip',
					i18n
				),
				ratio,
				share: hasValues ? formatChartPercent(ratio, i18n) : ''
			};
		})
	);

	const arcs = $derived.by(() => {
		if (!hasValues) return [];

		const positive = legend.filter((slice) => slice.value > 0);
		let angle = START_ANGLE;

		return positive.map((slice) => {
			const sweep = slice.ratio * FULL_TURN;
			const start = angle;
			angle += sweep;

			return {
				...slice,
				full: slice.ratio >= 0.999999,
				path: ringPath(start, angle)
			};
		});
	});

	const hovered = $derived(
		hover.index !== null ? (arcs[hover.index] ?? null) : null
	);

	function pointOnCircle(radius: number, angle: number): string {
		return `${centerX + radius * Math.cos(angle)},${centerY + radius * Math.sin(angle)}`;
	}

	function ringPath(start: number, end: number): string {
		const largeArc = end - start > Math.PI ? 1 : 0;

		return (
			`M${pointOnCircle(outerRadius, start)}` +
			`A${outerRadius},${outerRadius} 0 ${largeArc} 1 ${pointOnCircle(outerRadius, end)}` +
			`L${pointOnCircle(innerRadius, end)}` +
			`A${innerRadius},${innerRadius} 0 ${largeArc} 0 ${pointOnCircle(innerRadius, start)}Z`
		);
	}
</script>

<div bind:this={layout.root} class={['ren-donut-chart', className]}>
	<div class="ren-donut-chart__plot" style:height="{chartH}px">
		{#if !hasValues}
			<div class="ren-chart-empty">
				<p class="ren-chart-empty__text">
					{emptyMessage ?? i18n.t.chartEmpty}
				</p>
			</div>
		{:else}
			<!-- svelte-ignore a11y_no_noninteractive_tabindex (Keyboard exploration keeps the chart image semantics.) -->
			<svg
				viewBox="0 0 {chartW} {chartH}"
				preserveAspectRatio="xMidYMid meet"
				class="ren-chart-svg"
				role="img"
				aria-label={ariaLabel ?? i18n.t.chartDonut}
				aria-describedby={hovered ? `${instanceId}-tooltip` : undefined}
				tabindex="0"
				use:hover.keyboard={arcs.length}
				onpointerleave={hover.clear}
				onpointercancel={hover.clear}
			>
				{#each arcs as arc, index}
					{#if arc.full}
						<circle
							cx={centerX}
							cy={centerY}
							r={(outerRadius + innerRadius) / 2}
							fill="none"
							stroke={arc.fill}
							stroke-width={outerRadius - innerRadius}
							class="ren-donut-chart__slice"
							class:ren-donut-chart__slice--muted={hovered !== null &&
								hover.index !== index}
							aria-hidden="true"
							onpointerenter={(event) => hover.set(index, event)}
							onpointermove={(event) => hover.set(index, event)}
							onpointerleave={hover.clear}
						/>
					{:else}
						<path
							d={arc.path}
							fill={arc.fill}
							class="ren-donut-chart__slice"
							class:ren-donut-chart__slice--muted={hovered !== null &&
								hover.index !== index}
							aria-hidden="true"
							onpointerenter={(event) => hover.set(index, event)}
							onpointermove={(event) => hover.set(index, event)}
							onpointerleave={hover.clear}
						/>
					{/if}
				{/each}

				{#if centerLabel}
					<text
						x={centerX}
						y={centerY - (centerValue ? 6 : -4)}
						text-anchor="middle"
						class="ren-chart-label"
					>
						{centerLabel}
					</text>
				{/if}
				{#if centerValue}
					<text
						x={centerX}
						y={centerY + (centerLabel ? 16 : 6)}
						text-anchor="middle"
						class="ren-donut-chart__center-value"
					>
						{centerValue}
					</text>
				{/if}
			</svg>
		{/if}
	</div>

	{#if hasValues}
		<ul class="ren-donut-chart__legend">
			{#each legend as item}
				<li class="ren-donut-chart__legend-item">
					<span class="ren-donut-chart__legend-dot" style:background={item.fill}
					></span>
					<span class="ren-donut-chart__legend-label">{item.label}</span>
					<span class="ren-donut-chart__legend-value">
						{item.formattedValue} · {item.share}
					</span>
				</li>
			{/each}
		</ul>
	{/if}
</div>

{#if hovered}
	<div
		class="ren-chart-tooltip"
		role="tooltip"
		id={`${instanceId}-tooltip`}
		use:chartTooltip={hover.anchor}
	>
		<span class="ren-chart-tooltip__title">{hovered.label}</span>
		<div class="ren-chart-tooltip__row">
			<span class="ren-chart-tooltip__dot" style:background={hovered.fill}
			></span>
			<span class="ren-chart-tooltip__value">
				{hovered.formattedValue} · {hovered.share}
			</span>
		</div>
	</div>
{/if}

<style>
	.ren-donut-chart {
		width: 100%;
		min-width: 0;
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--ren-space-sm);
	}

	.ren-donut-chart__plot {
		width: 100%;
		min-width: 0;
		position: relative;
	}

	.ren-donut-chart__slice {
		cursor: pointer;
		transition: opacity var(--ren-duration-fast) var(--ren-easing-default);
	}

	path.ren-donut-chart__slice {
		stroke: var(--ren-color-surface);
		stroke-width: var(--ren-border-width-thick);
	}

	.ren-donut-chart__slice--muted {
		opacity: var(--ren-opacity-muted);
	}

	.ren-donut-chart__center-value {
		font-size: var(--ren-font-size-lg);
		font-weight: var(--ren-font-weight-semibold);
		fill: var(--ren-color-text);
	}

	.ren-donut-chart__legend {
		display: flex;
		flex-direction: column;
		gap: var(--ren-space-2xs);
		margin: 0;
		padding: 0;
		list-style: none;
		min-width: 0;
	}

	.ren-donut-chart__legend-item {
		display: flex;
		align-items: center;
		gap: var(--ren-space-xs);
		min-width: 0;
	}

	.ren-donut-chart__legend-dot {
		width: var(--ren-space-xs);
		min-width: var(--ren-space-xs);
		height: var(--ren-space-xs);
		border-radius: var(--ren-radius-full);
	}

	.ren-donut-chart__legend-label {
		font-size: var(--ren-font-size-xs);
		color: var(--ren-color-text-muted);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		min-width: 0;
		flex: 1 1 auto;
	}

	.ren-donut-chart__legend-value {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		font-size: var(--ren-font-size-xs);
		font-weight: var(--ren-font-weight-medium);
		color: var(--ren-color-text);
		white-space: nowrap;
	}
</style>
