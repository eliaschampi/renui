/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import guide from '../docs/GUIDE.md?raw';
import tokens from '../src/lib/styles/tokens.base.css?raw';

type Lab = [number, number, number];

const seed = (css: string, name: string): Lab => {
	const [, l, c, h] =
		new RegExp(`${name}: oklch\\(([\\d.]+)% ([\\d.]+) ([\\d.]+)\\)`).exec(
			css
		) ?? [];
	const hue = (Number(h) * Math.PI) / 180;
	return [
		Number(l) / 100,
		Number(c) * Math.cos(hue),
		Number(c) * Math.sin(hue)
	];
};

const toLinear = ([l, a, b]: Lab): number[] => {
	const long = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
	const medium = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
	const short = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
	return [
		4.0767416621 * long - 3.3077115913 * medium + 0.2309699292 * short,
		-1.2684380046 * long + 2.6097574011 * medium - 0.3413193965 * short,
		-0.0041960863 * long - 0.7034186147 * medium + 1.707614701 * short
	];
};

const toLab = ([r, g, b]: number[]): Lab => {
	const long = Math.cbrt(
		0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b
	);
	const medium = Math.cbrt(
		0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b
	);
	const short = Math.cbrt(
		0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b
	);
	return [
		0.2104542553 * long + 0.793617785 * medium - 0.0040720468 * short,
		1.9779984951 * long - 2.428592205 * medium + 0.4505937099 * short,
		0.0259040371 * long + 0.7827717662 * medium - 0.808675766 * short
	];
};

// Machado, Oliveira and Fernandes (2009), severity 1, in linear sRGB.
const VISION: Record<string, number[][]> = {
	'full color vision': [
		[1, 0, 0],
		[0, 1, 0],
		[0, 0, 1]
	],
	protanopia: [
		[0.152286, 1.052583, -0.204868],
		[0.114503, 0.786281, 0.099216],
		[-0.003882, -0.048116, 1.051998]
	],
	deuteranopia: [
		[0.367322, 0.860646, -0.227968],
		[0.280085, 0.672501, 0.047413],
		[-0.01182, 0.04294, 0.968881]
	]
};

const seen = (color: Lab, matrix: number[][]): Lab => {
	const rgb = toLinear(color).map((x) => Math.min(1, Math.max(0, x)));
	return toLab(
		matrix.map((row) => row.reduce((sum, x, i) => sum + x * rgb[i], 0))
	);
};

/** What a block of the guide leaves out stays as it ships. */
const documented = (name: string) =>
	new RegExp(`/\\* ${name} \\*/[^}]+`).exec(guide)![0] + tokens;

const IDENTITIES = {
	Default: tokens,
	Raspberry: documented('Raspberry'),
	Orange: documented('Orange')
};

const distance = (a: Lab, b: Lab, matrix: number[][]) => {
	const other = seen(b, matrix);
	return Math.hypot(...seen(a, matrix).map((x, i) => x - other[i]));
};

describe.each(Object.entries(IDENTITIES))('%s identity', (_, css) => {
	const SEEDS = {
		primary: seed(css, '--ren-brand-primary'),
		success: seed(css, '--ren-status-success'),
		warning: seed(css, '--ren-status-warning'),
		danger: seed(css, '--ren-status-danger'),
		info: seed(css, '--ren-status-info')
	};

	it.each(['success', 'danger', 'info'] as const)(
		'takes white ink on %s',
		(state) => {
			const [r, g, b] = toLinear(SEEDS[state]);
			const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
			expect(1.05 / (luminance + 0.05)).toBeGreaterThanOrEqual(4.5);
		}
	);

	it.each(Object.entries(VISION))(
		'keep the brand away from danger with %s',
		(_, matrix) => {
			expect(distance(SEEDS.primary, SEEDS.danger, matrix)).toBeGreaterThan(
				0.2
			);
		}
	);

	it.each(Object.entries(VISION))(
		'keep every state apart from the others with %s',
		(_, matrix) => {
			const colors = Object.entries(SEEDS);
			const close = colors.flatMap(([name, color], index) =>
				colors
					.slice(index + 1)
					.filter(([, other]) => distance(color, other, matrix) < 0.1)
					.map(([other]) => `${name} ~ ${other}`)
			);
			expect(close).toEqual([]);
		}
	);
});
