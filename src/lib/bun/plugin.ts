import type { BunPlugin } from 'bun';
import { type Compiled, compileComponent } from './emit';
import { ISLAND, RUNES } from './islands';
import { compileModule } from './script';

const RUNTIME = Bun.resolveSync('./runtime', import.meta.dir);
const SVELTE = /\.svelte$/;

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
