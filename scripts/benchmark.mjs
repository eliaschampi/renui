#!/usr/bin/env bun
// Times other checkouts of the library against this one, in one Chromium:
//   git worktree add --detach ../renui-3.1.0 v3.1.0   (and install it)
//   bun scripts/benchmark.mjs ../renui-3.1.0
// It prints the tables of docs/BENCHMARK.md, which says what they mean.
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { build, preview } from 'vite';
import { launch, visit, wait } from '../tests/browser/page.mjs';

const VIEWS = {
	controls: {
		mount: 'Show 300 controls',
		update: 'Move 60 sliders',
		unmount: 'Take them away'
	},
	records: {
		mount: 'Show a form of 24 fields and a table of 100 rows',
		update: 'Turn the page of the table',
		open: 'Open the menu of a row',
		unmount: 'Take them away'
	},
	storefront: {
		mount: 'Show 160 products with their picture',
		scroll: 'Scroll ten screens',
		unmount: 'Take them away'
	},
	charts: {
		mount: 'Show a year of days as a line and as bars',
		follow: 'Follow the pointer for 20 frames',
		unmount: 'Take them away'
	}
};
const HELD = [
	['Nodes', 'Nodes', 1],
	['Listeners', 'JSEventListeners', 1],
	['Memory, KB', 'JSHeapUsedSize', 1024]
];
const WARMUP = 10;
const ROUNDS = 40;

if (process.argv.length < 3)
	throw new Error('Name the checkouts to compare with.');
const sources = [
	...process.argv.slice(2).map((path) => resolve(path)),
	resolve()
];
const versions = sources.map(
	(source) => JSON.parse(readFileSync(join(source, 'package.json'))).version
);

const root = fileURLToPath(new URL('./benchmark/', import.meta.url));
const work = mkdtempSync(join(tmpdir(), 'ren-benchmark-'));

/** The page as an app ships it, with the library of `source`. */
async function serve(source, index) {
	const common = { root, configFile: false, logLevel: 'error' };
	const outDir = join(work, String(index));
	await build({
		...common,
		plugins: [svelte({ configFile: false })],
		resolve: {
			alias: {
				'@renui/svelte/styles': join(source, 'src/lib/styles/index.css'),
				'@renui/svelte': join(source, 'src/lib/index.ts')
			}
		},
		build: { outDir, emptyOutDir: true }
	});
	return preview({
		...common,
		build: { outDir },
		preview: { host: '127.0.0.1', port: 0 }
	});
}

/** A tab with the page of `server`, its clock counting work and not waiting. */
async function open({ resolvedUrls }) {
	const page = await visit(browser, resolvedUrls.local[0], {
		width: 1440,
		height: 1000,
		motion: true
	});
	const devtools = await page.devtools();
	const send = devtools.send.bind(devtools);
	await send('Performance.enable', { timeDomain: 'threadTicks' });
	return { ...page, send };
}

/** What `page` has used so far; times are those of its main thread. */
async function used(page) {
	const { metrics } = await page.send('Performance.getMetrics');
	return Object.fromEntries(metrics.map(({ name, value }) => [name, value]));
}

const take = (page, view, step) =>
	page.run((...args) => window.step(...args), view, step);

/** Milliseconds each step takes on every side, shortest first. */
async function race(view, steps) {
	const pages = [];
	for (const server of servers) pages.push(await open(server));
	const samples = steps.map(() => pages.map(() => []));
	for (let round = 0; round < WARMUP + ROUNDS; round++) {
		// Taking turns, none pays alone for a machine that warms up.
		for (const turn of pages.keys()) {
			const side = (round + turn) % pages.length;
			await pages[side].send('Page.bringToFront');
			for (const [index, step] of steps.entries()) {
				const before = await used(pages[side]);
				await take(pages[side], view, step);
				const after = await used(pages[side]);
				if (round >= WARMUP)
					samples[index][side].push(
						(after.TaskDuration - before.TaskDuration) * 1000
					);
			}
		}
	}
	for (const page of pages) await page.close();
	return samples.map((sides) =>
		sides.map((values) => values.toSorted((a, b) => a - b))
	);
}

/** What the page holds while it shows `view`. */
async function weigh(server, view) {
	const page = await open(server);
	await take(page, view, 'mount');
	await page.send('HeapProfiler.collectGarbage');
	const metrics = await used(page);
	await page.close();
	return metrics;
}

const row = (cells) => console.log(`| ${cells.join(' | ')} |`);
const at = (sorted, share) => sorted[Math.ceil(sorted.length * share) - 1];
/** From the version before this one. */
const change = (amounts) => {
	const [before, after] = amounts.slice(-2);
	const share = Math.round((after / before - 1) * 100);
	return `${share > 0 ? '+' : ''}${share}%`;
};

const servers = await Promise.all(sources.map(serve));
const browser = await launch('chromium');
try {
	// The extensions a browser brings reload the tabs they find as they wake up.
	await (await open(servers[0])).close();
	await wait(3000);
	for (const [view, steps] of Object.entries(VIEWS)) {
		const samples = await race(view, Object.keys(steps));
		console.log(`\n### ${view}\n`);
		row(['', ...versions, 'Change', ...versions.map((name) => `95% ${name}`)]);
		row(['---', ...Array(2 * versions.length + 1).fill('---:')]);
		for (const [index, name] of Object.values(steps).entries()) {
			const median = samples[index].map((sorted) => at(sorted, 0.5));
			const p95 = samples[index].map((sorted) => at(sorted, 0.95));
			row([
				`${name}, ms`,
				...median.map((ms) => ms.toFixed(1)),
				change(median),
				...p95.map((ms) => ms.toFixed(1))
			]);
		}
		const held = [];
		for (const server of servers) held.push(await weigh(server, view));
		for (const [name, key, unit] of HELD) {
			const amounts = held.map((metrics) => Math.round(metrics[key] / unit));
			row([name, ...amounts, change(amounts), ...versions.map(() => '')]);
		}
	}
	console.log(`\nChromium ${browser.version()}, Bun ${process.versions.bun}`);
} finally {
	await browser.close();
	for (const { httpServer } of servers) httpServer.close();
	rmSync(work, { recursive: true, force: true, maxRetries: 3 });
}
