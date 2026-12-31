import { relative } from 'node:path';
import type { BunPlugin } from 'bun';
import { compile, compileModule as compileRunes } from 'svelte/compiler';
import { compileComponent } from './emit';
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
	/** Hears of the components that are useless without script. */
	onclient?: (path: string) => void;
	/** The module that stands for an island on the server. */
	island?: (path: string) => string;
	/** Code a component of a page ends with. */
	ending?: (path: string) => string;
}

/** Draws components without Svelte. For `Bun.build`, and for `Bun.plugin` in a test. */
export function pages({
	own = (path) => !path.includes('/node_modules/'),
	onstyles,
	onclient,
	island = (path) => {
		throw new Error(`${path} is an island, and those need \`build\``);
	},
	ending = () => ''
}: PagesOptions = {}): BunPlugin {
	return {
		name: 'ren-pages',
		setup(build) {
			build.onLoad({ filter: ISLAND }, ({ path }) => ({
				contents: island(path),
				loader: 'js'
			}));
			build.onLoad({ filter: SVELTE }, async ({ path }) => {
				const { code, css, client } = compileComponent(
					await Bun.file(path).text(),
					path,
					{ own: own(path), runtime: RUNTIME }
				);
				if (css) onstyles?.(path, css);
				if (client) onclient?.(path);
				return { contents: code + ending(path), loader: 'ts' };
			});
			build.onLoad({ filter: RUNES }, async ({ path }) => ({
				contents: compileModule(await Bun.file(path).text(), path),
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
export default (props) => render(Island, { props });`,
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
			// The bundler folds a constant within its module and not across them, so
			// the one that marks Svelte's checks for development goes in each.
			build.onLoad({ filter: /\/svelte\/src\/.*\.js$/ }, async ({ path }) => ({
				contents: (await Bun.file(path).text()).replace(
					/import \{([^}]+)\} from 'esm-env';/,
					(_, names: string) =>
						names
							.split(',')
							.map(
								(name) => `const ${name.trim()} = ${name.trim() === 'BROWSER'};`
							)
							.join('')
				),
				loader: 'js'
			}));
		}
	};
}
