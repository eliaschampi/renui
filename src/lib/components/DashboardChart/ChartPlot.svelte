<script lang="ts">
	import type { ComponentProps, Snippet } from 'svelte';
	import '../../styles/charts.css';
	import { chartAxis } from '../../utils/chartAxis';
	import {
		CHART_LABEL_GAP,
		CHART_PADDING,
		truncateAxisLabel
	} from '../../utils/chartCoordinates';
	import type { ChartPlotLayout } from '../../utils/chartLayout.svelte';
	import ChartTooltip from './ChartTooltip.svelte';

	interface Props {
		plot: ChartPlotLayout;
		label: string;
		/** Shown in place of the axes when there is nothing to draw */
		empty: string;
		xLabels: { x: number; label: string }[];
		xLabelMaxLength?: number;
		/** Index of the point at a share of the width, from 0 to 1 */
		pointAt: (ratio: number) => number;
		/** Where the point being read is, and what the tooltip says of it */
		readout?: { x: number; y: number } & Pick<
			ComponentProps<typeof ChartTooltip>,
			'title' | 'rows'
		>;
		children: Snippet;
		/** Drawn over the crosshair */
		marks?: Snippet;
	}

	const {
		plot,
		label,
		empty,
		xLabels,
		xLabelMaxLength,
		pointAt,
		readout,
		children,
		marks
	}: Props = $props();

	const uid = $props.id();
	const tooltipId = `ren-chart-${uid}-tooltip`;
	// Told once as a reading starts, not again at each of its points.
	const description = $derived(readout ? tooltipId : undefined);

	function follow(event: PointerEvent): void {
		const bounds = (
			event.currentTarget as SVGRectElement
		).getBoundingClientRect();
		if (!bounds.width) return;
		plot.hover.set(pointAt((event.clientX - bounds.left) / bounds.width));
	}
</script>

<!-- Internal: the axes, the crosshair and the readout of every cartesian chart;
     each one draws its own series inside. -->
{#if !plot.hasValues}
	<div class="ren-chart-empty">
		<p class="ren-chart-empty__text">{empty}</p>
	</div>
{:else}
	<svg
		viewBox="0 0 {plot.layout.chartW} {plot.chartHeight}"
		preserveAspectRatio="xMidYMid meet"
		class="ren-chart-svg"
		role="img"
		aria-label={label}
		aria-describedby={description}
		{...plot.hover.props}
	>
		{#each plot.ticks as tick}
			<line
				x1={plot.gutter.left}
				y1={tick.y}
				x2={plot.layout.chartW - CHART_PADDING.right}
				y2={tick.y}
				class="ren-chart-grid"
			/>
		{/each}
		<g {@attach plot.gutter.measure}>
			{#each plot.ticks as tick}
				<text
					x={plot.gutter.left - CHART_LABEL_GAP}
					y={tick.y}
					dominant-baseline="central"
					text-anchor="end"
					class="ren-chart-label"
				>
					{tick.label}
				</text>
			{/each}
		</g>

		<g
			{@attach chartAxis({
				labels: xLabels,
				width: plot.layout.chartW,
				maxLength: xLabelMaxLength
			})}
		>
			{#each xLabels as xLabel}
				<text
					x={xLabel.x}
					y={plot.chartHeight - CHART_LABEL_GAP}
					text-anchor="middle"
					visibility="hidden"
					class="ren-chart-label"
				>
					{truncateAxisLabel(xLabel.label, xLabelMaxLength)}
				</text>
			{/each}
		</g>

		{@render children()}

		{#if readout}
			<line
				x1={readout.x}
				y1={CHART_PADDING.top}
				x2={readout.x}
				y2={CHART_PADDING.top + plot.height}
				class="ren-chart-crosshair"
			/>
			{@render marks?.()}
		{/if}

		<rect
			x={plot.gutter.left}
			y={CHART_PADDING.top}
			width={plot.width}
			height={plot.height}
			fill="transparent"
			class="ren-chart-hit"
			aria-hidden="true"
			onpointerenter={follow}
			onpointermove={follow}
			onpointerleave={plot.hover.clear}
		/>
	</svg>
{/if}

{#if readout}
	<ChartTooltip
		id={tooltipId}
		at={{
			x: readout.x / plot.layout.chartW,
			y: readout.y / plot.chartHeight
		}}
		title={readout.title}
		rows={readout.rows}
	/>
{/if}
