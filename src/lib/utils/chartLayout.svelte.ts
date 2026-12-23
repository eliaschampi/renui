import { untrack } from 'svelte';
import {
	CHART_LABEL_GAP,
	CHART_PADDING,
	type ChartScale
} from './chartCoordinates';

const INITIAL_CHART_WIDTH = 320;
const MAX_GUTTER_RATIO = 1 / 3;

/** One interaction state for pointer, keyboard, and focus across chart shapes. */
export function useChartInteraction() {
	let index = $state<number | null>(null);
	let anchor = $state({ clientX: 0, clientY: 0 });
	const clear = () => {
		index = null;
	};
	const set = (next: number, position: typeof anchor) => {
		index = next;
		anchor = { clientX: position.clientX, clientY: position.clientY };
	};
	return {
		get index() {
			return index;
		},
		get anchor() {
			return anchor;
		},
		set,
		clear,
		keyboard(node: SVGSVGElement, count: number) {
			const select = (next: number) => {
				if (!count) return clear();
				const bounds = node.getBoundingClientRect();
				set(Math.max(0, Math.min(count - 1, next)), {
					clientX: bounds.left + bounds.width / 2,
					clientY: bounds.top + bounds.height / 2
				});
			};
			const focus = () => select(index ?? 0);
			// Removing a focused SVG can dispatch blur during Svelte's render.
			const blur = () => untrack(clear);
			const keydown = (event: KeyboardEvent) => {
				let next = index ?? -1;
				switch (event.key) {
					case 'ArrowRight':
					case 'ArrowDown':
						next++;
						break;
					case 'ArrowLeft':
					case 'ArrowUp':
						next = index === null ? count - 1 : index - 1;
						break;
					case 'Home':
						next = 0;
						break;
					case 'End':
						next = count - 1;
						break;
					case 'Escape':
						if (index !== null) event.stopPropagation();
						clear();
						return;
					default:
						return;
				}
				event.preventDefault();
				select(next);
			};
			node.addEventListener('focus', focus);
			node.addEventListener('blur', blur);
			node.addEventListener('keydown', keydown);
			return {
				update(next: number) {
					count = next;
					if (index !== null) {
						if (count <= 0) clear();
						else if (index >= count) index = count - 1;
					}
				},
				destroy() {
					node.removeEventListener('focus', focus);
					node.removeEventListener('blur', blur);
					node.removeEventListener('keydown', keydown);
					clear();
				}
			};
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
		measure(node: SVGGElement) {
			const read = () => {
				if (node.ownerSVGElement?.getBoundingClientRect().width)
					labelWidth = node.getBBox().width;
			};
			// Measure before first paint; the observer follows ticks and fonts.
			read();
			const observer = new ResizeObserver(read);
			observer.observe(node);
			return { destroy: () => observer.disconnect() };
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
	const hover = useChartInteraction();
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
		get count() {
			return options.count();
		},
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
