import { execFileSync, spawnSync } from 'node:child_process';
import {
	mkdirSync,
	mkdtempSync,
	readFileSync,
	rmSync,
	writeFileSync
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import manifest from '../package.json' with { type: 'json' };

// Vitest runs from the checkout root.
const CODEMOD = resolve('scripts/migrate-3.0.mjs');
const roots = [];

afterEach(() => {
	for (const root of roots.splice(0))
		rmSync(root, { recursive: true, force: true });
});

/** An app on 2.x that keeps the colors it had, unless `files` says otherwise. */
function createApp(files) {
	const root = mkdtempSync(join(tmpdir(), 'ren-migrate-'));
	roots.push(root);
	const all = {
		'package.json': '{ "dependencies": { "@renui/svelte": "^2.3.1" } }\n',
		'src/theme.css': `:root {
	--ren-brand-primary: oklch(54% 0.21 261);
	--ren-brand-secondary: oklch(54% 0.21 322);
	--ren-status-success: oklch(54% 0.121 158);
	--ren-status-info: oklch(54% 0.09 210);
}
`,
		...files
	};
	for (const [path, text] of Object.entries(all)) {
		mkdirSync(dirname(join(root, path)), { recursive: true });
		writeFileSync(join(root, path), text);
	}
	execFileSync('git', ['-C', root, 'init', '-q']);
	return {
		migrate: (...flags) =>
			spawnSync(process.execPath, [CODEMOD, root, ...flags], {
				encoding: 'utf8'
			}),
		read: (path) => readFileSync(join(root, path), 'utf8')
	};
}

/** One page of an app before and after; nothing is left to decide. */
function migrated(source, files = {}) {
	const app = createApp({ 'src/Page.svelte': source, ...files });
	const { status, stdout, stderr } = app.migrate('--write');
	expect(status, stdout + stderr).toBe(0);
	return app.read('src/Page.svelte');
}

describe('migrate-3.0', () => {
	it('gives components, types and props their names, and imports each once', () => {
		expect(
			migrated(`<script lang="ts">
	import {
		Button,
		InfoItem,
		PageHeader,
		Title
	} from '@renui/svelte';
	import type { InfoItemProps } from '@renui/svelte';

	const due: InfoItemProps = { label: 'Due' };
	const { subtitle } = $props();
</script>

<PageHeader title="Students" subtitle="12 active" iconColor="primary" size="lg" />
<Title title="Debts" {subtitle}></Title>
<InfoItem {...due} iconColor="warning" layout="inline" />
<Button variant="gradient" color="danger">Remove</Button>
`)
		).toBe(`<script lang="ts">
	import {
		Button,
		Fact,
		Heading
	} from '@renui/svelte';
	import type { FactProps } from '@renui/svelte';

	const due: FactProps = { label: 'Due' };
	const { subtitle } = $props();
</script>

<Heading level={1} title="Students" description="12 active" />
<Heading level={3} title="Debts" description={subtitle}></Heading>
<Fact {...due} color="warning" />
<Button variant="gradient" color="danger">Remove</Button>
`);
	});

	it('writes out a default that changed, and only once', () => {
		const app = createApp({
			'src/Page.svelte': `<script>
	import { Card, Chip } from '@renui/svelte';
</script>

<Chip>New</Chip>
<Chip size="sm">Small</Chip>
<Card title="Flush" />
<Card title="Spaced" spaced />
`
		});
		const expected = `<script>
	import { Card, Chip } from '@renui/svelte';
</script>

<Chip size="md">New</Chip>
<Chip>Small</Chip>
<Card spaced={false} title="Flush" />
<Card title="Spaced" />
`;
		expect(app.migrate('--write').status).toBe(0);
		expect(app.read('src/Page.svelte')).toBe(expected);
		expect(app.read('package.json')).toContain(
			`"@renui/svelte": "^${manifest.version}"`
		);

		const again = app.migrate('--write');
		expect(again.status, again.stdout).toBe(0);
		expect(again.stdout).toContain('checked');
		expect(app.read('src/Page.svelte')).toBe(expected);
	});

	it('turns three props of a working dialog into one', () => {
		expect(
			migrated(`<script>
	import { Dialog } from '@renui/svelte';
</script>

<Dialog bind:open persistent={saving} hideClose={saving} closeOnEscape={!saving} />
<Dialog bind:open persistent title="Draft" />
`)
		).toBe(`<script>
	import { Dialog } from '@renui/svelte';
</script>

<Dialog bind:open busy={saving} />
<Dialog bind:open persistent title="Draft" />
`);
	});

	it('keeps a draft apart from the work that hides its button', () => {
		expect(
			migrated(`<script>
	import { Dialog } from '@renui/svelte';
</script>

<Dialog persistent={draft || saving} hideClose={saving} closeOnEscape={!draft && !saving} />
<Dialog persistent hideClose={saving} />
<Dialog hideClose={saving} />
`)
		).toBe(`<script>
	import { Dialog } from '@renui/svelte';
</script>

<Dialog persistent={draft || saving} busy={saving} />
<Dialog persistent busy={saving} />
<Dialog busy={saving} />
`);
	});

	it('gives classes and tokens their successor, and drops what says nothing', () => {
		expect(
			migrated(`<script>
	import { Chip } from '@renui/svelte';
</script>

<p class="ren-margin--none">One</p>
<p class="ren-margin--none ren-text--sm">Two</p>
<div class={['ren-flex ren-margin--none ren-flex--between', wide && 'ren-stack']}>
	<Chip size="md">New</Chip>
</div>

<style>
	p { background: var(--ren-color-background); }
</style>
`)
		).toBe(`<script>
	import { Chip } from '@renui/svelte';
</script>

<p>One</p>
<p class="ren-text--sm">Two</p>
<div class={['ren-flex ren-justify--between', wide && 'ren-stack']}>
	<Chip size="md">New</Chip>
</div>

<style>
	p { background: var(--ren-color-canvas); }
</style>
`);
	});

	it('gives a control of the app the ground of a field', () => {
		expect(
			migrated(`<select></select>

<style>
	select {
		background: var(--ren-color-control-fill);
		border: 1px solid var(--ren-color-control-border);
	}
	select:hover { background: var(--ren-color-control-hover-fill); }
</style>
`)
		).toBe(`<select></select>

<style>
	select {
		background: var(--ren-color-surface-inset);
		border: 1px solid var(--ren-color-edge);
	}
	select:hover { background: var(--ren-color-background-secondary); }
</style>
`);
	});

	it('does not report in a dry run what it rewrites', () => {
		const app = createApp({
			'src/Page.svelte': `<p class="ren-margin--none">One</p>
<div class="ren-form-action-row ren-form-action-row--toolbar"></div>
`
		});
		const dry = app.migrate();
		expect(dry.stdout).not.toContain('RenUI has no class');
		expect(dry.status, dry.stdout).toBe(0);
		expect(app.migrate('--write').status).toBe(0);
		expect(app.read('src/Page.svelte')).toBe(`<p>One</p>
<div class="ren-field-row"></div>
`);
	});

	it('makes a list of a grid that holds facts only', () => {
		expect(
			migrated(`<script>
	import { Chip, InfoItem } from '@renui/svelte';
</script>

<div class="ren-grid ren-grid--columns-1">
	<InfoItem label="Due" />
	{#if paid}<InfoItem label="Paid" />{/if}
</div>
<div class="ren-grid">
	<InfoItem label="State" />
	<Chip size="md">Late</Chip>
</div>
`)
		).toBe(`<script>
	import { Chip, Fact, Facts } from '@renui/svelte';
</script>

<Facts min="100%">
	<Fact label="Due" />
	{#if paid}<Fact label="Paid" />{/if}
</Facts>
<div class="ren-grid">
	<Fact label="State" />
	<Chip size="md">Late</Chip>
</div>
`);
	});

	it('follows a module that passes RenUI on, and nothing else of that name', () => {
		const page = (from, name) => `<script>
	import { ${name} } from '${from}';
</script>

<${name} name="Ana" />
`;
		const app = createApp({
			'src/lib/components/index.ts': "export * from '@renui/svelte';\n",
			'src/Ours.svelte': page('$lib/components', 'UserInfo'),
			'src/Theirs.svelte': page('$lib/other', 'UserInfo')
		});
		expect(app.migrate('--write').status).toBe(0);
		expect(app.read('src/Ours.svelte')).toBe(page('$lib/components', 'Person'));
		expect(app.read('src/Theirs.svelte')).toBe(page('$lib/other', 'UserInfo'));
	});

	it('leaves a name of the file alone', () => {
		expect(
			migrated(`<script>
	import { Title } from '@renui/svelte';
	import Heading from './Heading.svelte';
</script>

<Heading />
<Title level={2} title="Debts" />
`)
		).toBe(`<script>
	import { Heading as RenHeading } from '@renui/svelte';
	import Heading from './Heading.svelte';
</script>

<Heading />
<RenHeading level={2} title="Debts" />
`);
	});

	it('says what only a person can decide, and where it is', () => {
		const app = createApp({
			'src/theme.css': '.a { color: var(--ren-easing-bounce); }\n',
			'src/Page.svelte': `<script>
	import { Banner, Dropdown, Navbar, PageSidebar, portal } from '@renui/svelte';
	import '@renui/svelte/styles/patterns.css';
</script>

<h2 class="ren-filter-summary__title">Today</h2>
<PageSidebar bind:mobileOpen {mobileTitle} />

<Dropdown>
	{#snippet trigger(props)}<a href="/" {...props}>Menu</a>{/snippet}
</Dropdown>
`
		});
		const { status, stdout } = app.migrate('--write');
		expect(status).toBe(1);
		for (const line of [
			'error: portal is gone',
			'src/Page.svelte:2',
			'error: the trigger of a Dropdown has to be a <button>, not <a>',
			'src/Page.svelte:10',
			'error: RenUI has no --ren-easing-bounce: use --ren-easing-spring',
			'error: Navbar is gone: AppShell draws the navigation',
			'error: RenUI does not export Banner',
			'error: RenUI has no styles/patterns.css: remove the import',
			'manual: PageSidebar: it lays out both columns',
			'manual: RenUI has no class ren-filter-summary__title: use <Card lit',
			'src/theme.css:1',
			'--ren-brand-primary: oklch(54% 0.21 261);'
		])
			expect(stdout).toContain(line);
		expect(app.read('src/Page.svelte')).toContain(
			'<PageSidebar bind:open={mobileOpen} title={mobileTitle} />'
		);
	});

	it('says what goes with a prop, a snippet or a role', () => {
		const app = createApp({
			'src/lib/components/index.ts': "export * from '@renui/svelte';\n",
			'src/Page.svelte': `<script>
	import {
		DateRangeFilter,
		DriveFileUploader,
		DriveSidebar,
		PageSidebar,
		SegmentedControl
	} from '$lib/components';

	const inDialog = (node) => node.closest('[role="dialog"]');
</script>

<DateRangeFilter bind:fromValue bind:toValue />
<SegmentedControl {options} iconOnly />
<DriveFileUploader onupload={upload} />
<PageSidebar>
	{#snippet drawer()}<DriveSidebar {menu} closable onclose={close} />{/snippet}
</PageSidebar>
`
		});
		const { status, stdout } = app.migrate('--write');
		expect(status).toBe(1);
		for (const line of [
			'error: DateRangeFilter is gone: use <DatePicker range',
			'manual: SegmentedControl iconOnly: leave out the `label` of its options',
			'src/Page.svelte:14',
			'manual: DriveFileUploader onupload: it gets `report(percent)`',
			'src/Page.svelte:15',
			'draws its own button and has no `drawer`',
			'manual: a Dialog is a native <dialog> with no role written: select `dialog`',
			'src/Page.svelte:10'
		])
			expect(stdout).toContain(line);
		expect(app.read('src/Page.svelte')).toContain('<DriveSidebar {menu} />');
	});

	it('stops at a utility that is gone and names what replaces it', () => {
		const app = createApp({
			'src/Page.svelte': '<p class="ren-padding--md ren-text--info">Due</p>\n'
		});
		const { status, stdout } = app.migrate();
		expect(status).toBe(1);
		for (const name of ['ren-padding--md', 'ren-text--info'])
			expect(stdout).toContain(
				`manual: RenUI has no class ${name}: write it in your own CSS`
			);
	});

	it('writes nothing in a dry run, or to an app it cannot place', () => {
		const source = `<script>
	import { Title } from '@renui/svelte';
</script>

<Title title="Debts" />
`;
		const pin = (range) =>
			`{ "dependencies": { "@renui/svelte": "${range}" } }\n`;
		const dry = createApp({ 'src/Page.svelte': source });
		expect(dry.migrate().stdout).toContain('dry run');
		expect(dry.read('src/Page.svelte')).toBe(source);

		for (const files of [
			{ 'package.json': pin('^1.2.0') },
			{ 'package.json': pin('^99.0.0') },
			{ 'package.json': '{}\n' },
			{ 'package.json': pin('^2.3.1'), 'web/package.json': pin('^3.0.0') }
		]) {
			const app = createApp({ 'src/Page.svelte': source, ...files });
			expect(app.migrate('--write').status).toBe(1);
			expect(app.read('src/Page.svelte')).toBe(source);
			expect(app.read('package.json')).toBe(files['package.json']);
		}
	});
});
