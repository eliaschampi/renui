import { dirname, join, relative } from 'node:path';
import type { BunPlugin } from 'bun';
import { compile, compileModule as compileRunes } from 'svelte/compiler';
import { type Compiled, compileComponent } from './emit';
import { compileModule } from './script';

const RUNTIME = Bun.resolveSync('./runtime', import.meta.dir);
export const ISLAND = /\.island\.svelte$/;
const SVELTE = /\.svelte$/;
const RUNES = /\.svelte\.[jt]s$/;

export interface PagesOptions {
	/** The app's own files, which may not count on script. @default all but packages */
	own?: (path: string) => boolean;
	/** Hears of the scoped styles of a component. */
	onstyles?: (path: string, css: string) => void;
	/** Hears of the components that no page may draw, and why. */
	onfault?: (path: string, fault: string, client: boolean) => void;
	/** The module that stands for an island on the server. */
	island?: (path: string) => string;
	/** Code a component of a page ends with. */
	ending?: (path: string) => string;
	/** Components by their path, for bundles that share them. */
	compiled?: Map<string, Compiled>;
}

/** Draws components without Svelte. For `Bun.build`, and for `Bun.plugin` in a test. */
export function pages({
	own = (path) => !path.includes('/node_modules/'),
	onstyles,
	onfault,
	island = (path) => {
		throw new Error(`${path} is an island, and those need \`build\``);
	},
	ending = () => '',
	compiled = new Map()
}: PagesOptions = {}): BunPlugin {
	return {
		name: 'ren-pages',
		setup(build) {
			build.onLoad({ filter: ISLAND }, ({ path }) => ({
				contents: island(path),
				loader: 'js'
			}));
			build.onLoad({ filter: SVELTE }, async ({ path }) => {
				let it = compiled.get(path);
				if (!it) {
					const source = await Bun.file(path).text();
					it = compileComponent(source, path, {
						own: own(path),
						runtime: RUNTIME
					});
					compiled.set(path, it);
				}
				const { code, css, client, fault } = it;
				if (css) onstyles?.(path, css);
				if (fault) onfault?.(path, fault, client);
				return { contents: code + ending(path), loader: 'ts' };
			});
			build.onLoad({ filter: RUNES }, async ({ path }) => ({
				contents: compileModule(await Bun.file(path).text(), path, RUNTIME),
				loader: 'ts'
			}));
			build.onLoad({ filter: /\.css$/ }, () => ({
				contents: '',
				loader: 'js'
			}));
			// What a component asks of Svelte, a page answers alone.
			build.onResolve({ filter: /^svelte(\/attachments)?$/ }, () => ({
				path: RUNTIME
			}));
		}
	};
}

const types = new Bun.Transpiler({ loader: 'ts', target: 'browser' });

/** An island apart from the module that starts it, which has its name. */
const INSIDE = '?inside';
const START = {
	server: `import { render } from 'svelte/server';
export default (props, idPrefix) => render(Island, { props, idPrefix });`,
	client: `import { hydrate } from 'svelte';
const src = new URL(import.meta.url).pathname;
for (const target of document.querySelectorAll('ren-island[data-src="' + src + '"]'))
	hydrate(Island, { target, props: JSON.parse(target.dataset.props) });`
};

/** Compiles islands with Svelte, for the server that draws them or the browser. */
export function islands(
	generate: 'server' | 'client',
	onstyles?: PagesOptions['onstyles']
): BunPlugin {
	return {
		name: 'ren-islands',
		setup(build) {
			build.onResolve({ filter: /\?inside$/ }, ({ path }) => ({ path }));
			// Within an island another one is a component like the rest.
			build.onResolve({ filter: ISLAND }, ({ path, importer }) => {
				if (!importer) return undefined;
				const from = dirname(importer.replace(INSIDE, ''));
				return { path: Bun.resolveSync(path, from) + INSIDE };
			});
			build.onLoad({ filter: ISLAND }, ({ path }) => ({
				contents: `import Island from ${JSON.stringify(path + INSIDE)};
${START[generate]}`,
				loader: 'js'
			}));
			build.onLoad({ filter: /\.svelte(\?inside)?$/ }, async (module) => {
				const path = module.path.replace(INSIDE, '');
				const { js, css } = compile(await Bun.file(path).text(), {
					filename: relative(process.cwd(), path),
					generate,
					css: 'external'
				});
				if (css) onstyles?.(path, css.code);
				return { contents: js.code, loader: 'js' };
			});
			build.onLoad({ filter: RUNES }, async ({ path }) => {
				const source = types.transformSync(await Bun.file(path).text());
				const { js } = compileRunes(source, { filename: path, generate });
				return { contents: js.code, loader: 'js' };
			});
			build.onLoad({ filter: /\.css$/ }, () => ({
				contents: '',
				loader: 'js'
			}));
			if (generate === 'server') return;
			// Svelte does not tell the bundler that a part of it nobody asks for may go.
			build.onResolve({ filter: /^\.\.?\// }, ({ path, importer }) =>
				/\/svelte\/src\/.*\.js$/.test(importer)
					? { path: join(dirname(importer), path), sideEffects: false }
					: undefined
			);
			// The bundler folds a constant within its module and not across them, and
			// only when it comes first. So the one that marks Svelte's checks for
			// development goes at the top of each.
			build.onLoad({ filter: /\/svelte\/src\/.*\.js$/ }, async ({ path }) => {
				let first = '';
				const code = (await Bun.file(path).text()).replace(
					/import \{([^}]+)\} from 'esm-env';/,
					(_, names: string) => {
						for (const name of names.split(',').map((it) => it.trim()))
							first += `const ${name} = ${name === 'BROWSER'};`;
						return '';
					}
				);
				return { contents: first + code, loader: 'js' };
			});
		}
	};
}
