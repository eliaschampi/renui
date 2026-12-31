// Every stylesheet in one file, for a page without Svelte:
//   bun scripts/all-css.mjs     writes dist/src/styles/all.css
import { globSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/** The stylesheets under `root` as one, without comments or indentation. */
export function allCss(root) {
	const sheets = globSync('{styles,components/**}/*.css', {
		cwd: root,
		exclude: ['styles/all.css']
	})
		.sort()
		.map((path) => readFileSync(join(root, path), 'utf8'))
		// index.css and core.css only import others.
		.filter((css) => !css.includes('@import'));
	const [order] = /^@layer [^{]+?;\n/m.exec(sheets[0]);
	const rules = sheets.map((css) => css.replace(order, '')).join('');
	return order + rules.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n\s*/g, '\n');
}

if (import.meta.main)
	writeFileSync('dist/src/styles/all.css', allCss('dist/src'));
