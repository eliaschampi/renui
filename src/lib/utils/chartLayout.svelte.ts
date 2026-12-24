import { untrack } from 'svelte';
import { createAttachmentKey } from 'svelte/attachments';
import {
	CHART_LABEL_GAP,
	CHART_PADDING,
	type ChartScale
} from './chartCoordinates';

const INITIAL_CHART_WIDTH = 320;
const MAX_GUTTER_RATIO = 1 / 3;

/** The one point being read in a chart, by pointer, finger or keyboard. */
export function useChartInteraction(count: () => number) {
	let chosen = $state<number | null>(null);
	// Data that shrinks leaves the reader on its last point.
	const index = $derived(
		chosen === null || !count() ? null : Math.min(chosen, count() - 1)
	);
	const clear = () => {
		chosen = null;
	};
	const set = (next: number) => {
		chosen = Math.max(0, Math.min(count() - 1, next));
	};

	function onkeydown(event: KeyboardEvent): void {
		const { key } = event;
		if (key === 'Escape') {
			if (index !== null) event.stopPropagation();
			return clear();
		}
		if (key === 'Home') set(0);
		else if (key === 'End') set(count() - 1);
		else if (key === 'ArrowRight' || key === 'ArrowDown')
			set((index ?? -1) + 1);
		else if (key === 'ArrowLeft' || key === 'ArrowUp')
			set((index ?? count()) - 1);
		else return;
		event.preventDefault();
	}

	return {
		get index() {
			return index;
		},
		set,
		clear,
		/** Spread on the drawing: it takes the focus, and forgets once it is gone. */
		props: {
			tabindex: 0,
			onfocus: () => set(index ?? 0),
			// Removing a focused SVG can dispatch blur during Svelte's render.
			onblur: () => untrack(clear),
			onkeydown,
			onpointerleave: clear,
			onpointercancel: clear,
			[createAttachmentKey()]: () => clear
		}
	};
}

/**
 * Widens the value-axis gutter to its widest rendered label so none clips,
 * capped so pathological magnitudes cannot collapse the plot.
 */
function useChartGutter(chartWidth: () => number) {
	let labelWidth = $state(0);
	const left = $derived(
		Math.max(
			CHART_PADDING.left,
			Math.min(
				Math.ceil(labelWidth) + CHART_LABEL_GAP,
				chartWidth() * MAX_GUTTER_RATIO
			)
		)
	);
	return {
		get left() {
			return left;
		},
		/** Attachment of the labels. */
		measure(node: SVGGElement) {
			const read = () => {
				if (node.ownerSVGElement?.getBoundingClientRect().width)
					labelWidth = node.getBBox().width;
			};
			// Measure before first paint; the observer follows ticks and fonts.
			read();
			const observer = new ResizeObserver(read);
			observer.observe(node);
			return () => observer.disconnect();
		}
	};
}

/** Observes the box of a chart: the drawing is as large as the layout makes it. */
function useChartSize() {
	let root = $state<HTMLDivElement | undefined>();
	let chartW = $state(INITIAL_CHART_WIDTH);
	let chartH = $state(0);

	$effect(() => {
		const el = root;
		if (!el) return;

		const observer = new ResizeObserver(([{ contentRect }]) => {
			if (!contentRect.width) return;
			chartW = Math.max(1, Math.floor(contentRect.width));
			chartH = Math.floor(contentRect.height);
		});
		observer.observe(el);
		return () => observer.disconnect();
	});

	return {
		get root() {
			return root;
		},
		set root(value: HTMLDivElement | undefined) {
			root = value;
		},
		get chartW() {
			return chartW;
		},
		get chartH() {
			return chartH;
		}
	};
}

interface ChartPlotOptions {
	/** The least it takes; the layout may give more */
	height: () => number;
	scale: () => ChartScale;
	/** Points along the category axis */
	count: () => number;
	/** Text of a value on the axis */
	axisLabel: (value: number) => string;
}

/** Geometry and interaction of a cartesian chart; ChartPlot.svelte draws it. */
export function useChartPlot(options: ChartPlotOptions) {
	const layout = useChartSize();
	const gutter = useChartGutter(() => layout.chartW);
	const hover = useChartInteraction(options.count);
	const width = $derived(
		Math.max(1, layout.chartW - gutter.left - CHART_PADDING.right)
	);
	const chartHeight = $derived(Math.max(options.height(), layout.chartH));
	const height = $derived(
		Math.max(1, chartHeight - CHART_PADDING.top - CHART_PADDING.bottom)
	);
	const y = (value: number) =>
		CHART_PADDING.top + options.scale().ratio(value) * height;
	const ticks = $derived(
		options.scale().ticks.map((tick) => ({
			y: CHART_PADDING.top + tick.ratio * height,
			label: options.axisLabel(tick.value)
		}))
	);

	return {
		layout,
		gutter,
		hover,
		y,
		get hasValues() {
			return options.scale().hasValues;
		},
		get ticks() {
			return ticks;
		},
		/** The whole drawing */
		get chartHeight() {
			return chartHeight;
		},
		/** What is inside the axes */
		get width() {
			return width;
		},
		get height() {
			return height;
		}
	};
}

export type ChartPlotLayout = ReturnType<typeof useChartPlot>;
