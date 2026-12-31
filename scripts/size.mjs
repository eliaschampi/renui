// Re-measures the Lightweight Contract in README.md and fails over budget:
//   bun run package && bun run size
// Each cap is 1% above its 5.0.0 measurement with Bun 1.5.0, room for the spread
// between zlib builds. A release raises one only for growth that README.md names.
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

const dist = resolve('dist/src');
const named = (...names) =>
	`export { ${names.join(', ')} } from '@renui/svelte';`;

const CSS = [
	['Global CSS (`/styles`)', ['index.css'], 6_235],
	['Lean CSS (`tokens.base` + `base`)', ['tokens.base.css', 'base.css'], 4_750],
	['Without Svelte (`/styles/all.css`)', ['all.css'], 24_610]
];

const BUNDLES = [
	['Button', named('Button'), 2_520],
	['Divider', named('Divider'), 995],
	['Tooltip', named('Tooltip'), 1_870],
	['Dropdown', named('Dropdown', 'DropdownItem'), 4_780],
	['Select', named('Select'), 7_380],
	['Tabs', named('Tabs'), 3_750],
	['SegmentedControl', named('SegmentedControl'), 3_145],
	['ToggleGroup', named('ToggleGroup'), 3_270],
	['Skeleton', named('Skeleton'), 970],
	['Loading', named('Loading'), 1_100],
	['Calendar', named('Calendar'), 4_985],
	['DatePicker', named('DatePicker'), 9_335],
	['TimePicker', named('TimePicker'), 8_250],
	['Message', named('Message'), 1_520],
	['MessageList', named('MessageList'), 2_490],
	['App shell', named('AppShell', 'SidebarHeader', 'PageSidebar'), 11_590],
	['Toolbar', named('Toolbar'), 2_035],
	['Workspace', named('Workspace', 'WorkspacePanel', 'Toolbar'), 7_650],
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
		15_290
	],
	[
		'Storefront set',
		named('Button', 'Card', 'Image', 'Chip', 'Input', 'Icon', 'Divider'),
		9_200
	],
	['All exports', `export * from '@renui/svelte';`, 78_575]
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
