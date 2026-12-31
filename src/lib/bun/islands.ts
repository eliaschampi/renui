import { dirname, relative } from 'node:path';
import type { BuildConfig, BunPlugin } from 'bun';
import { rolldown } from 'rolldown';
import { compile, compileModule } from 'svelte/compiler';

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

const types = new Bun.Transpiler({ loader: 'ts', target: 'browser' });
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
		const { js, css } = compile(await Bun.file(path).text(), {
			filename: relative(process.cwd(), path),
			generate,
			css: 'external'
		});
		return { code: js.code, css: css?.code };
	}
	if (RUNES.test(id)) {
		const source = types.transformSync(await Bun.file(path).text());
		return {
			code: compileModule(source, { filename: path, generate }).js.code
		};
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
		external,
		tsconfig: true,
		resolve: { conditionNames: ['svelte', 'browser', 'production', 'import'] },
		transform: { define },
		plugins: [
			{
				name: 'ren-islands',
				resolveId: resolveInside,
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
