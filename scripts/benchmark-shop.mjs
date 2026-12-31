#!/usr/bin/env bun
// Times the shop of tests/shop, drawn by this library on Bun, against the same
// files in SvelteKit with other versions of it:
//   bun scripts/benchmark-shop.mjs 4.0.0 file:/tmp/renui-svelte-5.0.0.tgz
//   bun scripts/benchmark-shop.mjs 4.0.0+5.56.4     that one with a Svelte of its time
//   bun scripts/benchmark-shop.mjs 4.0.0 --tap      in Chromium, as a slow phone
// It prints the tables of docs/BENCHMARK.md, which says what they mean.
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { serveShop } from '../tests/browser/native.mjs';

const { values, positionals: libraries } = parseArgs({
	options: {
		tap: { type: 'boolean', default: false },
		rounds: { type: 'string', default: '10' }
	},
	allowPositionals: true
});
if (!libraries.length) throw new Error('Name the versions to compare with.');
const ROUNDS = Number(values.rounds);
const KIT = {
	'@sveltejs/adapter-node': '5.5.7',
	'@sveltejs/kit': '2.70.3',
	'@sveltejs/vite-plugin-svelte': '7.3.0',
	svelte: '5.64.0',
	typescript: '5.9.3',
	vite: '8.2.2'
};
/** What is asked, each time or with another name so no answer is the last one. */
const REQUESTS = {
	'A shop with one island': () => '/',
	'The same with other data each time': (i) => `/?name=Product+${i}`,
	'A page without islands': () => '/about'
};

const shop = fileURLToPath(new URL('../tests/shop/', import.meta.url));
const work = mkdtempSync(join(tmpdir(), 'ren-shop-'));
const run = async (cwd, ...command) => {
	const { exited, stderr } = Bun.spawn(command, {
		cwd,
		stdout: 'ignore',
		stderr: 'pipe'
	});
	if (await exited) throw new Error(await new Response(stderr).text());
};

/** The shop as an app of SvelteKit: its files, a route for each and no more. */
async function serveKit(name, index) {
	const [library, svelte = KIT.svelte] = name.split('+');
	const app = join(work, `kit-${index}`);
	const write = (path, text) => {
		mkdirSync(join(app, path, '..'), { recursive: true });
		writeFileSync(join(app, path), text);
	};
	cpSync(shop, join(app, 'src/lib'), { recursive: true });
	rmSync(join(app, 'src/lib/server.ts'));
	write(
		'package.json',
		JSON.stringify({
			type: 'module',
			dependencies: {
				...KIT,
				svelte,
				'@lucide/svelte': '1.55.0',
				'@renui/svelte': library
			}
		})
	);
	write(
		'svelte.config.js',
		`import adapter from '@sveltejs/adapter-node';
export default { kit: { adapter: adapter() } };`
	);
	write(
		'vite.config.js',
		`import { sveltekit } from '@sveltejs/kit/vite';
export default { plugins: [sveltekit()] };`
	);
	write(
		'src/app.html',
		`<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">%sveltekit.head%</head><body><div style="display: contents">%sveltekit.body%</div></body></html>`
	);
	const route = (path, name, load) => {
		write(
			`src/routes${path}/+page.svelte`,
			`<script>import Page from '$lib/${name}.svelte'; const { data } = $props();</script><Page {...data} />`
		);
		write(`src/routes${path}/+page.server.js`, load);
	};
	route(
		'',
		'Shop',
		`import { products } from '$lib/products';
export function load({ url }) {
	const [first, ...rest] = products;
	const name = url.searchParams.get('name') ?? first.name;
	return { products: [{ ...first, name }, ...rest] };
}`
	);
	route(
		'/about',
		'About',
		`export const csr = false;
export const load = () => ({ name: 'Us' });`
	);
	await run(app, 'bun', 'install');
	await run(app, 'bun', '--bun', 'vite', 'build');
	const port = 4700 + index;
	const server = Bun.spawn(['bun', 'build/index.js'], {
		cwd: app,
		env: { ...process.env, NODE_ENV: 'production', PORT: `${port}` },
		stdout: 'ignore'
	});
	const url = `http://127.0.0.1:${port}`;
	while (!(await fetch(url).catch(() => undefined))) await Bun.sleep(50);
	return { url, stop: () => server.kill() };
}

/** What stands before a server on the internet and compresses its pages. */
function serveProxy({ url }) {
	const proxy = Bun.serve({
		port: 0,
		async fetch(request) {
			const { pathname, search } = new URL(request.url);
			const answer = await fetch(url + pathname + search, {
				headers: request.headers,
				decompress: false
			});
			if (!answer.headers.get('content-type')?.startsWith('text/html'))
				return answer;
			const headers = new Headers(answer.headers);
			headers.delete('content-length');
			headers.set('content-encoding', 'gzip');
			return new Response(Bun.gzipSync(await answer.bytes(), { level: 6 }), {
				headers
			});
		}
	});
	return {
		url: `http://127.0.0.1:${proxy.port}`,
		stop: () => proxy.stop(true)
	};
}

/** Requests answered in a second, sixteen at a time. */
async function load(url, path, milliseconds) {
	let count = 0;
	const start = performance.now();
	const end = start + milliseconds;
	const visitor = async () => {
		while (performance.now() < end) {
			const answer = await fetch(url + path(count++));
			await answer.arrayBuffer();
			if (!answer.ok) throw new Error(`${answer.url} ${answer.status}`);
		}
	};
	await Promise.all(Array.from({ length: 16 }, visitor));
	return (count / (performance.now() - start)) * 1000;
}

const row = (cells) => console.log(`| ${cells.join(' | ')} |`);
const whole = (amount) => Math.round(amount).toLocaleString('en');
const median = (sorted) =>
	(sorted[Math.floor((sorted.length - 1) / 2)] +
		sorted[Math.ceil((sorted.length - 1) / 2)]) /
	2;
/** The table of one thing, with the middle and the ends of what each side took. */
function table(name, unit, samples) {
	console.log(`\n### ${name}\n`);
	row(['', unit, 'least', 'most', 'against this']);
	row(['---', '---:', '---:', '---:', '---:']);
	const sorted = samples.map((side) => side.toSorted((a, b) => a - b));
	const own = median(sorted.at(-1));
	for (const [side, all] of sorted.entries())
		row([
			names[side],
			whole(median(all)),
			whole(all[0]),
			whole(all.at(-1)),
			`${(own / median(all)).toFixed(2)}×`
		]);
}

/** Each side by turns, so that none pays alone for a machine that warms up. */
async function race(servers, sample) {
	const samples = servers.map(() => []);
	for (let round = -1; round < ROUNDS; round++)
		for (const turn of servers.keys()) {
			const side = (round + 1 + turn) % servers.length;
			const amount = await sample(servers[side].url);
			if (round >= 0) samples[side].push(amount);
		}
	return samples;
}

/** The network a phone asks on: latency in milliseconds, bits in a second. */
const NETWORKS = {
	'at home': undefined,
	'on a mobile network': { latency: 150, down: 1.6e6, up: 0.75e6 }
};

/**
 * From asking for the page to the first press of a button that counts, on a
 * phone with a processor six times slower than this one.
 */
async function tap(browser, url, network) {
	const context = await browser.newContext({
		viewport: { width: 390, height: 844 },
		isMobile: true,
		hasTouch: true
	});
	const page = await context.newPage();
	const devtools = await context.newCDPSession(page);
	await devtools.send('Emulation.setCPUThrottlingRate', { rate: 6 });
	if (network)
		await devtools.send('Network.emulateNetworkConditions', {
			offline: false,
			latency: network.latency,
			downloadThroughput: network.down / 8,
			uploadThroughput: network.up / 8
		});
	await page.addInitScript(() => {
		const press = () => {
			const total = document.querySelector('output')?.textContent;
			if (total && total !== 'S/ 0.00') window.answered = performance.now();
			else {
				document.querySelector('li .ren-button')?.click();
				requestAnimationFrame(press);
			}
		};
		requestAnimationFrame(press);
	});
	await page.goto(url);
	const { milliseconds, scripts } = await (
		await page.waitForFunction(
			() =>
				window.answered && {
					milliseconds: window.answered,
					scripts: performance
						.getEntriesByType('resource')
						.filter(({ name }) => /\.js$/.test(name))
						.reduce((sum, { encodedBodySize }) => sum + encodedBodySize, 0)
				}
		)
	).jsonValue();
	await context.close();
	return { milliseconds, scripts };
}

const servers = [];
const names = [
	...libraries.map((name) => {
		const [version, svelte = KIT.svelte] = name.match(/\d+\.\d+\.\d+/g);
		return `SvelteKit, RenUI ${version}, Svelte ${svelte}`;
	}),
	'RenUI on Bun'
];
try {
	for (const [index, library] of libraries.entries())
		servers.push(await serveKit(library, index));
	servers.push(await serveShop(work));
	if (values.tap) {
		const { launch } = await import('../tests/browser/page.mjs');
		const browser = await launch('chromium');
		const proxies = servers.map(serveProxy);
		const scripts = new Map();
		for (const [place, network] of Object.entries(NETWORKS))
			table(
				`Until a tap counts, slow phone ${place}`,
				'ms',
				await race(proxies, async (url) => {
					const answer = await tap(browser, url, network);
					scripts.set(url, answer.scripts);
					return answer.milliseconds;
				})
			);
		console.log();
		for (const [side, { url }] of proxies.entries())
			console.log(`${names[side]}: ${whole(scripts.get(url))} B of script`);
		await browser.close();
		for (const { stop } of proxies) stop();
	} else
		for (const [name, path] of Object.entries(REQUESTS))
			table(
				name,
				'requests/s',
				await race(servers, (url) => load(url, path, 1000))
			);
	console.log(
		`\nBun ${process.versions.bun}, SvelteKit ${KIT['@sveltejs/kit']}`
	);
} finally {
	for (const { stop } of servers) stop();
	rmSync(work, { recursive: true, force: true, maxRetries: 3 });
}
