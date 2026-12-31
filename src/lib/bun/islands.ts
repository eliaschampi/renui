import { SourceMap, type SourceMapPayload } from 'node:module';
import { dirname, isAbsolute, relative } from 'node:path';
import type { BuildConfig, BunPlugin } from 'bun';
import { rolldown } from 'rolldown';
import { transformSync } from 'rolldown/utils';
import { compile, compileModule, type CompileError } from 'svelte/compiler';

export const ISLAND = /\.island\.svelte$/;
export const RUNES = /\.svelte\.[jt]s$/;
/** An island apart from the module that starts it, which has its name. */
const INSIDE = '?inside';
const COMPONENT = /\.svelte(\?inside)?$/;
const START = {
	server: `import { render } from 'svelte/server';
export default (props, idPrefix) => render(Island, { props, idPrefix });`,
	client: `import { hydrate } from 'svelte';
const src = new URL(import.meta.url).pathname;
for (const target of document.querySelectorAll('ren-island[data-src="' + src + '"]'))
	hydrate(Island, { target, props: JSON.parse(target.dataset.props) });`
};
type Side = keyof typeof START;

/** Within an island another one is a component like the rest. */
function resolveInside(path: string, importer?: string): string | undefined {
	if (path.endsWith(INSIDE)) return path;
	if (!importer || !ISLAND.test(path)) return undefined;
	const from = dirname(importer.replace(INSIDE, ''));
	return Bun.resolveSync(path, from) + INSIDE;
}

/** Has Svelte compile a source, and says where in it a mistake is. */
function compiling<T>(path: string, run: () => T, map?: SourceMap): T {
	try {
		return run();
	} catch (error) {
		const { message, start } = error as CompileError;
		if (!start) throw error;
		const from = map?.findEntry(start.line - 1, start.column);
		const [line, column] =
			from && 'originalLine' in from
				? [from.originalLine + 1, from.originalColumn]
				: [start.line, start.column];
		const place = `${relative(process.cwd(), path)}:${line}:${column + 1}`;
		throw new Error(`${place} ${message}`, { cause: error });
	}
}

/** What a file of an island is for one of its sides, when Svelte has a say. */
async function compileFor(
	generate: Side,
	id: string
): Promise<{ code: string; css?: string } | undefined> {
	if (ISLAND.test(id))
		return {
			code: `import Island from ${JSON.stringify(id + INSIDE)};\n${START[generate]}`
		};
	const path = id.replace(INSIDE, '');
	if (COMPONENT.test(id)) {
		const source = await Bun.file(path).text();
		const filename = relative(process.cwd(), path);
		const { js, css } = compiling(path, () =>
			compile(source, { filename, generate, css: 'external' })
		);
		return { code: js.code, css: css?.code };
	}
	if (RUNES.test(id)) {
		const source = await Bun.file(path).text();
		// Svelte reads no types in a module.
		const { code, map, errors } = transformSync(path, source, {
			target: 'esnext',
			sourcemap: true
		});
		if (errors.length) throw errors[0];
		return compiling(
			path,
			() => compileModule(code, { filename: path, generate }).js,
			new SourceMap(map as unknown as SourceMapPayload)
		);
	}
	return id.endsWith('.css') ? { code: '' } : undefined;
}

/** Islands as Svelte draws them on the server. */
export function islands(
	onstyles?: (path: string, css: string) => void
): BunPlugin {
	return {
		name: 'ren-islands',
		setup(build) {
			build.onResolve(
				{ filter: /\.island\.svelte(\?inside)?$/ },
				({ path, importer }) => {
					const inside = resolveInside(path, importer);
					return inside ? { path: inside } : undefined;
				}
			);
			build.onLoad(
				{ filter: /(\.svelte(\?inside|\.[jt]s)?|\.css)$/ },
				async ({ path }) => {
					const { code, css } = (await compileFor('server', path))!;
					if (css) onstyles?.(path.replace(INSIDE, ''), css);
					return { contents: code, loader: 'js' };
				}
			);
		}
	};
}

/** The engines of the library, as in the README. */
const BROWSERS = ['chrome131', 'firefox147', 'safari26'];

/** A file of the app by the short name that its `tsconfig.json` gives it. */
function resolvePaths(path: string, importer: string): string | undefined {
	try {
		const file = Bun.resolveSync(path, dirname(importer));
		return isAbsolute(file) && !file.includes('/node_modules/')
			? file
			: undefined;
	} catch {
		return undefined;
	}
}

/** Whether `Bun.build` would leave an import as it is: `*` stands for any text. */
const isOneOf =
	(names: string[] = []) =>
	(path: string): boolean =>
		names.some((name) => {
			const [start, end] = name.split('*');
			return end === undefined
				? path === name || path.startsWith(`${name}/`)
				: path.startsWith(start) && path.endsWith(end);
		});

/**
 * Writes the scripts that take islands up in the browser, and tells the file of
 * each. Bun leaves in them what Svelte has for apps that ask for more, and
 * Rolldown, which Vite builds with, does not.
 */
export async function writeScripts(
	paths: string[],
	dir: string,
	{ define, external }: Pick<BuildConfig, 'define' | 'external'>
): Promise<Map<string, string>> {
	const bundle = await rolldown({
		input: paths,
		platform: 'browser',
		external: isOneOf(external),
		tsconfig: true,
		resolve: { conditionNames: ['svelte', 'browser', 'production'] },
		transform: { define, target: BROWSERS },
		// A script that asks for what is not there would never start.
		onLog(level, log, handle) {
			handle(log.code === 'UNRESOLVED_IMPORT' ? 'error' : level, log);
		},
		plugins: [
			{
				name: 'ren-islands',
				async resolveId(path, importer) {
					const inside = resolveInside(path, importer);
					if (inside || !importer || /^[./]/.test(path)) return inside;
					// It reads the paths of the files a tsconfig names, never a `.svelte`.
					if (await this.resolve(path, importer, { skipSelf: true })) return;
					return resolvePaths(path, importer);
				},
				async load(id) {
					const it = await compileFor('client', id);
					return it && { code: it.code, moduleType: 'js' };
				}
			}
		]
	});
	try {
		const { output } = await bundle.write({
			dir,
			minify: true,
			entryFileNames: '[name]-[hash].js',
			chunkFileNames: '[name]-[hash].js'
		});
		return new Map(
			output.flatMap((it) =>
				it.type === 'chunk' && it.facadeModuleId
					? [[it.facadeModuleId, it.fileName] as const]
					: []
			)
		);
	} finally {
		await bundle.close();
	}
}
