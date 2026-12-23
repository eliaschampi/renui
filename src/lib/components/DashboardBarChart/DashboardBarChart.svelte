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
		CHART_LABEL_GAP,
		CHART_PADDING,
		chartScale,
		computeSparseXLabels,
		truncateAxisLabel
	} from '../../utils/chartCoordinates';
	import { chartAxis } from '../../utils/chartAxis';
	import { formatChartValue } from '../../utils/chartFormat';
	import {
		useChartGutter,
		useChartInteraction,
		useChartWidth
	} from '../../utils/chartLayout.svelte';
	import '../../styles/charts.css';
	import ChartTooltip from '../DashboardChart/ChartTooltip.svelte';
	import { useRenLocale } from '../../i18n';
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

	const instanceId = $props.id();
	const layout = useChartWidth();
	const gutter = useChartGutter(() => layout.chartW);

	const hover = useChartInteraction();

	const fillColor = $derived(CHART_COLOR_VARS[color]);
	const scale = $derived(chartScale([{ data }], valueFormat));
	const zeroY = $derived(scaleY(0));
	const chartW = $derived(layout.chartW);
	const chartH = $derived(height);
	const plotW = $derived(
		Math.max(1, chartW - gutter.left - CHART_PADDING.right)
	);
	const plotH = $derived(
		Math.max(1, chartH - CHART_PADDING.top - CHART_PADDING.bottom)
	);
	const bandW = $derived(plotW / Math.max(data.length, 1));
	const barW = $derived(
		Math.min(bandW, Math.max(4, Math.min(bandW * 0.58, MAX_BAR_WIDTH)))
	);
	const yTicks = $derived(
		scale.ticks.map((tick) => ({
			y: CHART_PADDING.top + tick.ratio * plotH,
			label: formatChartValue(tick.value, valueFormat, 'axis', i18n)
		}))
	);
	const xLabels = $derived(
		computeSparseXLabels(data, (index) => barCenter(index))
	);
	const hoveredPoint = $derived(
		hover.index !== null &&
			scale.hasValues &&
			Number.isFinite(data[hover.index]?.value)
			? data[hover.index]
			: null
	);

	function scaleY(value: number): number {
		return CHART_PADDING.top + scale.ratio(value) * plotH;
	}

	function barCenter(index: number): number {
		return gutter.left + (index + 0.5) * bandW;
	}

	function handlePointer(event: PointerEvent): void {
		const bounds = (
			event.currentTarget as SVGRectElement
		).getBoundingClientRect();
		if (!bounds.width) return;
		const index = Math.min(
			data.length - 1,
			Math.max(
				0,
				Math.floor(((event.clientX - bounds.left) / bounds.width) * data.length)
			)
		);
		hover.set(index, event);
	}
</script>

<div
	bind:this={layout.root}
	class={['ren-bar-chart', className]}
	style:height="{height}px"
>
	{#if !scale.hasValues}
		<div class="ren-chart-empty">
			<p class="ren-chart-empty__text">{emptyMessage ?? i18n.t.chartEmpty}</p>
		</div>
	{:else}
		<!-- svelte-ignore a11y_no_noninteractive_tabindex (Keyboard exploration keeps the chart image semantics.) -->
		<svg
			viewBox="0 0 {chartW} {chartH}"
			preserveAspectRatio="xMidYMid meet"
			class="ren-chart-svg"
			role="img"
			aria-label={ariaLabel ?? i18n.t.chartBar}
			aria-describedby={hoveredPoint ? `${instanceId}-tooltip` : undefined}
			tabindex="0"
			use:hover.keyboard={data.length}
			onpointerleave={hover.clear}
			onpointercancel={hover.clear}
		>
			{#each yTicks as tick}
				<line
					x1={gutter.left}
					y1={tick.y}
					x2={chartW - CHART_PADDING.right}
					y2={tick.y}
					class="ren-chart-grid"
				/>
			{/each}
			<g use:gutter.measure>
				{#each yTicks as tick}
					<text
						x={gutter.left - CHART_LABEL_GAP}
						y={tick.y + 3}
						text-anchor="end"
						class="ren-chart-label"
					>
						{tick.label}
					</text>
				{/each}
			</g>

			{#each data as point, index}
				{@const y = Number.isFinite(point.value) ? scaleY(point.value) : zeroY}
				<rect
					x={barCenter(index) - barW / 2}
					y={Math.min(y, zeroY)}
					width={barW}
					height={Math.abs(y - zeroY)}
					fill={fillColor}
					class={[
						'ren-bar-chart__bar',
						y > zeroY && 'ren-bar-chart__bar--below',
						hoveredPoint !== null &&
							hover.index !== index &&
							'ren-bar-chart__bar--muted'
					]}
				/>
			{/each}

			{#if hoveredPoint && hover.index !== null}
				<line
					x1={barCenter(hover.index)}
					y1={CHART_PADDING.top}
					x2={barCenter(hover.index)}
					y2={CHART_PADDING.top + plotH}
					class="ren-chart-crosshair"
				/>
			{/if}

			<rect
				x={gutter.left}
				y={CHART_PADDING.top}
				width={plotW}
				height={plotH}
				fill="transparent"
				class="ren-chart-hit"
				aria-hidden="true"
				onpointerenter={handlePointer}
				onpointermove={handlePointer}
				onpointerleave={hover.clear}
			/>

			<g
				use:chartAxis={{
					labels: xLabels,
					left: gutter.left,
					width: chartW,
					maxLength: xLabelMaxLength
				}}
			>
				{#each xLabels as xLabel}
					<text
						x={xLabel.x}
						y={chartH - 8}
						text-anchor="middle"
						visibility="hidden"
						class="ren-chart-label"
					>
						{truncateAxisLabel(xLabel.label, xLabelMaxLength)}
					</text>
				{/each}
			</g>
		</svg>
	{/if}
</div>

{#if hoveredPoint}
	<ChartTooltip
		id="{instanceId}-tooltip"
		at={hover.anchor}
		title={hoveredPoint.label}
		rows={[
			{
				color: fillColor,
				value: formatChartValue(
					hoveredPoint.value,
					valueFormat,
					'tooltip',
					i18n
				)
			}
		]}
	/>
{/if}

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
