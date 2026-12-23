<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = {
		chart: en.chart,
		chartEmpty: en.chartEmpty,
		chartSeries: en.chartSeries
	};
</script>

<script lang="ts">
	import { SvelteSet } from 'svelte/reactivity';
	import {
		CHART_COLOR_VARS,
		chartScale,
		computeSparseXLabels
	} from '../../utils/chartCoordinates';
	import { formatChartValue } from '../../utils/chartFormat';
	import { useChartPlot } from '../../utils/chartLayout.svelte';
	import ChartPlot from './ChartPlot.svelte';
	import { useRenLocale } from '../../i18n';
	import type { DashboardChartProps } from './types';

	const {
		series,
		data = [],
		color = 'primary',
		height = 220,
		valueFormat = 'number',
		xLabelMaxLength,
		emptyMessage,
		'aria-label': ariaLabel,
		class: className
	}: DashboardChartProps = $props();

	const i18n = useRenLocale(COPY);

	const uid = $props.id();
	const hiddenSeries = new SvelteSet<string>();

	const normalizedSeries = $derived(
		series?.length
			? series
			: [
					{
						key: 'default',
						label: ariaLabel ?? i18n.t.chart,
						color,
						data
					}
				]
	);
	const xAxisData = $derived(normalizedSeries[0]?.data ?? []);
	const visibleSeries = $derived(
		normalizedSeries.length === 1
			? normalizedSeries
			: normalizedSeries.filter((s) => !hiddenSeries.has(s.key))
	);
	const scale = $derived(
		chartScale(visibleSeries, valueFormat, xAxisData.length)
	);
	const plot = useChartPlot({
		height: () => height,
		scale: () => scale,
		count: () => xAxisData.length,
		axisLabel: (value) => formatChartValue(value, valueFormat, 'axis', i18n)
	});
	const zeroY = $derived(plot.y(0));
	const activeIndex = $derived(
		plot.hover.index !== null &&
			plot.hover.index < xAxisData.length &&
			scale.hasValues
			? plot.hover.index
			: null
	);

	const seriesPaths = $derived(
		visibleSeries.map((s, seriesIndex) => {
			let linePath = '';
			let areaPath = '';
			let segment: { x: number; y: number }[] = [];
			const lonePoints: { x: number; y: number }[] = [];
			function flushSegment() {
				if (segment.length === 0) return;
				const path = monotonePath(segment);
				linePath += path;
				areaPath += `${path}L${svgPoint(segment[segment.length - 1].x, zeroY)}L${svgPoint(segment[0].x, zeroY)}Z`;
				if (segment.length === 1) lonePoints.push(segment[0]);
				segment = [];
			}
			for (let index = 0; index < xAxisData.length; index++) {
				const point = s.data[index];
				if (point && Number.isFinite(point.value)) {
					segment.push({ x: scaleX(index), y: plot.y(point.value) });
				} else {
					flushSegment();
				}
			}
			flushSegment();
			return {
				key: s.key,
				strokeColor: CHART_COLOR_VARS[s.color],
				gradientId: `line-${uid}-${seriesIndex}`,
				linePath,
				areaPath,
				lonePoints
			};
		})
	);

	const xLabels = $derived(computeSparseXLabels(xAxisData, scaleX));

	const hoveredEntries = $derived.by(() => {
		if (activeIndex === null) return [];
		const index = activeIndex;
		return visibleSeries
			.map((s) => ({
				key: s.key,
				label: s.label,
				color: s.color,
				point: s.data[index]
			}))
			.filter(
				(entry) =>
					entry.point !== undefined && Number.isFinite(entry.point.value)
			);
	});

	function scaleX(i: number): number {
		return (
			plot.gutter.left +
			plot.width * (xAxisData.length > 1 ? i / (xAxisData.length - 1) : 0.5)
		);
	}

	function monotonePath(pts: { x: number; y: number }[]): string {
		if (pts.length === 0) return '';
		const start = `M${svgPoint(pts[0].x, pts[0].y)}`;
		if (pts.length === 1) return start;
		if (pts.length === 2) return `${start}L${svgPoint(pts[1].x, pts[1].y)}`;

		const firstDx = pts[1].x - pts[0].x;
		let slope = firstDx === 0 ? 0 : (pts[1].y - pts[0].y) / firstDx;
		let tangent = slope;
		let d = start;
		for (let i = 0; i < pts.length - 1; i++) {
			const last = i === pts.length - 2;
			const nextDx = last ? 0 : pts[i + 2].x - pts[i + 1].x;
			const nextSlope =
				nextDx === 0 ? 0 : (pts[i + 2].y - pts[i + 1].y) / nextDx;
			// Harmonic slopes keep each cubic inside its adjacent data values.
			const nextTangent = last
				? slope
				: slope * nextSlope <= 0
					? 0
					: 2 / (1 / slope + 1 / nextSlope);
			const dx = (pts[i + 1].x - pts[i].x) / 3;
			const cp1x = pts[i].x + dx;
			const cp1y = pts[i].y + tangent * dx;
			const cp2x = pts[i + 1].x - dx;
			const cp2y = pts[i + 1].y - nextTangent * dx;
			d += `C${svgPoint(cp1x, cp1y)},${svgPoint(cp2x, cp2y)},${svgPoint(pts[i + 1].x, pts[i + 1].y)}`;
			slope = nextSlope;
			tangent = nextTangent;
		}
		return d;
	}

	function svgPoint(x: number, y: number): string {
		// Subpixel serialization only; curve calculations retain full precision.
		return `${Math.round(x * 1000) / 1000},${Math.round(y * 1000) / 1000}`;
	}

	function toggleSeries(key: string): void {
		if (hiddenSeries.has(key)) {
			hiddenSeries.delete(key);
		} else {
			if (visibleSeries.length <= 1) return;
			hiddenSeries.add(key);
		}
	}
</script>

{#snippet dot(cx: number, cy: number, fill: string)}
	<circle {cx} {cy} r="4" {fill} class="ren-line-chart__dot" />
{/snippet}

<div bind:this={plot.layout.root} class={['ren-line-chart', className]}>
	{#if normalizedSeries.length > 1}
		<div
			class="ren-line-chart__legend"
			role="group"
			aria-label={i18n.t.chartSeries}
		>
			{#each normalizedSeries as s (s.key)}
				<button
					type="button"
					class={[
						'ren-line-chart__legend-item',
						hiddenSeries.has(s.key) && 'ren-line-chart__legend-item--hidden'
					]}
					aria-pressed={!hiddenSeries.has(s.key)}
					aria-label={s.label}
					onclick={() => toggleSeries(s.key)}
				>
					<span
						class="ren-line-chart__legend-dot"
						style:background={CHART_COLOR_VARS[s.color]}
					></span>
					<span class="ren-line-chart__legend-label">{s.label}</span>
				</button>
			{/each}
		</div>
	{/if}

	<div class="ren-line-chart__plot" style:height="{height}px">
		<ChartPlot
			{plot}
			label={ariaLabel ?? i18n.t.chart}
			empty={emptyMessage ?? i18n.t.chartEmpty}
			{xLabels}
			{xLabelMaxLength}
			pointAt={(ratio) => Math.round(ratio * (xAxisData.length - 1))}
			readout={activeIndex !== null && hoveredEntries.length
				? {
						x: scaleX(activeIndex),
						title: hoveredEntries[0].point.label,
						rows: hoveredEntries.map(({ key, color, label, point }) => ({
							key,
							color: CHART_COLOR_VARS[color],
							label,
							value: formatChartValue(point.value, valueFormat, 'tooltip', i18n)
						}))
					}
				: undefined}
		>
			<defs>
				{#each seriesPaths as sp (sp.key)}
					<linearGradient id={sp.gradientId} x1="0" x2="0" y1="0" y2="1">
						<stop offset="0%" stop-color={sp.strokeColor} stop-opacity="0.15" />
						<stop offset="100%" stop-color={sp.strokeColor} stop-opacity="0" />
					</linearGradient>
				{/each}
			</defs>

			{#each seriesPaths as sp (sp.key)}
				{#if sp.areaPath}
					<path
						d={sp.areaPath}
						fill="url(#{sp.gradientId})"
						pointer-events="none"
					/>
				{/if}
				<path
					d={sp.linePath}
					fill="none"
					stroke={sp.strokeColor}
					stroke-linecap="round"
					stroke-linejoin="round"
					class="ren-line-chart__line"
				/>
				{#each sp.lonePoints as point, index (`${sp.key}-${index}`)}
					{@render dot(point.x, point.y, sp.strokeColor)}
				{/each}
			{/each}

			{#snippet marks()}
				{#each hoveredEntries as entry (entry.key)}
					{@render dot(
						scaleX(activeIndex ?? 0),
						plot.y(entry.point.value),
						CHART_COLOR_VARS[entry.color]
					)}
				{/each}
			{/snippet}
		</ChartPlot>
	</div>
</div>

<style>
	.ren-line-chart {
		width: 100%;
		min-width: 0;
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--ren-space-sm);
	}

	/* The first swatch lines up with the plot, not with its own padding. */
	.ren-line-chart__legend {
		display: flex;
		flex-wrap: wrap;
		gap: var(--ren-space-2xs);
		min-width: 0;
		margin-inline-start: calc(var(--ren-space-xs) * -1);
	}

	.ren-line-chart__legend-item {
		display: inline-flex;
		min-width: 0;
		align-items: center;
		gap: var(--ren-space-2xs);
		padding: var(--ren-space-2xs) var(--ren-space-xs);
		background: transparent;
		border: 0;
		border-radius: var(--ren-radius-control);
		cursor: pointer;
		transition: var(--ren-transition-control);
		user-select: none;
	}

	.ren-line-chart__legend-item:hover {
		background: var(--ren-color-hover);
	}

	.ren-line-chart__legend-item--hidden {
		opacity: var(--ren-opacity-muted);
	}

	.ren-line-chart__legend-dot {
		width: var(--ren-space-xs);
		min-width: var(--ren-space-xs);
		height: var(--ren-space-xs);
		border-radius: var(--ren-radius-full);
	}

	.ren-line-chart__legend-label {
		overflow-x: clip;
		color: var(--ren-color-text-muted);
		font-size: var(--ren-font-size-sm);
		line-height: var(--ren-line-height-tight);
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.ren-line-chart__plot {
		width: 100%;
		min-width: 0;
		position: relative;
	}

	.ren-line-chart__line {
		pointer-events: none;
		vector-effect: non-scaling-stroke;
		stroke-width: var(--ren-border-width-thick);
	}

	.ren-line-chart__dot {
		stroke: var(--ren-color-surface);
		stroke-width: var(--ren-border-width-thick);
		pointer-events: none;
	}
</style>
