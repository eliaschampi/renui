// Re-measures the Lightweight Contract in README.md and fails over budget:
//   pnpm run package && pnpm run size
// Each cap is 1% above its 4.0.0 measurement, room for the spread between Node
// and zlib builds. A release raises one only for growth that README.md names.
// Reference measurements use Node 22.23.3 (zlib 1.3.1).
// Fully minified Vite production ES bundles (Rolldown + Lightning CSS) with
// Svelte external; JavaScript and CSS gzip (level 9) separately, then sum.
import {
	mkdtempSync,
	readdirSync,
	readFileSync,
	rmSync,
	writeFileSync
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { build } from 'vite';

const dist = resolve('dist');
const named = (...names) =>
	`export { ${names.join(', ')} } from '@renui/svelte';`;

const CSS = [
	['Global CSS (`/styles`)', ['index.css'], 6_270],
	['Lean CSS (`tokens.base` + `base`)', ['tokens.base.css', 'base.css'], 4_780]
];

const BUNDLES = [
	['Button', named('Button'), 2_555],
	['Divider', named('Divider'), 975],
	['Tooltip', named('Tooltip'), 1_860],
	['Dropdown', named('Dropdown', 'DropdownItem'), 4_845],
	['Select', named('Select'), 7_475],
	['Tabs', named('Tabs'), 3_785],
	['SegmentedControl', named('SegmentedControl'), 3_125],
	['ToggleGroup', named('ToggleGroup'), 3_255],
	['Skeleton', named('Skeleton'), 995],
	['Loading', named('Loading'), 1_080],
	['Calendar', named('Calendar'), 5_035],
	['DatePicker', named('DatePicker'), 9_470],
	['TimePicker', named('TimePicker'), 8_345],
	['Message', named('Message'), 1_525],
	['MessageList', named('MessageList'), 2_475],
	['App shell', named('AppShell', 'SidebarHeader', 'PageSidebar'), 11_925],
	['Toolbar', named('Toolbar'), 2_070],
	['Workspace', named('Workspace', 'WorkspacePanel', 'Toolbar'), 7_860],
	[
		'Form and table set',
		named(
			'Switch',
			'Radio',
			'Textarea',
			'Checkbox',
			'SegmentedControl',
			'Input',
			'Table'
		),
		15_705
	],
	[
		'Storefront set',
		named('Button', 'Card', 'Image', 'Chip', 'Input', 'Icon', 'Divider'),
		9_530
	],
	['All exports', `export * from '@renui/svelte';`, 81_645]
];

const gzip = (path) => gzipSync(readFileSync(path), { level: 9 }).length;

async function bundle(source) {
	const root = mkdtempSync(join(tmpdir(), 'ren-size-'));
	const input = join(root, 'entry.js');
	const outDir = join(root, 'out');
	writeFileSync(input, source);
	await build({
		root,
		configFile: false,
		logLevel: 'silent',
		plugins: [svelte({ configFile: false })],
		resolve: {
			alias: { '@renui/svelte': join(dist, 'index.js') },
			conditions: ['svelte', 'browser', 'production', 'module', 'import']
		},
		build: {
			outDir,
			minify: true,
			cssMinify: 'lightningcss',
			cssCodeSplit: false,
			rollupOptions: {
				input,
				preserveEntrySignatures: 'strict',
				output: { format: 'es', entryFileNames: 'bundle.js' },
				external: (id) => id === 'svelte' || id.startsWith('svelte/')
			}
		}
	});
	const sizes = { js: 0, css: 0 };
	for (const { name, parentPath } of readdirSync(outDir, {
		recursive: true,
		withFileTypes: true
	})) {
		if (name.endsWith('.js')) sizes.js += gzip(join(parentPath, name));
		if (name.endsWith('.css')) sizes.css += gzip(join(parentPath, name));
	}
	rmSync(root, { recursive: true, force: true });
	return sizes;
}

const number = (value) => value.toLocaleString('en-US').padStart(8);
let over = 0;

function report(name, total, budget) {
	const exceeded = total > budget;
	if (exceeded) over++;
	const limit = budget === Infinity ? '' : ` / ${number(budget)}`;
	console.log(
		`${exceeded ? '✗' : ' '} ${name.padEnd(36)}${number(total)}${limit}`
	);
}

for (const [name, files, budget] of CSS) {
	const imports = files.map(
		(file) => `import ${JSON.stringify(join(dist, 'styles', file))};`
	);
	report(name, (await bundle(imports.join('\n'))).css, budget);
}

for (const [name, source, budget] of BUNDLES) {
	const { js, css } = await bundle(source);
	report(name, js + css, budget);
}

if (over) {
	console.error(`\n${over} surface(s) over budget.`);
	process.exit(1);
}
