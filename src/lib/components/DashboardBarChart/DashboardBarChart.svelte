<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = {
		chartBar: en.chartBar,
		chartEmpty: en.chartEmpty
	};

	/** Wider bands leave air between the bars instead of making blocks. */
	const MAX_BAR_WIDTH = 24;
	const BAR_RADIUS = 6;
</script>

<script lang="ts">
	import {
		chartColor,
		chartScale,
		computeSparseXLabels,
		pathPoint
	} from '../../utils/chartCoordinates';
	import { formatChartValue } from '../../utils/chartFormat';
	import { useChartPlot } from '../../utils/chartLayout.svelte';
	import { useRenLocale } from '../../i18n';
	import ChartPlot from '../DashboardChart/ChartPlot.svelte';
	import type { DashboardBarChartProps } from './types';

	const {
		data,
		color = 'primary',
		height = 260,
		valueFormat = 'number',
		xLabelMaxLength,
		emptyMessage,
		'aria-label': ariaLabel,
		class: className
	}: DashboardBarChartProps = $props();

	const i18n = useRenLocale(COPY);

	const fillColor = $derived(chartColor(color));
	const scale = $derived(chartScale([{ data }], valueFormat));
	const plot = useChartPlot({
		height: () => height,
		scale: () => scale,
		count: () => data.length,
		axisLabel: (value) => formatChartValue(value, valueFormat, 'axis', i18n)
	});
	const zeroY = $derived(plot.y(0));
	const bandW = $derived(plot.width / Math.max(data.length, 1));
	const barW = $derived(
		Math.min(bandW, Math.max(4, Math.min(bandW * 0.58, MAX_BAR_WIDTH)))
	);
	const barCenter = (index: number) => plot.gutter.left + (index + 0.5) * bandW;

	/** One shape for all the bars: however many, the page holds and paints one. */
	const bars = $derived(data.map((_, index) => bar(index)).join(''));

	/** Round where the value is, square where every bar starts. */
	function bar(index: number): string {
		const { value } = data[index];
		const tall = Number.isFinite(value) ? plot.y(value) - zeroY : 0;
		const radius = Math.min(BAR_RADIUS, barW / 2, Math.abs(tall));
		const turn = Math.sign(tall) * radius;
		const start = barCenter(index) - barW / 2;
		return tall
			? `M${pathPoint(start, zeroY)}v${tall - turn}q${pathPoint(0, turn)},${pathPoint(radius, turn)}h${barW - 2 * radius}q${pathPoint(radius, 0)},${pathPoint(radius, -turn)}V${zeroY}Z`
			: '';
	}

	const xLabels = $derived(computeSparseXLabels(data, barCenter));
	const read = $derived.by(() => {
		const { index } = plot.hover;
		if (index === null || !scale.hasValues) return undefined;
		const point = data[index];
		return Number.isFinite(point?.value) ? { index, point } : undefined;
	});
</script>

<div
	bind:this={plot.layout.root}
	class={['ren-chart-box', className]}
	style:min-height="{height}px"
>
	<ChartPlot
		{plot}
		label={ariaLabel ?? i18n.t.chartBar}
		empty={emptyMessage ?? i18n.t.chartEmpty}
		{xLabels}
		{xLabelMaxLength}
		pointAt={(ratio) => Math.floor(ratio * data.length)}
		readout={read && {
			x: barCenter(read.index),
			y: plot.y(read.point.value),
			title: read.point.label,
			rows: [
				{
					color: fillColor,
					value: formatChartValue(
						read.point.value,
						valueFormat,
						'tooltip',
						i18n
					)
				}
			]
		}}
	>
		<path
			d={bars}
			fill={fillColor}
			class={['ren-bar-chart__bars', read && 'ren-bar-chart__bars--muted']}
		/>

		{#snippet marks()}
			{#if read}<path d={bar(read.index)} fill={fillColor} />{/if}
		{/snippet}
	</ChartPlot>
</div>

<style>
	.ren-bar-chart__bars {
		transition: opacity var(--ren-duration-fast) var(--ren-easing-default);
	}

	/* The one being read is drawn over the rest, whole. */
	.ren-bar-chart__bars--muted {
		opacity: var(--ren-opacity-muted);
	}
</style>
