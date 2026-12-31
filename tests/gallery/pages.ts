// What a component may look like, one page for each.
import { globSync, readFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '../..');

/** The components that say they are useless without script. */
const clients = globSync('src/lib/components/**/*.svelte', { cwd: root })
	.filter((path) =>
		/export const client = true/.test(readFileSync(join(root, path), 'utf8'))
	)
	.map((path) => basename(path, '.svelte'));

/** `client` when it shows one of them, so nothing can draw it without script. */
export const PAGES = globSync('*.svelte', { cwd: here })
	.sort()
	.map((file) => {
		const path = join(here, file);
		const source = readFileSync(path, 'utf8');
		return {
			name: basename(file, '.svelte'),
			path,
			client: clients.some((it) => new RegExp(`<${it}\\b`).test(source))
		};
	});
