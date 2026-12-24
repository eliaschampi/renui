import type {
	ChartColor,
	ChartSeriesPoint,
	ChartValueFormat
} from '../types/charts';
import { CHART_AXIS_STEP } from './chartFormat';

/** Most value-axis intervals; nice steps may need fewer. */
const CHART_Y_TICKS = 4;
const CHART_MAX_X_LABELS = 12;
export const CHART_PADDING = {
	top: 20,
	right: 12,
	bottom: 32,
	left: 48
} as const;
/** Space between a value-axis label and the plot. */
export const CHART_LABEL_GAP = 8;
const ELLIPSIS = '\u2026';

/**
 * A series wears the solid of its tone, so any two keep the distance of their
 * seeds; a very bright one is dimmed to show by day, and night lifts them all.
 */
export const chartColor = (color: ChartColor): string =>
	`oklch(from var(--ren-color-${color}-solid) calc(min(l, 0.73) + var(--ren-solid-lightness) * 0.15) calc(c * min(1, 0.73 / l)) h)`;

/** Coordinates as a path writes them; what is computed keeps its precision. */
export const pathPoint = (x: number, y: number): string =>
	`${Math.round(x * 1000) / 1000},${Math.round(y * 1000) / 1000}`;

/** Smallest 1-2-5 step at or above `value`, never finer than `minimum`. */
function niceStep(value: number, minimum: number): number {
	const step = Math.max(value, minimum);
	const magnitude = 10 ** Math.floor(Math.log10(step));
	const nice =
		step <= magnitude
			? 1
			: step <= 2 * magnitude
				? 2
				: step <= 5 * magnitude
					? 5
					: 10;
	return nice * magnitude;
}

/**
 * Shared zero baseline and overflow-safe scale for finite cartesian values.
 * Ticks land on round steps the axis format can print exactly.
 */
export function chartScale(
	series: readonly { data: readonly ChartSeriesPoint[] }[],
	format: ChartValueFormat,
	length = Infinity
) {
	let min = 0;
	let max = 0;
	let count = 0;
	for (const { data } of series) {
		for (let index = 0; index < Math.min(data.length, length); index++) {
			const value = data[index]?.value;
			if (value === undefined || !Number.isFinite(value)) continue;
			min = Math.min(min, value);
			max = Math.max(max, value);
			count++;
		}
	}
	const top =
		format === 'score' ? Math.max(20, max) : max > 0 || min < 0 ? max : 10;
	const minimum = CHART_AXIS_STEP[format];
	// Divide before subtracting so opposite extremes cannot overflow.
	let step = niceStep(top / CHART_Y_TICKS - min / CHART_Y_TICKS, minimum);
	let upper = Math.ceil(top / step);
	let lower = Math.floor(min / step);
	while (upper - lower > CHART_Y_TICKS) {
		step = niceStep(step * 1.5, minimum);
		upper = Math.ceil(top / step);
		lower = Math.floor(min / step);
	}
	// Positions use step indices; only labels need values, clamped at the float limit.
	const span = upper - lower;
	return {
		hasValues: count > 0,
		ratio: (value: number) => (upper - value / step) / span,
		ticks: Array.from({ length: span + 1 }, (_, offset) => {
			const index = lower + offset;
			return {
				value:
					Math.max(
						-Number.MAX_VALUE,
						Math.min(Number.MAX_VALUE, index * step)
					) || 0,
				ratio: (upper - index) / span
			};
		})
	};
}

export type ChartScale = ReturnType<typeof chartScale>;

/** Code-point-safe prefix plus ellipsis; an empty prefix hides the label. */
export function ellipsize(
	characters: readonly string[],
	count: number
): string {
	return count > 0
		? `${characters.slice(0, count).join('').trimEnd()}${ELLIPSIS}`
		: '';
}

/** Optional hard cap in code points, ellipsis included; unbounded by default. */
export function truncateAxisLabel(label: string, maxLength = Infinity): string {
	const limit = Math.max(0, Math.floor(maxLength));
	if (!Number.isFinite(limit) || label.length <= limit) return label;
	const characters = Array.from(label);
	return characters.length <= limit ? label : ellipsize(characters, limit - 1);
}

/**
 * Every how many of `count` labels one is written: `least`, or up to twice that
 * when it also reaches the last one.
 */
export function evenStep(count: number, least: number): number {
	for (let step = least; step < least * 2; step++) {
		if ((count - 1) % step === 0) return step;
	}
	return least;
}

/** Evenly spaced candidates for the axis, which writes those that fit. */
export function computeSparseXLabels(
	data: readonly { label: string }[],
	xAtIndex: (index: number) => number
): { x: number; label: string }[] {
	const { length } = data;
	const step = evenStep(length, Math.ceil(length / CHART_MAX_X_LABELS));
	const labels: { x: number; label: string }[] = [];
	for (let index = 0; index < length; index += step) {
		labels.push({ x: xAtIndex(index), label: data[index].label });
	}
	return labels;
}
