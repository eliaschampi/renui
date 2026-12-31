import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, join, relative, resolve } from 'node:path';
import type { BuildConfig, BuildOutput } from 'bun';
import { ISLAND as WAY_OUT } from './parse';
import type { Compiled } from './emit';
import { ISLAND, islands, pages, type PagesOptions } from './plugin';

export interface BuildOptions extends Pick<
	BuildConfig,
	'define' | 'external' | 'plugins'
> {
	/** The module that calls `Bun.serve` */
	entry: string;
	outdir: string;
	/** Where the server answers with the files of its pages @default '/_ren/' */
	base?: string;
	own?: PagesOptions['own'];
}

const RUNTIME = Bun.resolveSync('./runtime', import.meta.dir);
const isPackaged = (path: string): boolean => path.includes('/node_modules/');

/** A bundle by its modules: what each one asks for, and which are left in it. */
function read({ metafile, outputs }: BuildOutput) {
	const { inputs, outputs: files } = metafile!;
	const asks = new Map(
		Object.entries(inputs).map(([path, { imports }]) => [
			resolve(path),
			imports.filter(({ external }) => !external).map((it) => resolve(it.path))
		])
	);
	const left = new Set<string>();
	const entries = new Map<string, string>();
	for (const [file, { entryPoint, inputs: parts }] of Object.entries(files)) {
		for (const [path, { bytesInOutput }] of Object.entries(parts))
			if (bytesInOutput) left.add(resolve(path));
		const written = outputs.find(
			({ path }) => basename(path) === basename(file)
		);
		if (entryPoint) entries.set(resolve(entryPoint), written!.path);
	}
	return { asks, left, entries };
}

/**
 * Builds a server whose routes draw components: each page with one stylesheet,
 * each island with its script, and nothing of Svelte where there are none.
 */
export async function build(options: BuildOptions): Promise<void> {
	// Where the islands wait, drawn for the server, until it takes them in.
	const waiting = await mkdtemp(join(tmpdir(), 'ren-islands-'));
	try {
		await buildWith(waiting, options);
	} finally {
		await rm(waiting, { recursive: true, force: true });
	}
}

async function buildWith(
	waiting: string,
	{
		entry,
		outdir,
		base = '/_ren/',
		own = (path) => !isPackaged(path),
		plugins = [],
		...rest
	}: BuildOptions
): Promise<void> {
	const common = { ...rest, minify: true, metafile: true } as const;
	/** By the path of a component: its scoped styles, and what is built of it. */
	const compiled = new Map<string, Compiled>();
	const scoped = new Map<string, string>();
	const styles = new Map<string, string>();
	const scripts = new Map<string, string>();
	const drawings = new Map<string, string>();

	/** The components that no page may draw, and why, when the app wrote it. */
	const faults = new Map<string, string | undefined>();
	const onstyles = (path: string, css: string) => void scoped.set(path, css);
	const bundle = (path: string, to?: string) =>
		Bun.build({
			...common,
			target: 'bun',
			entrypoints: [path],
			outdir: to,
			plugins: [
				...plugins,
				pages({
					own,
					compiled,
					onstyles,
					onfault: (it, fault, client) =>
						void faults.set(it, client ? undefined : fault),
					island: (it) =>
						drawings.has(it)
							? `import render from ${JSON.stringify(drawings.get(it))};
import { island } from ${JSON.stringify(RUNTIME)};
const it = { src: ${JSON.stringify(scripts.get(it))}, render };
export default (props) => island(it, props);`
							: '',
					ending: (it) =>
						styles.has(it)
							? `\n$draw.styles = ${JSON.stringify(styles.get(it))};`
							: ''
				})
			]
		});

	/** The stylesheets under a module, each after the ones it builds on. */
	function sheetsOf(path: string, { asks, left }: ReturnType<typeof read>) {
		const sheets = new Set<string>();
		const seen = new Set<string>();
		const visit = (at: string) => {
			if (seen.has(at)) return;
			seen.add(at);
			for (const it of asks.get(at) ?? []) {
				if (!it.endsWith('.css')) visit(it);
				else if (left.has(at)) sheets.add(it);
			}
			if (left.has(at) && scoped.has(at)) sheets.add(at);
		};
		visit(path);
		return sheets;
	}

	/** Stops at what a page draws and could not keep, where the app wrote it. */
	async function refuse({ asks, left }: ReturnType<typeof read>) {
		for (const [it, fault] of faults) {
			if (!left.has(it)) continue;
			if (fault) throw new Error(fault);
			const tag = new RegExp(`<${basename(it, '.svelte')}\\b`);
			for (const path of asks.keys()) {
				if (!own(path) || !path.endsWith('.svelte')) continue;
				const source = (await Bun.file(path).text()).replace(
					/<!--.*?-->/gs,
					(comment) => comment.replace(/[^\n]/g, ' ')
				);
				const at = tag.exec(source)?.index;
				if (at === undefined) continue;
				const line = source.slice(0, at).split('\n').length;
				throw new Error(
					`${relative(process.cwd(), path)}:${line} <${basename(it, '.svelte')}> is useless without script, and a page sends none. Instead, ${WAY_OUT}.`
				);
			}
			throw new Error(
				`A page uses ${it}, which is useless without script. Instead, ${WAY_OUT}.`
			);
		}
	}

	// A page is a component that a module of the app asks for, and uses.
	const { asks, left } = read(await bundle(resolve(entry)));
	const found = [...asks.keys()].filter((path) => ISLAND.test(path));
	const drawn = new Set(
		[...asks].flatMap(([path, needs]) =>
			own(path) && !path.endsWith('.svelte')
				? needs.filter((it) => it.endsWith('.svelte') && left.has(it))
				: []
		)
	);

	const worn = new Map<string, Set<string>>();
	if (found.length) {
		const parts = { ...common, entrypoints: found, splitting: true };
		const [server, client] = (
			await Promise.all([
				Bun.build({
					...parts,
					target: 'bun',
					outdir: waiting,
					plugins: [...plugins, islands('server', onstyles)]
				}),
				Bun.build({
					...parts,
					target: 'browser',
					conditions: ['svelte', 'production'],
					outdir: join(outdir, base),
					naming: '[name]-[hash].[ext]',
					plugins: [...plugins, islands('client')]
				})
			])
		).map(read);
		for (const path of found) {
			drawings.set(path, server.entries.get(path)!);
			scripts.set(path, encodeURI(base + basename(client.entries.get(path)!)));
			worn.set(path, sheetsOf(path, server));
		}
	}

	await Promise.all(
		[...drawn].map(async (path) => {
			const page = read(await bundle(path));
			await refuse(page);
			const sheets = sheetsOf(path, page);
			for (const [island, its] of worn)
				if (page.asks.has(island)) for (const it of its) sheets.add(it);

			if (!sheets.size) return;
			const files: Record<string, string> = {};
			for (const it of sheets)
				files[`${it}.css`] = scoped.get(it) ?? (await Bun.file(it).text());
			const all = `${path}.all.css`;
			files[all] = Object.keys(files)
				.map((it) => `@import ${JSON.stringify(it)};`)
				.join('\n');
			const { outputs } = await Bun.build({
				entrypoints: [all],
				files,
				minify: true
			});
			const css = await outputs[0].text();
			const name = `${basename(path, '.svelte').replace(/\W/g, '')}-${Bun.hash(css).toString(36)}.css`;
			await Bun.write(join(outdir, base, name), css);
			styles.set(path, base + name);
		})
	);
	await bundle(resolve(entry), outdir);
}
