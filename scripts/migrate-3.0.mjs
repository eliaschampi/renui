#!/usr/bin/env bun
// RenUI 2.x → 3.0 in an app; docs/UPGRADE.md tells the reasons.
//   bun scripts/migrate-3.0.mjs <app-dir>           dry run: every change and problem
//   bun scripts/migrate-3.0.mjs <app-dir> --write   rewrite the files
//   bun scripts/migrate-3.0.mjs <app-dir> --list    also name each file and place
// Run it from a RenUI checkout, whose source says which names exist. Rules that
// turn a default around can run only once, so the release the app pins decides:
// an app on 2.x is migrated, a later one is only checked. Exits 1 while something
// needs a decision.
import { execFileSync } from 'node:child_process';
import {
	existsSync,
	readdirSync,
	readFileSync,
	statSync,
	writeFileSync
} from 'node:fs';
import { join, posix, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'svelte/compiler';
import manifest from '../package.json' with { type: 'json' };

const { name: PACKAGE, version: VERSION } = manifest;
const LIB = fileURLToPath(new URL('../src/lib/', import.meta.url));

/** Exports that have another name. */
const NAMES = {
	PageHeader: 'Heading',
	Title: 'Heading',
	InfoItem: 'Fact',
	UserInfo: 'Person',
	IconBadge: 'IconTile',
	DashboardSection: 'Card',
	QuickAccessCard: 'Card',
	PageHeaderProps: 'HeadingProps',
	TitleProps: 'HeadingProps',
	TitleLevel: 'HeadingLevel',
	TitleSize: 'RenDisplaySize',
	TitleColor: 'RenColor',
	InfoItemProps: 'FactProps',
	InfoItemColor: 'RenColor',
	UserInfoProps: 'PersonProps',
	IconBadgeProps: 'IconTileProps',
	DashboardSectionProps: 'CardProps',
	QuickAccessCardProps: 'CardProps',
	EmptyStateColor: 'RenColor'
};

const SHELL = 'AppShell draws the navigation and the bar from your data';

/** Exports without a successor. */
const GONE = {
	Sidebar: SHELL,
	SidebarItem: SHELL,
	Navbar: SHELL,
	SidebarProps: SHELL,
	SidebarItemProps: SHELL,
	NavbarProps: SHELL,
	// Gone since 2.2, which an app on an older lock has not seen yet.
	DateRangeFilter: 'use <DatePicker range bind:start bind:end>',
	DateRangeFilterProps: 'use DatePickerProps',
	portal: 'a popover or a <dialog> lies above the page without moving in it',
	InfoItemLayout: 'a Fact has one layout'
};

const TITLE = { subtitle: 'description', iconColor: 'color', color: null };

/** What hides the button of a dialog is its work, when `persistent` is not. */
const worksApart = (written) =>
	written('hideClose') && written('hideClose') !== written('persistent');

/**
 * Props by component, as 2.x names both. `to` renames a prop, or drops one that
 * does nothing now; `was` writes out a default that changed; `now` lists values
 * that became the default; `also` is what is left to do by hand, and `ask` what
 * a prop leaves to do.
 */
const PROPS = {
	PageHeader: {
		to: TITLE,
		was: { level: '{1}' },
		now: { size: ['lg', 'xl'], iconColor: ['primary'] }
	},
	Title: {
		to: TITLE,
		was: { level: '{3}' },
		now: { iconColor: ['primary'] }
	},
	InfoItem: {
		to: { iconColor: 'color', layout: null },
		now: { iconColor: ['primary'] }
	},
	UserInfo: {},
	IconBadge: {},
	DashboardSection: {
		to: { subtitle: 'description', titleColor: null },
		now: { spaced: [true] }
	},
	QuickAccessCard: { to: { hoverable: null } },
	Card: {
		to: { subtitle: 'description', hoverable: null, clickable: null },
		was: { spaced: '{false}' },
		now: { spaced: [true] }
	},
	StatCard: { to: { subtitle: 'description', hoverable: null } },
	Chip: { was: { size: '"md"' }, now: { size: ['sm'] } },
	EmptyState: { to: { iconColor: 'color' }, now: { iconColor: ['muted'] } },
	SegmentedControl: {
		to: { iconOnly: null },
		ask: {
			iconOnly:
				'leave out the `label` of its options and give each an `ariaLabel`'
		}
	},
	Dialog: {
		to: {
			scrollable: null,
			// What held a dialog while it worked took three props; `busy` is one.
			persistent: (literal, written) =>
				literal === undefined && !worksApart(written) ? 'busy' : 'persistent',
			hideClose: (literal, written) => (worksApart(written) ? 'busy' : null),
			closeOnEscape: null,
			closeLabel: null
		}
	},
	PageSidebar: {
		to: {
			mobileOpen: 'open',
			mobileTitle: 'title',
			mobileAriaLabel: null,
			hideMobileHeader: null,
			variant: null,
			class: null,
			onclose: null
		},
		also: 'it lays out both columns, draws its own button and has no `drawer`: the filters go in `sidebar` and the page inside'
	},
	DriveSidebar: { to: { closable: null, onclose: null } },
	DriveFileUploader: {
		ask: {
			onupload:
				'it gets `report(percent)` after the file, where a second parameter of yours would take it'
		}
	},
	Progress: { to: { striped: null } },
	SidebarHeader: {
		to: {
			userName: 'name',
			userMeta: 'description',
			avatarSrc: 'src',
			avatarText: null,
			coverSrc: 'cover',
			coverAlt: null,
			collapsed: null
		}
	}
};

/** Tokens with a one-to-one successor; only their uses are rewritten. */
const TOKENS = {
	'--ren-border-width-base': '--ren-border-width-thin',
	'--ren-color-background': '--ren-color-canvas',
	'--ren-color-control-border': '--ren-color-edge',
	'--ren-color-control-fill': '--ren-color-surface-inset',
	'--ren-color-control-hover-fill': '--ren-color-background-secondary',
	'--ren-color-placeholder': '--ren-color-text-muted',
	'--ren-color-surface-card': '--ren-color-surface',
	'--ren-color-surface-overlay': '--ren-color-surface-raised',
	'--ren-easing-out': '--ren-easing-default',
	'--ren-page-sidebar-drawer-width': '--ren-sidebar-width-mobile',
	'--ren-scroll-well-bg': '--ren-color-surface-inset',
	'--ren-space-xxl': '--ren-space-2xl',
	'--ren-transition-colors': '--ren-transition-control'
};

/** Classes with a successor; `null` when there is nothing left to say. */
const CLASSES = {
	'ren-auth-card': null,
	'ren-bg--control': 'ren-bg--surface',
	'ren-border--light': null,
	'ren-centered-card--md': null,
	'ren-dashboard-analytics-grid': 'ren-grid ren-grid--aside',
	'ren-dashboard-overview-grid': 'ren-grid ren-grid--aside',
	'ren-flex--between': 'ren-justify--between',
	'ren-form-action-row': 'ren-field-row',
	'ren-form-action-row--toolbar': null,
	'ren-grid--identity-split': 'ren-grid--columns-2-lg',
	'ren-inline-filters': 'ren-field-row',
	'ren-inline-filters--compact': null,
	'ren-margin--none': null,
	'ren-text--secondary': 'ren-text--muted'
};

const OWN = 'write it in your own CSS, with the token it used';
const FOCUS =
	'remove the rule: the keyboard gets one outline everywhere, and outline-offset moves it';
const ROWS = 'use List and ListItem';
const SIDE =
	'PageSidebar draws its columns, its button and its drawer; an aside that is no drawer goes in a ren-grid ren-grid--aside';

/**
 * What to do about a name RenUI no longer has. A class stands for its parts and
 * variants too, and a name that ends in a dash for all that start with it.
 */
const HINTS = {
	'--ren-accent-lightness':
		'an accent is measured, not set: give --ren-brand-primary its own lightness',
	'--ren-accent-chroma-max': 'an accent keeps the chroma of its seed',
	'--ren-card-surface-shadow': 'set --ren-surface-shadow',
	'--ren-color-surface-card-hover': 'use --ren-color-hover',
	'--ren-color-background-hover': 'use --ren-color-hover',
	'--ren-color-border-interactive': 'use --ren-color-border-strong',
	'--ren-control-focus-shadow': FOCUS,
	'--ren-easing-bounce': 'use --ren-easing-spring',
	'--ren-elevation-rim': 'leave it out of the shadow, which it voids',
	'--ren-focus-ring': FOCUS,
	'--ren-focus-ring-offset': FOCUS,
	'--ren-layout-sidebar-min-width': SIDE,
	'--ren-page-sidebar-list-max-height': 'use the maxHeight of List',
	'--ren-radius-none': 'write 0',
	'--ren-z-':
		'what opens over the page is in the top layer, above every number: count your own from 1',
	'ren-auth-mark': 'the picture is enough',
	'ren-brand-logo-wordmark': 'keep the rule in your app',
	'ren-card--ambient': 'use <Card lit>',
	'ren-container--ultrawide':
		'remove it: the shell and ren-container are bounded',
	'ren-dashboard-layout': SHELL,
	'ren-filter-summary':
		'use <Card lit eyebrow title description>, with its chips in `actions`',
	'ren-field-label':
		'a field has its name inside; where none fits, give it an aria-label',
	'ren-form-action-row__': 'remove it: a field in a ren-field-row sizes itself',
	'ren-inline-filters__': 'remove it: a field in a ren-field-row sizes itself',
	'ren-item-list': ROWS,
	'ren-item-row': ROWS,
	'ren-layout--': SIDE,
	'ren-list-item--stack-actions': 'remove it: actions wrap by themselves',
	'ren-metric-rank-list': ROWS,
	'ren-metric-rank-row': ROWS,
	'ren-mobile-overlay': SHELL,
	'ren-navbar': SHELL,
	'ren-navbar-branch': 'remove it: a Chip shortens its own text',
	'ren-navbar-user-dropdown': 'remove it: a menu is as wide as it needs',
	'ren-page-sidebar__label': 'use <Fieldset legend>, or a ListHeader',
	'ren-page-sidebar__mobile-trigger':
		'PageSidebar draws this button; to keep yours, give the side an `id`, and the button `popovertarget` and the class ren-page-sidebar__open',
	'ren-page-sidebar__radio-group':
		'use <Fieldset legend>, and in it a ren-radio-option-list of <Radio option>',
	'ren-page-sidebar__section':
		'use <Fieldset legend>, or a List with its header',
	'ren-page-sidebar-layout': SIDE,
	'ren-page-sidebar__': SIDE,
	'ren-person-cell': 'use <Person>, or <small> for the detail of a cell',
	'ren-placeholder-tile': 'use an IconTile',
	'ren-result-list': ROWS,
	'ren-search-panel': 'use <Card title description>',
	'ren-section-toolbar': 'use <Heading level={2} title description>',
	'ren-selected-panel': 'use a Card',
	'ren-sidebar-': SHELL,
	'ren-toolbar-field':
		'remove it: a field sizes itself in a ren-field-row and in `actions`',
	'ren-total-box': 'use the tfoot of the Table',
	'ren-bg--glass': 'use ren-bg--surface: every surface is opaque',
	'ren-bg--transparent': OWN,
	'ren-flex--gap-xl': OWN,
	'ren-margin-bottom--lg': OWN,
	'ren-margin-bottom--sm': OWN,
	'ren-margin-bottom--xs': OWN,
	'ren-max-w--lg': OWN,
	'ren-opacity--80': OWN,
	'ren-padding--lg': OWN,
	'ren-padding--md': OWN,
	'ren-padding-x--2xs': OWN,
	'ren-padding-x--md': OWN,
	'ren-position--bottom-right': OWN,
	'ren-text--info': OWN,
	'ren-text-clamp--3': OWN,
	'ren-z--dropdown': OWN
};
const hint = (name) => {
	const key = [
		name,
		...Object.keys(HINTS).filter(
			(key) =>
				name.startsWith(`${key}__`) ||
				name.startsWith(`${key}--`) ||
				(/[-_]$/.test(key) && name.startsWith(key))
		)
	].find((key) => key in HINTS);
	return key ? `: ${HINTS[key]}` : '';
};

/** Seeds of 2.x whose default is another color now. */
const SEEDS = {
	'--ren-brand-primary': 'oklch(54% 0.21 261)',
	'--ren-brand-secondary': 'oklch(54% 0.21 322)',
	'--ren-status-success': 'oklch(54% 0.121 158)',
	'--ren-status-info': 'oklch(54% 0.09 210)'
};

const TOKEN = /--ren-[\w-]+/g;
const CLASS = /(?<![\w-])ren-[\w-]+/g;
const PIN = /("@renui\/svelte":\s*")([^"]*)(")/g;
const SHEET = /@renui\/svelte\/styles\/([\w.-]+\.css)/g;
const BARREL = /export\s*\*\s*from\s*['"]@renui\/svelte['"]/;

const [target, ...flags] = process.argv.slice(2);
if (!target) {
	console.error(
		'usage: bun scripts/migrate-3.0.mjs <app-dir> [--write] [--list]'
	);
	process.exit(1);
}
const root = resolve(target);
const write = flags.includes('--write');
const list = flags.includes('--list');

// What RenUI has -------------------------------------------------------------

/** Every name in RenUI's own source, minus the open ends of built ones. */
function namesIn(pattern) {
	const names = new Set();
	for (const path of readdirSync(LIB, { recursive: true })) {
		if (!/\.(css|svelte|ts)$/.test(path)) continue;
		for (const [name] of readFileSync(join(LIB, path), 'utf8').matchAll(
			pattern
		))
			if (!name.endsWith('-')) names.add(name);
	}
	return names;
}
const known = { tokens: namesIn(TOKEN), classes: namesIn(CLASS) };
const isKnown = (names, name) =>
	name.endsWith('-')
		? [...names].some((entry) => entry.startsWith(name))
		: names.has(name);

// The tables above are held to the same source.
const exported = readFileSync(join(LIB, 'index.ts'), 'utf8');
const isExported = (name) => new RegExp(`\\b${name}\\b`).test(exported);
for (const name of Object.values(NAMES))
	if (!isExported(name)) throw new Error(`RenUI does not export ${name}`);
for (const name of [...Object.values(TOKENS), ...Object.keys(SEEDS)])
	if (!known.tokens.has(name)) throw new Error(`RenUI has no ${name}`);
for (const name of Object.values(CLASSES).flatMap(
	(next) => next?.split(' ') ?? []
))
	if (!known.classes.has(name)) throw new Error(`RenUI has no .${name}`);

// What the app has -----------------------------------------------------------

const files = execFileSync(
	'git',
	['-C', root, 'ls-files', '-z', '-co', '--exclude-standard'],
	{ encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }
)
	.split('\0')
	.filter((file) =>
		/(?:\.(?:svelte|css|html|[cm]?[jt]s)|package\.json)$/.test(file)
	)
	.filter((file) =>
		statSync(join(root, file), { throwIfNoEntry: false })?.isFile()
	);
const sources = new Map(
	files.map((file) => [file, readFileSync(join(root, file), 'utf8')])
);

const pins = files
	.filter((file) => posix.basename(file) === 'package.json')
	.flatMap((file) =>
		[...sources.get(file).matchAll(PIN)].map(([, , range]) => ({ file, range }))
	);
const majors = new Set(
	pins.map(({ range }) => parseInt(range.replace(/^[\^~]/, ''), 10))
);
const [major] = majors;
const latest = parseInt(VERSION, 10);
if (majors.size !== 1 || !(major >= 2 && major <= latest)) {
	for (const { file, range } of pins)
		console.error(`error: ${file} pins ${PACKAGE} ${range}`);
	console.error(
		pins.length
			? `  This needs one app, from 2.x to ${latest}.x. An older one goes to 2.3.1 first, with scripts/migrate-2.0.mjs at tag v2.3.1.`
			: `error: no package.json here pins ${PACKAGE}`
	);
	process.exit(1);
}
const migrating = major === 2;

/** Modules that pass on everything RenUI exports, such as `$lib/components`. */
const moduleOf = (path) => path.replace(/(?:\/index)?(?:\.[cm]?[jt]s)?$/, '');
const barrels = files
	.filter((file) => BARREL.test(sources.get(file)))
	.map(moduleOf);
function isLibrary(source, file) {
	if (source === PACKAGE) return true;
	const path = source.startsWith('$lib/')
		? `src/lib/${source.slice(5)}`
		: source.startsWith('.') && posix.join(posix.dirname(file), source);
	return Boolean(
		path &&
		barrels.some((barrel) => `/${barrel}`.endsWith(`/${moduleOf(path)}`))
	);
}

/** Whether anything in a file comes from RenUI; the others are not parsed. */
const takesFromLibrary = (file, source) =>
	[...source.matchAll(/\bfrom\s*(['"])([^'"\n]+)\1/g)].some(([, , from]) =>
		isLibrary(from, file)
	);

// The report -----------------------------------------------------------------

const found = { error: new Map(), manual: new Map(), info: new Map() };
/** The same message from several places is one line. */
function note(level, message, place) {
	if (!found[level].has(message)) found[level].set(message, []);
	const places = found[level].get(message);
	if (place && !places.includes(place)) places.push(place);
}
const placeIn = (file, text, index) =>
	`${file}:${text.slice(0, index).split('\n').length}`;

// The syntax tree ------------------------------------------------------------

const MODULE = '<script module lang="ts">';
/** Svelte reads the script of a component, so it reads a module as well. */
const read = (file, source) =>
	file.endsWith('.svelte')
		? { offset: 0, ast: parse(source, { modern: true }) }
		: {
				offset: MODULE.length,
				ast: parse(`${MODULE}${source}</script>`, { modern: true })
			};

function walk(node, visit, parent) {
	if (!node || typeof node !== 'object') return;
	if (Array.isArray(node)) {
		for (const child of node) walk(child, visit, parent);
		return;
	}
	if (node.type) visit(node, parent);
	for (const child of Object.values(node))
		walk(child, visit, node.type ? node : parent);
}

/** The value of an attribute when it is written there, not computed. */
function literalOf({ value }) {
	if (value === true) return true;
	if (Array.isArray(value))
		return value.length === 1 && value[0].type === 'Text'
			? value[0].data
			: undefined;
	return value?.expression?.type === 'Literal'
		? value.expression.value
		: undefined;
}

/** Whether an identifier stands for a thing, not for a property called so. */
const isReference = (node, parent) =>
	!(
		(parent.type === 'MemberExpression' &&
			parent.property === node &&
			!parent.computed) ||
		(/Property|Definition|Signature/.test(parent.type) &&
			parent.key === node &&
			!parent.computed)
	);

const content = ({ nodes }) =>
	nodes.filter(
		(node) =>
			node.type !== 'Comment' && !(node.type === 'Text' && !node.data.trim())
	);

/** Rewrites what one file takes from RenUI; the rest keeps its formatting. */
function rewrite(file, source) {
	const { ast, offset } = read(file, source);
	const code = offset ? `${MODULE}${source}</script>` : source;
	const place = (node) => placeIn(file, source, node.start - offset);
	const edits = [];
	const replace = (start, end, text) => edits.push({ start, end, text });

	const statements = [ast.module, ast.instance].flatMap(
		(script) => script?.content.body ?? []
	);
	const imports = statements.filter(
		({ type, source: from }) =>
			type === 'ImportDeclaration' && isLibrary(from.value, file)
	);
	for (const { type, source: from, specifiers } of statements)
		if (
			type === 'ExportNamedDeclaration' &&
			from &&
			isLibrary(from.value, file)
		)
			for (const { local } of specifiers)
				if (local.name in NAMES || local.name in GONE)
					note(
						'manual',
						`${local.name} is passed on: rename it here and where it is used`,
						place(local)
					);
	const whole = imports.find(({ specifiers }) =>
		specifiers.some(({ imported }) => !imported)
	);
	if (whole)
		note(
			'error',
			'RenUI is imported as a whole: import the names in use',
			place(whole)
		);
	if (whole || !imports.length) return { text: source, count: 0 };

	// Names of the file itself, which a new name must not take.
	const taken = new Set();
	walk(ast, (node, parent) => {
		if (node.type === 'Identifier' && isReference(node, parent))
			if (!imports.some(({ specifiers }) => specifiers.includes(parent)))
				taken.add(node.name);
	});
	for (const { specifiers } of imports)
		for (const { local } of specifiers) taken.delete(local.name);
	const claim = (name) => (taken.has(name) ? `Ren${name}` : name);

	/** Name in this file → name 2.x exports. */
	const origin = new Map();
	/** Name in this file → its new name. */
	const renamed = new Map();
	for (const { imported, local, own } of imports.flatMap((node) =>
		node.specifiers.map(({ imported, local }) => ({
			imported,
			local,
			own: node.source.value !== PACKAGE
		}))
	)) {
		origin.set(local.name, imported.name);
		if (imported.name in GONE)
			note(
				'error',
				`${imported.name} is gone: ${GONE[imported.name]}`,
				place(local)
			);
		else if (!own && !(imported.name in NAMES) && !isExported(imported.name))
			note('error', `RenUI does not export ${imported.name}`, place(local));
		if (imported.name in NAMES && local.name === imported.name)
			renamed.set(local.name, claim(NAMES[imported.name]));
	}

	const isFact = (node) => origin.get(node.name) === 'InfoItem';
	/** Holds facts and nothing else, whatever the conditions around them. */
	function onlyFacts(fragment) {
		const nodes = content(fragment);
		return (
			nodes.length > 0 &&
			nodes.every((node) => {
				const inside = {
					IfBlock: [node.consequent, node.alternate],
					EachBlock: [node.body, node.fallback],
					KeyBlock: [node.fragment]
				}[node.type];
				return inside
					? inside.filter(Boolean).every(onlyFacts)
					: node.type === 'Component' && isFact(node);
			})
		);
	}
	/** A grid of facts only is one list of them. */
	function isFactGrid({ name, attributes, fragment }) {
		const [attribute] = attributes;
		const classes = attribute?.name === 'class' && literalOf(attribute);
		return (
			name === 'div' &&
			attributes.length === 1 &&
			typeof classes === 'string' &&
			/^ren-grid(?: (?:ren-grid--[\w-]+|ren-min-width--0|ren-width--full))*$/.test(
				classes
			) &&
			onlyFacts(fragment)
		);
	}

	const facts = claim('Facts');
	let usesFacts = false;
	function rename(node, name) {
		const { start, end } = node;
		replace(start + 1, start + 1 + node.name.length, name);
		const closing = new RegExp(`</${node.name}\\s*>$`).exec(
			code.slice(start, end)
		);
		if (closing) {
			const at = start + closing.index + 2;
			replace(at, at + node.name.length, name);
		}
	}

	function component(node) {
		const { to, was, now = {}, also, ask } = PROPS[origin.get(node.name)];
		const { attributes } = node;
		/** The expression a prop is given, as it is written. */
		const written = (name) => {
			const { expression } =
				attributes.find((attribute) => attribute.name === name)?.value ?? {};
			return expression && code.slice(expression.start, expression.end);
		};
		if (also) note('manual', `${node.name}: ${also}`, place(node));
		if (renamed.has(node.name)) rename(node, renamed.get(node.name));
		if (
			(to || was) &&
			attributes.some(({ type }) => type === 'SpreadAttribute')
		)
			note(
				'info',
				`${node.name} spreads its props: check them by hand`,
				place(node)
			);

		let from = node.start + 1 + node.name.length;
		for (const [name, value] of Object.entries(was ?? {}))
			if (attributes.every((attribute) => attribute.name !== name)) {
				const gap = attributes.length
					? code.slice(from, attributes[0].start)
					: ' ';
				replace(from, from, `${/^\s+$/.test(gap) ? gap : ' '}${name}=${value}`);
			}
		for (const attribute of attributes) {
			const { name, start, end } = attribute;
			const literal = literalOf(attribute);
			const rule = to?.[name];
			const next = typeof rule === 'function' ? rule(literal, written) : rule;
			if (ask?.[name])
				note('manual', `${node.name} ${name}: ${ask[name]}`, place(attribute));
			if (now[name]?.includes(literal) || next === null) replace(from, end, '');
			else if (next && next !== name) {
				const bind = attribute.type === 'BindDirective' ? 'bind:' : '';
				const at = start + bind.length;
				// `{name}` and `bind:name` say the name once, for both sides.
				const isShort =
					code[start] === '{' || (bind && end === at + name.length);
				if (isShort) replace(start, end, `${bind}${next}={${name}}`);
				else replace(at, at + name.length, next);
			}
			from = end;
		}
	}

	walk(ast, (node, parent) => {
		if (node.type === 'Component' && origin.get(node.name) in PROPS)
			component(node);
		else if (node.type === 'RegularElement' && isFactGrid(node)) {
			const single = /ren-grid--columns-1(?![\w-])/.test(
				literalOf(node.attributes[0])
			);
			usesFacts = true;
			rename(node, facts);
			replace(
				node.start + 1 + node.name.length,
				node.attributes[0].end,
				single ? ' min="100%"' : ''
			);
		} else if (
			node.type === 'Identifier' &&
			renamed.has(node.name) &&
			!parent.type.startsWith('Import') &&
			isReference(node, parent)
		) {
			const name = renamed.get(node.name);
			replace(
				node.start,
				node.end,
				parent.shorthand ? `${node.name}: ${name}` : name
			);
		}
	});

	// Two old names can share a new one, which is imported once.
	const seen = new Set();
	for (const { specifiers, importKind, start, end } of imports) {
		const kept = [];
		let changed = false;
		for (const specifier of specifiers) {
			const { imported, local } = specifier;
			const name = NAMES[imported.name] ?? imported.name;
			const as = renamed.get(local.name) ?? local.name;
			changed ||= name !== imported.name || seen.has(as);
			if (seen.has(as)) continue;
			seen.add(as);
			const type = specifier.importKind === 'type' && importKind !== 'type';
			kept.push(
				`${type ? 'type ' : ''}${name}${as === name ? '' : ` as ${as}`}`
			);
			if (imported.name === 'InfoItem' && usesFacts)
				kept.push(facts === 'Facts' ? facts : `Facts as ${facts}`);
		}
		if (!changed) continue;
		if (!kept.length) {
			replace(start, end + (code[end] === '\n' ? 1 : 0), '');
			continue;
		}
		const gap = specifiers[1]
			? code.slice(specifiers[0].end, specifiers[1].start)
			: ', ';
		replace(
			specifiers[0].start,
			specifiers.at(-1).end,
			kept.join(/^,\s*$/.test(gap) ? gap : ', ')
		);
	}

	const text = edits
		.sort((a, b) => b.start - a.start || b.end - a.end)
		.reduce(
			(result, edit) =>
				result.slice(0, edit.start) + edit.text + result.slice(edit.end),
			code
		);
	return {
		text: offset ? text.slice(offset, -'</script>'.length) : text,
		count: edits.length
	};
}

/** The browser opens a menu through the native button its trigger is. */
function checkTriggers(file, source) {
	walk(read(file, source).ast.fragment, (node) => {
		if (node.type !== 'Component' || node.name !== 'Dropdown') return;
		const trigger = content(node.fragment).find(
			({ type, expression }) =>
				type === 'SnippetBlock' && expression.name === 'trigger'
		);
		const props = trigger?.parameters[0]?.name;
		if (!props) return;
		walk(trigger.body, (element) => {
			const spread = element.attributes?.some(
				({ type, expression }) =>
					type === 'SpreadAttribute' && expression.name === props
			);
			if (
				!spread ||
				['button', 'Button', 'SidebarHeader'].includes(element.name)
			)
				return;
			note(
				element.type === 'RegularElement' ? 'error' : 'info',
				element.type === 'RegularElement'
					? `the trigger of a Dropdown has to be a <button>, not <${element.name}>`
					: `<${element.name}> is the trigger of a Dropdown: it has to pass \`popovertarget\` to a <button>`,
				placeIn(file, source, element.start)
			);
		});
	});
}

// Tokens and classes ----------------------------------------------------------

// `--x: value`, `'--x': value`, `style:--x={…}` and `setProperty('--x', …)`.
const isDeclaration = (text, start, end) =>
	/^['"]?\s*:(?!:)/.test(text.slice(end, end + 4)) ||
	/(?:style:|setProperty\(\s*['"])$/.test(text.slice(start - 16, start));

function replaceTokens(text) {
	let count = 0;
	const next = text.replace(TOKEN, (name, start) => {
		if (!(name in TOKENS) || isDeclaration(text, start, start + name.length))
			return name;
		count++;
		return TOKENS[name];
	});
	return { text: next, count };
}

/** Class names in markup and scripts; a selector of the app is only reported. */
function replaceClasses(text) {
	let count = 0;
	const marked = text.replace(/(?<![\w.-])ren-[\w-]+/g, (name) => {
		if (!(name in CLASSES)) return name;
		count++;
		return CLASSES[name] ?? '\0';
	});
	// One that goes takes along the space before it, or after it at the start.
	const next = marked
		.replace(/(["'`])(?:\0\s*)+/g, '$1')
		.replace(/\s*\0/g, '')
		.replace(/\s+class=(["'])\s*\1/g, '');
	return { text: next, count };
}

const declared = new Map();
const used = new Map();
function checkNames(file, source) {
	// What a comment mentions is not in use.
	const text = source.replace(
		/(?<!\w)\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g,
		(comment) => comment.replace(/\S/g, ' ')
	);
	for (const { 0: name, index } of text.matchAll(TOKEN)) {
		const owner = isDeclaration(text, index, index + name.length)
			? declared
			: used;
		owner.set(name, [...(owner.get(name) ?? []), placeIn(file, text, index)]);
	}
	const markup = /\.(svelte|css|html)$/.test(file);
	for (const { 0: name, index } of text.matchAll(CLASS)) {
		const isPath = /^\.(?:css|svelte|[cm]?[jt]s)\b/.test(
			text.slice(index + name.length)
		);
		// Still there in a dry run; a selector stays for a person to see.
		const goes =
			migrating &&
			name in CLASSES &&
			text[index - 1] !== '.' &&
			!file.endsWith('.css');
		if (isPath || goes || isKnown(known.classes, name)) continue;
		const what = `RenUI has no class ${name}${hint(name)}`;
		if (hint(name)) note('manual', what, placeIn(file, text, index));
		else if (markup) note('info', what, placeIn(file, text, index));
	}
	for (const { 1: sheet, index } of text.matchAll(SHEET))
		if (!existsSync(join(LIB, 'styles', sheet)))
			note(
				'error',
				`RenUI has no styles/${sheet}: remove the import`,
				placeIn(file, text, index)
			);
	if (!migrating) return;
	for (const { index } of text.matchAll(/\[role=["']?dialog["']?\]/g))
		note(
			'manual',
			'a Dialog is a native <dialog> with no role written: select `dialog`',
			placeIn(file, text, index)
		);
	for (const { index } of text.matchAll(/(?<![\w.-])\d*\.?\d+rem\b/g))
		if (
			!/@media|@container|matchMedia/.test(
				text.slice(0, index).split('\n').at(-1)
			)
		)
			note(
				'info',
				'a rem of your own is 16px now and was 14px in 2.x (× 0.875 keeps the size)',
				placeIn(file, text, index)
			);
}

// Migrate and check ----------------------------------------------------------

let changedFiles = 0;
let changes = 0;
for (const [file, source] of sources) {
	let text = source;
	let count = 0;
	try {
		if (migrating && posix.basename(file) === 'package.json') {
			text = source.replace(PIN, (_, before, range, after) => {
				count++;
				return `${before}${/^[\^~]?/.exec(range)[0]}${VERSION}${after}`;
			});
		} else if (migrating) {
			if (takesFromLibrary(file, source)) {
				({ text, count } = rewrite(file, source));
			}
			for (const step of file.endsWith('.css')
				? [replaceTokens]
				: [replaceTokens, replaceClasses]) {
				const done = step(text);
				text = done.text;
				count += done.count;
			}
		}
		if (count) {
			changedFiles++;
			changes += count;
			if (list)
				console.log(`  ${write ? 'wrote' : 'would write'}  ${file} (${count})`);
			if (write) writeFileSync(join(root, file), text);
		}
		// Places are those of the file as it is on disk after this run.
		const onDisk = write ? text : source;
		if (posix.basename(file) === 'package.json') continue;
		if (file.endsWith('.svelte') && /<Dropdown[\s>]/.test(onDisk))
			checkTriggers(file, onDisk);
		checkNames(file, onDisk);
	} catch (error) {
		note('error', `cannot be read: ${error.message}`, file);
	}
}

for (const [name, places] of used)
	if (!isKnown(known.tokens, name) && !declared.has(name) && !(name in TOKENS))
		for (const place of places)
			note('error', `RenUI has no ${name}${hint(name)}`, place);
for (const [name, places] of declared)
	if (!isKnown(known.tokens, name))
		for (const place of places)
			note(
				used.has(name) ? 'info' : 'manual',
				used.has(name)
					? `${name} is yours alone: RenUI does not read it, so give it your own prefix`
					: `${name} does nothing${hint(name) || ': remove it'}`,
				place
			);
const seeds = Object.keys(SEEDS).filter((name) => !declared.has(name));
if (migrating && seeds.length)
	note(
		'manual',
		`the default brand is another one; to keep the colors of 2.x, declare\n${seeds
			.map((name) => `      ${name}: ${SEEDS[name]};`)
			.join('\n')}`
	);

console.log(
	`RenUI ${VERSION} · ${relative(process.cwd(), root) || '.'} · ${
		migrating ? (write ? 'migrated' : 'dry run') : 'checked'
	}`
);
if (migrating) console.log(`  ${changes} changes in ${changedFiles} files`);
for (const [level, messages] of Object.entries(found))
	for (const [message, places] of [...messages].sort(([a], [b]) =>
		a.localeCompare(b)
	)) {
		const shown = list ? places : places.slice(0, 3);
		const rest = places.length - shown.length;
		console.log(
			`${level}: ${message}${shown.length ? `\n      ${shown.join('\n      ')}` : ''}${
				rest ? `\n      and ${rest} more (--list)` : ''
			}`
		);
	}
if (migrating)
	console.log(
		write
			? '  Next: install, format, and run the type check, which sees what travels in objects.'
			: '  Nothing was written: run it again with --write.'
	);
process.exitCode = found.error.size || found.manual.size ? 1 : 0;
