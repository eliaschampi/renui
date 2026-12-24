import { flushSync } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
	DashboardBarChart,
	DashboardChart,
	DashboardDonutChart,
	type DashboardDonutSlice
} from '../src/lib';
import { cleanupRendered, press, render } from './helpers';

afterEach(cleanupRendered);

const ORDERS: DashboardDonutSlice[] = [
	{ key: 'paid', label: 'Paid', value: 72, color: 'success' },
	{ key: 'pending', label: 'Pending', value: 28, color: 'warning' }
];

const WEEK = [
	{ key: 'mon', label: 'Mon', value: 10 },
	{ key: 'tue', label: 'Tue', value: -5 },
	{ key: 'wed', label: 'Wed', value: 20 }
];
const SVG = 'http://www.w3.org/2000/svg';

describe.each([
	['DashboardChart', DashboardChart, '.ren-line-chart__line'],
	['DashboardBarChart', DashboardBarChart, '.ren-bar-chart__bars']
] as const)('%s', (_, chart, mark) => {
	it('draws its series and its axes as SVG', () => {
		const target = render(chart as typeof DashboardChart, { data: WEEK });
		const drawn = [...target.querySelectorAll('svg *')];
		expect(target.querySelector(mark)).not.toBeNull();
		expect(drawn.every((node) => node.namespaceURI === SVG)).toBe(true);
		const labels = [...target.querySelectorAll('.ren-chart-label')].map(
			(node) => node.textContent?.trim()
		);
		expect(labels).toEqual(expect.arrayContaining(['-10', '20', 'Mon', 'Wed']));
	});

	it('reads one point at a time from the keyboard', () => {
		const target = render(chart as typeof DashboardChart, { data: WEEK });
		const plot = target.querySelector('svg')!;
		plot.focus();
		press(plot, 'End');
		flushSync();
		const tooltip = document.querySelector('[role="tooltip"]')!;
		expect(tooltip.textContent).toMatch(/Wed.*20/);
		expect(plot.getAttribute('aria-describedby')).toBe(tooltip.id);
		expect(target.querySelector('.ren-chart-crosshair')).not.toBeNull();
		press(plot, 'Escape');
		flushSync();
		expect(document.querySelector('[role="tooltip"]')).toBeNull();
	});

	it('stays on a point that exists when its data shrinks', () => {
		const props = $state({ data: WEEK });
		const plot = render(chart as typeof DashboardChart, props).querySelector(
			'svg'
		)!;
		plot.focus();
		press(plot, 'End');
		props.data = WEEK.slice(0, 2);
		flushSync();
		expect(document.querySelector('[role="tooltip"]')!.textContent).toMatch(
			/Tue.*-5/
		);
	});

	it('says so when there is nothing to draw', () => {
		const target = render(chart as typeof DashboardChart, {
			data: [],
			emptyMessage: 'No sales yet'
		});
		expect(target.textContent).toContain('No sales yet');
		expect(target.querySelector('svg')).toBeNull();
	});
});

describe('DashboardDonutChart', () => {
	it('distinguishes nearly full and tiny slices from exact totals and zeroes', () => {
		const target = render(DashboardDonutChart, {
			data: [
				{ ...ORDERS[0], value: 100_000_000 },
				{ ...ORDERS[1], value: 1 },
				{ key: 'zero', label: 'Zero', value: 0, color: 'info' }
			]
		});

		const slices = Array.from(
			target.querySelectorAll('.ren-donut-chart__slice')
		);
		const lengths = slices.map((slice) =>
			Number(slice.getAttribute('stroke-dasharray')?.split(' ')[0])
		);
		expect(lengths).toHaveLength(2);
		expect(lengths[0]).toBeGreaterThan(0.99);
		expect(lengths[0]).toBeLessThan(1);
		expect(lengths[1]).toBeGreaterThan(0);
		const rows = target.querySelectorAll('li');
		expect(rows[0].textContent).toContain('>99.99%');
		expect(rows[1].textContent).toContain('<0.01%');
		expect(rows[2].textContent).toContain('0%');
	});

	it('uses a complete ring when a single category has a positive value', () => {
		const target = render(DashboardDonutChart, {
			data: [ORDERS[0], { ...ORDERS[1], value: 0 }]
		});

		const slices = target.querySelectorAll('.ren-donut-chart__slice');
		expect(slices).toHaveLength(1);
		expect(slices[0].getAttribute('stroke-dasharray')).toBe('1 0');
		expect(target.querySelector('li')?.textContent).toContain('100%');
	});

	it('associates the full center caption and follows keyboard exploration in the legend', () => {
		const target = render(DashboardDonutChart, {
			data: ORDERS,
			centerLabel: 'Completed orders across all locations',
			centerValue: '1,234,567.89',
			'aria-label': 'Order status'
		});

		const plot = target.querySelector('svg')!;
		const descriptionId = plot.getAttribute('aria-describedby');
		const description = document.getElementById(descriptionId ?? '');
		expect(plot.getAttribute('aria-label')).toBe('Order status');
		expect(description?.textContent).toContain(
			'Completed orders across all locations'
		);
		expect(description?.textContent).toContain('1,234,567.89');

		plot.focus();
		press(plot, 'End');
		flushSync();
		const tooltip = document.querySelector('[role="tooltip"]');
		expect(tooltip?.textContent).toContain('Pending');
		expect(tooltip?.textContent).toContain('28%');
		expect(plot.getAttribute('aria-describedby')?.split(' ')).toEqual([
			descriptionId,
			tooltip?.id
		]);
		expect(
			target.querySelector('.ren-donut-chart__legend-item--active')?.textContent
		).toContain('Pending');

		press(plot, 'Escape');
		flushSync();
		expect(document.querySelector('[role="tooltip"]')).toBeNull();
		expect(plot.getAttribute('aria-describedby')).toBe(descriptionId);
	});

	it('keeps the empty state when every value is zero, negative, or nonfinite', () => {
		const target = render(DashboardDonutChart, {
			data: [
				{ ...ORDERS[0], value: -1 },
				{ ...ORDERS[1], value: Infinity },
				{ key: 'zero', label: 'Zero', value: 0, color: 'info' }
			],
			emptyMessage: 'No orders yet'
		});

		expect(target.textContent).toContain('No orders yet');
		expect(target.querySelector('svg, ul')).toBeNull();
	});

	it('clears exploration when the browser blurs a focused plot during removal', () => {
		const props = $state({ data: ORDERS });
		const target = render(DashboardDonutChart, props);
		const plot = target.querySelector('svg')!;
		const ring = plot.parentElement!;
		const remove = ring.remove.bind(ring);
		plot.focus();
		press(plot, 'End');
		flushSync();
		expect(document.querySelector('[role="tooltip"]')?.textContent).toContain(
			'Pending'
		);

		// A browser blurs the focused SVG synchronously when its plot is detached.
		const removal = vi.spyOn(ring, 'remove').mockImplementation(() => {
			plot.blur();
			remove();
		});
		const errors: unknown[] = [];
		const recordError = (event: ErrorEvent) => {
			errors.push(event.error);
			event.preventDefault();
		};
		window.addEventListener('error', recordError);
		try {
			flushSync(() => {
				props.data = [];
			});
		} finally {
			window.removeEventListener('error', recordError);
		}

		expect(removal).toHaveBeenCalledOnce();
		expect(errors).toEqual([]);
		expect(target.querySelector('svg')).toBeNull();
		expect(document.querySelector('[role="tooltip"]')).toBeNull();

		flushSync(() => {
			props.data = ORDERS;
		});
		expect(target.querySelector('svg')).not.toBeNull();
		expect(document.querySelector('[role="tooltip"]')).toBeNull();
	});
});
