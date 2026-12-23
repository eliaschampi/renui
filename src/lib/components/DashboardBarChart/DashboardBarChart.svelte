<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = {
		chartBar: en.chartBar,
		chartEmpty: en.chartEmpty
	};

	/** Wider bands leave air between the bars instead of making blocks. */
	const MAX_BAR_WIDTH = 24;
</script>

<script lang="ts">
	import {
		CHART_COLOR_VARS,
		chartScale,
		computeSparseXLabels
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

	const fillColor = $derived(CHART_COLOR_VARS[color]);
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
	class={['ren-bar-chart', className]}
	style:height="{height}px"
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
		{#each data as point, index}
			{@const y = Number.isFinite(point.value) ? plot.y(point.value) : zeroY}
			<rect
				x={barCenter(index) - barW / 2}
				y={Math.min(y, zeroY)}
				width={barW}
				height={Math.abs(y - zeroY)}
				fill={fillColor}
				class={[
					'ren-bar-chart__bar',
					y > zeroY && 'ren-bar-chart__bar--below',
					read && read.index !== index && 'ren-bar-chart__bar--muted'
				]}
			/>
		{/each}
	</ChartPlot>
</div>

<style>
	.ren-bar-chart {
		position: relative;
		width: 100%;
		min-width: 0;
	}

	/* Round where the value is, square where every bar starts. */
	.ren-bar-chart__bar {
		clip-path: inset(0 round var(--ren-radius-xs) var(--ren-radius-xs) 0 0);
		pointer-events: none;
		transition: opacity var(--ren-duration-fast) var(--ren-easing-default);
	}

	.ren-bar-chart__bar--below {
		clip-path: inset(0 round 0 0 var(--ren-radius-xs) var(--ren-radius-xs));
	}

	.ren-bar-chart__bar--muted {
		opacity: var(--ren-opacity-muted);
	}
</style>
