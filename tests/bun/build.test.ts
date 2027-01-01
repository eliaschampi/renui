import { afterAll, beforeAll, expect, test } from 'bun:test';
import {
	existsSync,
	globSync,
	mkdtempSync,
	readFileSync,
	realpathSync,
	rmSync,
	symlinkSync
} from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { build } from '../../src/lib/bun/build';
import { files as serve } from '../../src/lib/bun/files';
import { documentOf } from './draw';

// A build names files by their real path, and macOS links to its folder of these.
const work = realpathSync(mkdtempSync(join(tmpdir(), 'ren-shop-')));
const own = (path: string) => path.startsWith(resolve('tests'));
let url: string;
let server: Bun.Subprocess<'ignore', 'pipe', 'inherit'>;

/** Runs a server that a build left. */
async function start(folder: string) {
	const running = Bun.spawn(['bun', join(folder, 'server.js')], {
		env: { ...process.env, NODE_ENV: 'production' },
		stdout: 'pipe'
	});
	const { value } = await running.stdout.getReader().read();
	const port = new TextDecoder().decode(value).trim();
	return { running, url: `http://localhost:${port}` };
}

beforeAll(async () => {
	await build({ entry: 'tests/shop/server.ts', outdir: work, own });
	({ running: server, url } = await start(work));
});
afterAll(() => {
	server.kill();
	rmSync(work, { recursive: true });
});

const files = (end: string) =>
	globSync(`_ren/*${end}`, { cwd: work }).map((it) => join(work, it));
const HOSTILE = `</script><script>alert(1)</script>"'&<!--{x}\u2028`;

test('a page without islands sends no script, and one stylesheet', async () => {
	const answer = await fetch(`${url}/about`);
	const html = await answer.text();
	expect(html).not.toContain('<script');
	expect(html.match(/<link rel="stylesheet"/g)).toHaveLength(1);
	expect(html).toStartWith('<!doctype html><html lang="es">');
	expect(answer.headers.get('cache-control')).toBe('public, max-age=60');
	const css = await (
		await fetch(url + /href="([^"]+\.css)"/.exec(html)![1])
	).text();
	expect(css.includes('.ren-button')).toBe(true);
	expect(/p\.svelte-\w+\{font-style:italic\}/.test(css)).toBe(true);
	expect(css.includes('.ren-chip')).toBe(false);
});

test('a build leaves a server and the files of its pages', () => {
	const left = globSync('*', { cwd: work, exclude: ['about*'] }).sort();
	expect(left).toEqual(['_ren', 'server.js']);
});

test('a page says when it has not changed', async () => {
	const etag = (await fetch(`${url}/about`)).headers.get('etag')!;
	const headers = { 'if-none-match': etag };
	const again = await fetch(`${url}/about`, { headers });
	expect([again.status, await again.text()]).toEqual([304, '']);
	const other = await fetch(`${url}/about?name=Them`, { headers });
	expect(other.status).toBe(200);
	const strong = { 'if-none-match': etag.replace('W/', '') };
	expect((await fetch(`${url}/about`, { headers: strong })).status).toBe(304);
	const post = await fetch(`${url}/about`, { method: 'POST', headers });
	expect(post.status).toBe(200);
});

test('a custom ETag replaces the generated validator', async () => {
	const ask = (tag: string) =>
		fetch(url + '/edition', { headers: { 'if-none-match': tag } });
	expect((await ask('W/"edition-1"')).status).toBe(304);
	const generated = (await fetch(url + '/about')).headers.get('etag')!;
	expect((await ask(generated)).status).toBe(200);
});

test('the files of a build are compressed, and kept for good', async () => {
	const path = `/_ren/${basename(files('.css')[0])}`;
	const ask = (encoding: string, headers = {}) =>
		fetch(url + path, {
			headers: { 'accept-encoding': encoding, ...headers },
			decompress: false
		});
	const [br, gzip, plain] = await Promise.all(
		['gzip, br', 'gzip', 'identity'].map((it) => ask(it))
	);
	expect(
		[br, gzip, plain].map(({ headers }) => headers.get('content-encoding'))
	).toEqual(['br', 'gzip', null]);
	const [small, middle, whole] = await Promise.all(
		[br, gzip, plain].map((it) => it.bytes())
	);
	expect(small.length).toBeLessThan(middle.length);
	expect(Bun.gunzipSync(middle)).toEqual(whole);
	expect(br.headers.get('cache-control')).toContain('immutable');
	expect(br.headers.get('content-type')).toStartWith('text/css');
	const etag = br.headers.get('etag')!;
	const tags = [br, gzip, plain].map(({ headers }) => headers.get('etag'));
	expect(new Set(tags).size).toBe(3);
	const again = await ask('br', { 'if-none-match': `W/${etag}` });
	expect([again.status, again.headers.get('vary')]).toEqual([
		304,
		'accept-encoding'
	]);
	expect((await ask('gzip, br;q=0.2')).headers.get('content-encoding')).toBe(
		'gzip'
	);
	expect(
		(await ask('identity, gzip;q=0.3')).headers.get('content-encoding')
	).toBeNull();
	expect((await ask('br;q=0, *;q=0.8')).headers.get('content-encoding')).toBe(
		'gzip'
	);
	expect((await ask('br;q=0, gzip;q=0, identity;q=0')).status).toBe(406);
	expect((await ask('*;q=0')).status).toBe(406);
	expect((await ask('*;q=0, identity')).status).toBe(200);
	const refused = await ask('br;q=0, gzip');
	expect(refused.headers.get('content-encoding')).toBe('gzip');
	expect((await fetch(`${url}/_ren/nothing.css`)).status).toBe(404);
});

test('a loader may answer by itself', async () => {
	const answer = await fetch(`${url}/about?name=gone`);
	expect([answer.status, await answer.text()]).toEqual([410, 'Gone']);
});

test('hostile text stays text, in the page and on its way to an island', async () => {
	const html = await (
		await fetch(`${url}/?name=${encodeURIComponent(HOSTILE)}`)
	).text();
	const document = documentOf(html);
	expect(document.querySelectorAll('script:not([src])')).toHaveLength(0);
	expect(
		document.querySelector('.ren-card .ren-identity__name')!.textContent
	).toBe(HOSTILE);
	const island = document.querySelector<HTMLElement>('ren-island')!;
	expect(JSON.parse(island.dataset.props!).items[0].name).toBe(HOSTILE);
	expect(island.querySelector('li')!.textContent).toContain(HOSTILE);
});

test('the script of an island holds no more than it was given', () => {
	const [script, ...others] = files('.js');
	expect(others).toEqual([]);
	const weight = Bun.gzipSync(readFileSync(script), { level: 9 }).length;
	expect(weight).toBeLessThanOrEqual(28_400);
});

test('nothing of Svelte is left in a server that draws no island', async () => {
	const outdir = join(work, 'about');
	const entry = join(work, 'about.ts');
	await Bun.write(
		entry,
		`import About from ${JSON.stringify(resolve('tests/shop/About.svelte'))};
import { page } from ${JSON.stringify(resolve('src/lib/bun/index.ts'))};
export const route = page(About, () => ({ name: 'Us' }));`
	);
	await build({ entry, outdir, own });
	const code = readFileSync(join(outdir, 'about.js'), 'utf8');
	expect(await serve(join(outdir, '_ren'))).toBeDefined();
	// Every message of Svelte's runtime names its place in the documentation.
	expect(code.includes('svelte.dev/e/')).toBe(false);
	expect(globSync('_ren/*.js', { cwd: outdir })).toEqual([]);
});

test('what a page draws and could not keep stops the build', async () => {
	const at = (name: string) => join(work, name);
	await Bun.write(
		at('Page.svelte'),
		`<script>\n\timport { Tabs } from ${JSON.stringify(resolve('src/lib/index.ts'))};\n</script>\n<Tabs items={[]} />`
	);
	await Bun.write(
		at('Unused.svelte'),
		`<button onclick={() => {}}>Nobody draws this</button>`
	);
	await Bun.write(
		at('all.ts'),
		`export { default as Page } from './Page.svelte';
export { default as Unused } from './Unused.svelte';`
	);
	await Bun.write(
		at('page.ts'),
		`import { page } from ${JSON.stringify(resolve('src/lib/bun/index.ts'))};
import { Page } from './all';
export const route = page(Page, () => ({}));`
	);
	await expect(
		build({
			entry: at('page.ts'),
			outdir: at('out'),
			own: (path) => path.startsWith(work)
		})
	).rejects.toThrow(
		/Page\.svelte:4 <Tabs> is useless without script, and a page sends none\. Instead, move it/
	);
});

test('islands know only their data, and share neither ids nor visitors', async () => {
	const outdir = mkdtempSync(join(tmpdir(), 'ren-app-'));
	// A folder of the app, which a build may not take for one of its own.
	await Bun.write(join(outdir, 'islands/mine.txt'), 'mine');
	await build({ entry: 'tests/bun/app/server.ts', outdir, own });
	expect(await Bun.file(join(outdir, 'islands/mine.txt')).text()).toBe('mine');
	const { running, url } = await start(outdir);
	try {
		const ask = async (query: string) => {
			const answer = await fetch(`${url}/?${query}`);
			return { answer, html: await answer.text() };
		};
		const { answer, html } = await ask('who=ann');
		expect(answer.headers.get('content-type')).toBe('text/html');
		const document = documentOf(html);
		expect(document.documentElement.lang).toBe('es"><b>');
		const ids = [...document.querySelectorAll('[id]')].map(({ id }) => id);
		expect(ids.length).toBeGreaterThan(2);
		expect(new Set(ids).size).toBe(ids.length);
		const names = [...document.querySelectorAll('ren-island b')];
		expect(names.map((it) => it.textContent)).toEqual(['ann', 'same']);
		expect(document.querySelectorAll('ren-island ren-island')).toHaveLength(0);
		expect((await ask('who=bob')).html).not.toContain('ann');
		const sheet = document.querySelector('link')!.getAttribute('href');
		expect(await (await fetch(url + sheet)).text()).toContain('body{margin:0}');
		expect((await ask('odd=set')).html).toContain('`data` is a Set');
		expect((await ask('odd=date')).html).toContain('`data` is a Date');
		expect((await ask('odd=nested')).html).toContain('`go` is a function');
		expect((await ask('who=ann')).html).toBe(html);
	} finally {
		running.kill();
		rmSync(outdir, { recursive: true });
	}
});

/** Builds a small app, given as its files. The last one is its entry. */
async function app(sources: Record<string, string>, options = {}) {
	const root = mkdtempSync(join(tmpdir(), 'ren-small-'));
	const bun = JSON.stringify(resolve('src/lib/bun/index.ts'));
	for (const [name, text] of Object.entries(sources))
		await Bun.write(join(root, name), text.replaceAll('RENUI', bun));
	symlinkSync(resolve('node_modules'), join(root, 'node_modules'));
	const outdir = join(root, 'out');
	const entry = join(root, Object.keys(sources).at(-1)!);
	const mine = (path: string) => path.startsWith(root);
	await build({ entry, outdir, own: mine, ...options });
	return {
		outdir,
		scripts: () =>
			globSync('_ren/*.js', { cwd: outdir })
				.map((it) => readFileSync(join(outdir, it), 'utf8'))
				.join('\n')
	};
}
const SHOW = `import { drawDocument } from RENUI;
import Page from './Page.svelte';
export const html = drawDocument(Page, {}, 'en');`;
const PAGE = `<script>import It from './It.island.svelte';</script><It />`;

test('islands of one name in two folders are two', async () => {
	const { outdir } = await app({
		'a/Box.island.svelte': `<script>let { a } = $props();</script><b>A {a}</b>`,
		'b/Box.island.svelte': `<script>let { b } = $props();</script><i>B {b}</i>`,
		'Page.svelte': `<script>
	import A from './a/Box.island.svelte';
	import B from './b/Box.island.svelte';
</script>
<A a="1" /><B b="2" />`,
		'show.ts': SHOW
	});
	const { html } = await import(join(outdir, 'show.js'));
	expect(documentOf(html).body.textContent!.trim()).toBe('A 1B 2');
	const sources = [...html.matchAll(/data-src="([^"]+)"/g)].map(([, it]) => it);
	expect(new Set(sources).size).toBe(2);
	for (const it of sources) expect(existsSync(join(outdir, it))).toBe(true);
});

test('the script of an island is one that its browsers can run', async () => {
	const { scripts } = await app({
		'tsconfig.json': `{ "compilerOptions": { "paths": { "$lib/*": ["./lib/*"], "svelte/store": ["./lib/ours.ts"] } }, "include": ["*.ts"] }`,
		'lib/tsconfig.json': `{ "compilerOptions": { "paths": { "@/*": ["./deep/*"] } }, "include": ["*.js"] }`,
		'lib/ours.ts': `export const ours = 'before a package';`,
		'lib/deep/far.ts': `export const far: string = 'far';`,
		'lib/log.ts': `const log = (it: unknown) => it;
import { far } from '@/far';
export class Log { far = far; @log say() { using end = { [Symbol.dispose]() {} }; return 'said'; } }`,
		'It.island.svelte': `<script lang="ts">
	import { Log } from '$lib/log';
	import { ours } from 'svelte/store';
	const it = new Log();
</script>
<button onclick={() => it.say()}>{ours}</button>`,
		'Page.svelte': PAGE,
		'show.ts': SHOW
	});
	const code = scripts();
	expect(code).toContain('said');
	expect(code).toContain('far');
	expect(code).toContain('before a package');
	expect(
		() => new Function(code.replaceAll('import.meta.url', '""'))
	).not.toThrow();
	expect(code).not.toMatch(/@\w+ say|using \w+=/);
});

test('an island that asks for what is not there stops the build', async () => {
	const sources = {
		'It.island.svelte': `<script>
	import value from 'nobody/has-this';
</script>
<button onclick={() => value()}>Go</button>`,
		'Page.svelte': PAGE,
		'show.ts': SHOW
	};
	const plugin: Bun.BunPlugin = {
		name: 'only-for-bun',
		setup(it) {
			it.onResolve({ filter: /^nobody/ }, ({ path }) => ({
				path,
				namespace: 'nobody'
			}));
			it.onLoad({ filter: /./, namespace: 'nobody' }, () => ({
				contents: 'export default () => 1',
				loader: 'js'
			}));
		}
	};
	await expect(app(sources, { plugins: [plugin] })).rejects.toThrow(
		/nobody\/has-this/
	);
	for (const external of ['nobody', 'nobody/*', '*/has-this']) {
		const { scripts } = await app(sources, {
			plugins: [plugin],
			external: [external]
		});
		expect(scripts()).toContain('nobody/has-this');
	}
});

test('a mistake in an island says where it is', async () => {
	const at = async (island: string, runes = '') =>
		Bun.inspect(
			await app({
				'runes.svelte.ts': runes,
				'It.island.svelte': island,
				'Page.svelte': PAGE,
				'show.ts': SHOW
			}).catch((it) => it)
		);
	expect(await at(`<script>\n\tlet a = 1;\n</script>\n<p>{a b}</p>`)).toMatch(
		/It\.island\.svelte:4:7 Expected token }/
	);
	expect(
		await at(
			`<script>import { it } from './runes.svelte';</script>{it.a}`,
			`// One\n\ninterface A {}\nexport const it = { a: $state(1) };`
		)
	).toMatch(/runes\.svelte\.ts:4:24 `\$state/);
});

test('files answer at their name, whatever its alphabet', async () => {
	const folder = mkdtempSync(join(tmpdir(), 'ren-files-'));
	await Bun.write(join(folder, 'año nuevo.txt'), 'x');
	const running = Bun.serve({ port: 0, routes: await serve(folder) });
	expect(
		(await fetch(new URL('/_ren/año nuevo.txt', running.url))).status
	).toBe(200);
	await running.stop(true);
	await Bun.write(join(folder, ':id.txt'), 'x');
	await expect(serve(folder)).rejects.toThrow('rename the file');
	rmSync(folder, { recursive: true });
});
