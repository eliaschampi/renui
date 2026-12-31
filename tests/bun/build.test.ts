import { afterAll, beforeAll, expect, test } from 'bun:test';
import { globSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { build } from '../../src/lib/bun/build';
import { documentOf } from './draw';

const work = mkdtempSync(join(tmpdir(), 'ren-shop-'));
const own = (path: string) => path.startsWith(resolve('tests'));
let url: string;
let server: Bun.Subprocess<'ignore', 'pipe', 'inherit'>;

beforeAll(async () => {
	await build({ entry: 'tests/shop/server.ts', outdir: work, own });
	server = Bun.spawn(['bun', join(work, 'server.js')], {
		env: { ...process.env, NODE_ENV: 'production' },
		stdout: 'pipe'
	});
	const { value } = await server.stdout.getReader().read();
	url = `http://localhost:${new TextDecoder().decode(value).trim()}`;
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
	expect((await ask('br', { 'if-none-match': etag })).status).toBe(304);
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
	await Bun.write(at('page.ts'), `import Page from './Page.svelte';\nPage;`);
	expect(
		build({
			entry: at('page.ts'),
			outdir: at('out'),
			own: (path) => path.startsWith(work)
		})
	).rejects.toThrow(
		/Page\.svelte:4 <Tabs> is useless without script, and a page sends none\. Instead, move it/
	);
});
