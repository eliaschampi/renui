/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import {
	formatDate,
	formatNumber,
	getIcon,
	getInitials,
	hasIcon,
	registerIcons
} from '../src/lib';
import { renIcons } from '../src/lib/icons';
import {
	addMonths,
	monthGrid,
	monthKey,
	parseDate,
	parseMonth,
	toIsoDate,
	toIsoMonth,
	weekStartOf
} from '../src/lib/utils/date';
import {
	detectFileType,
	formatDriveDate,
	getDriveServeUrl,
	getSafeDriveExtension,
	normalizeDriveFileSize,
	validateDriveName
} from '../src/lib/utils/drive';
import { formatFileSize } from '../src/lib/utils/file';

describe('icons', () => {
	it('starts empty and resolves names once registered', () => {
		expect(getIcon('search')).toBeNull();
		registerIcons({ search: renIcons.search });
		expect(hasIcon('search')).toBe(true);
		expect(getIcon('search')).toBe(renIcons.search);
	});
});

describe('format', () => {
	it('keeps date-only strings on their calendar day in any zone', () => {
		expect(
			formatDate('2024-05-01', { locale: 'en-US', timeZone: 'America/Lima' })
		).toBe('5/1/2024');
	});

	it('formats currency with cached formatters', () => {
		const text = formatNumber(1250.5, {
			locale: 'es-PE',
			style: 'currency',
			currency: 'PEN'
		});
		expect(text).toMatch(/S\/\s?1[,.]250[.,]50/);
	});

	it('builds initials from letters and digits only', () => {
		expect(getInitials('Ada Lovelace')).toBe('AL');
		expect(getInitials('(ada) love')).toBe('AL');
		expect(getInitials(null)).toBe('');
	});
});

describe('date utils', () => {
	const day = (iso: string) => parseDate(iso)!;

	it('rejects impossible and malformed dates, accepts leap days', () => {
		expect(parseDate('2026-02-31')).toBeUndefined();
		expect(parseDate('2026-13-01')).toBeUndefined();
		expect(parseDate('')).toBeUndefined();
		expect(toIsoDate(day('2024-02-29'))).toBe('2024-02-29');
		expect(parseDate('2026-02-29')).toBeUndefined();
	});

	it('keeps a two-digit year in the first century instead of 19xx', () => {
		const early = day('0050-06-15');
		expect(early.getUTCFullYear()).toBe(50);
		expect(toIsoDate(early)).toBe('0050-06-15');
	});

	it('clamps addMonths to the end of a shorter month', () => {
		expect(toIsoDate(addMonths(day('2026-01-31'), 1))).toBe('2026-02-28');
		expect(toIsoDate(addMonths(day('2024-01-31'), 1))).toBe('2024-02-29');
		expect(toIsoDate(addMonths(day('2026-03-15'), -12))).toBe('2025-03-15');
		expect(toIsoDate(addMonths(day('2026-12-31'), 2))).toBe('2027-02-28');
	});

	it('lays a month out as six weeks starting on the configured weekday', () => {
		for (const weekStart of [0, 1, 6]) {
			const grid = monthGrid(day('2026-11-19'), weekStart);
			expect(grid).toHaveLength(6);
			expect(grid.every((week) => week.length === 7)).toBe(true);
			expect(grid[0][0].getUTCDay()).toBe(weekStart);
			expect(grid.flat().map(toIsoDate)).toContain('2026-11-01');
		}
	});

	it('reads the first weekday of a locale and falls back to Sunday', () => {
		expect(weekStartOf('en-US')).toBe(0);
		expect(weekStartOf('es-ES')).toBe(1);
		expect(weekStartOf('not a locale!')).toBe(0);
	});

	it('parses and formats YYYY-MM months without timezone drift', () => {
		expect(parseMonth('2026-04')).toBeDefined();
		expect(parseMonth('2026-00')).toBeUndefined();
		expect(parseMonth('2026-13')).toBeUndefined();
		expect(toIsoMonth(parseMonth('0050-06')!)).toBe('0050-06');
		expect(monthKey(2026, 3)).toBe('2026-04');
		expect(
			formatDate('2026-04', {
				locale: 'en-US',
				timeZone: 'America/Lima',
				month: 'long',
				year: 'numeric'
			})
		).toBe('April 2026');
		expect(formatDate('2026-13')).toBe('');
	});

	it('formats date-only strings by calendar day and rejects impossible ones', () => {
		expect(formatDate('2026-02-31')).toBe('');
		expect(
			formatDate('2026-11-19', { locale: 'en-US', dateStyle: 'medium' })
		).toBe('Nov 19, 2026');
	});
});

describe('file and drive utils', () => {
	it('promotes binary file sizes at rounding boundaries', () => {
		expect(formatFileSize(1024 * 1024 - 1)).toBe('1 MB');
		expect(formatFileSize(1023.95)).toBe('1 KB');
		expect(formatFileSize(1536)).toBe('1.5 KB');
		expect(formatFileSize(-5)).toBe('0 B');
	});

	it('encodes serve URLs, normalizes MIME/sizes/dotfiles, and keeps Drive dates zone-free', () => {
		expect(getDriveServeUrl('a/b?x#y', { basePath: '/api/drive/' })).toBe(
			'/api/drive/a%2Fb%3Fx%23y/serve'
		);
		expect(
			formatDriveDate('2026-04-05', {
				locale: 'en-US',
				timeZone: 'America/Lima'
			})
		).toBe('Apr 5, 2026');
		expect(detectFileType('IMAGE/JPEG; charset=utf-8')).toBe('img');
		expect(getSafeDriveExtension('.gitignore')).toBe('.bin');
		expect(normalizeDriveFileSize(-50)).toBe(0);
		expect(validateDriveName('bad\x7fname')).not.toBeNull();
	});
});

const SOURCES = import.meta.glob<string>('../src/lib/**/*.{css,svelte,ts}', {
	query: '?raw',
	import: 'default',
	eager: true
});
const sourcesOf = (extension: RegExp) =>
	Object.fromEntries(
		Object.entries(SOURCES).filter(([path]) => extension.test(path))
	);

describe('packaging', () => {
	it('imports stylesheets only from .svelte components, never from .ts modules', () => {
		const sources = sourcesOf(/\.ts$/);
		const offenders = Object.keys(sources).filter((path) =>
			/import\s+['"][^'"]+\.css['"]/.test(sources[path])
		);
		expect(Object.keys(sources).length).toBeGreaterThan(20);
		expect(offenders).toEqual([]);
	});

	it('imports a component by its file, so its CSS always comes along', () => {
		const sources = sourcesOf(/components\/.*\.svelte$/);
		// Bundlers skip a module that only re-exports, with the CSS behind it.
		const offenders = Object.keys(sources).filter((path) =>
			/import \{[^}]*\} from '\.\.\/[A-Z]\w+'/.test(sources[path])
		);
		expect(offenders).toEqual([]);
	});

	it('reads only --ren-* tokens RenUI declares, unless the read names a fallback', () => {
		const text = Object.values(SOURCES).join('\n');
		const declared = new Set(
			[...text.matchAll(/(--ren-[\w-]*\w)\s*:|style:(--ren-[\w-]*\w)/g)].map(
				([, property, directive]) => property ?? directive
			)
		);
		const undeclared = [
			...new Set(
				[...text.matchAll(/var\((--ren-[\w-]*\w)\)/g)].map(([, name]) => name)
			)
		].filter((name) => !declared.has(name));
		// The scan finds both ways to declare one: a stylesheet and a directive.
		expect(declared).toContain('--ren-space-md');
		expect(declared).toContain('--ren-card-image-height');
		expect(undeclared).toEqual([]);
	});

	it('keeps no Lumi UI name', () => {
		const offenders = Object.keys(SOURCES).filter((path) =>
			/lumi(?![n\P{ASCII}])/iu.test(SOURCES[path])
		);
		expect(offenders).toEqual([]);
	});

	it('blurs nothing: the light behind the glass is soft already', () => {
		const offenders = Object.keys(sourcesOf(/\.(css|svelte)$/)).filter((path) =>
			/backdrop-filter|blur\(/.test(SOURCES[path])
		);
		expect(offenders).toEqual([]);
	});

	it('takes its lengths from tokens', () => {
		const offenders = Object.entries(sourcesOf(/\.(css|svelte)$/))
			.filter(([path]) => !path.endsWith('tokens.base.css'))
			.flatMap(([path, text]) =>
				text
					.replace(/<script[\s\S]*?<\/script>|\/\*[\s\S]*?\*\//g, '')
					// Queries cannot read a token.
					.replace(/@(?:media|container)[^{]*/g, '')
					.split('\n')
					.filter((line) => /(?<![\w.])\d*\.?\d+rem\b/.test(line))
					.map((line) => `${path.replace('../src/lib/', '')} ${line.trim()}`)
			);
		expect(offenders.sort()).toEqual([
			// The height of a dialog around its preview.
			'components/Drive/DriveFilePreview.svelte --ren-drive-preview-height: max(var(--ren-max-width-xs), 100dvh - 18rem);',
			'components/Drive/DriveFilePreview.svelte <Facts class="ren-drive-preview__facts" min="8rem">',
			// Whether a position-try block reads a token is up to the browser.
			'components/Select/Select.svelte max-block-size: calc(100% - 0.75rem);',
			// Columns an app may set.
			'components/Table/Table.svelte --ren-table-column-actions-width: 7.5rem;',
			'components/Table/Table.svelte --ren-table-column-compact-width: 6.25rem;',
			'components/Table/Table.svelte --ren-table-column-main-min-width: 10rem;',
			// The container query of Pagination.
			'components/Table/Table.svelte flex: 1 1 19rem;',
			'styles/floating.css margin: 0.25rem 0.5rem 0.5rem 0;',
			'styles/floating.css max-block-size: calc(100% - 0.75rem);',
			'styles/floating.css min-block-size: 9rem;'
		]);
	});

	it('gives the table pagination a flex basis, because a container has no intrinsic width', () => {
		const table = import.meta.glob<string>(
			'../src/lib/components/Table/Table.svelte',
			{ query: '?raw', import: 'default', eager: true }
		)['../src/lib/components/Table/Table.svelte'];
		expect(table).toMatch(
			/\.ren-table__pagination\) \{\s*(?:\/\*.*?\*\/\s*)?flex: 1 1 \d+rem;/s
		);
	});

	it('keeps the Message bubble clamp and Button label shrink in the shipped CSS', () => {
		const message = SOURCES['../src/lib/components/Message/Message.svelte'];
		const button = SOURCES['../src/lib/components/Button/Button.svelte'];

		expect(message).toMatch(
			/\.ren-message__bubble \{[^}]*max-inline-size:\s*100%;/s
		);
		expect(button).toMatch(/\.ren-button__text \{[^}]*min-inline-size:\s*0;/s);
	});

	it('keeps plain overscroll containment on overlays only', () => {
		const sources = sourcesOf(/\.(css|svelte)$/);
		const offenders = Object.keys(sources)
			.filter((path) => /overscroll-behavior: contain;/.test(sources[path]))
			.map((path) => path.replace('../src/lib/', ''));
		expect(offenders.sort()).toEqual([
			'components/Dialog/Dialog.svelte',
			'styles/base.css',
			'styles/drawer.css',
			'styles/floating.css'
		]);
	});

	it('does not overlap 64rem media queries in utilities.css', () => {
		const utilities = SOURCES['../src/lib/styles/utilities.css'];
		expect(utilities).not.toMatch(/@media\s*\(min-width:\s*64rem\)/);
		expect(utilities).toMatch(/@media\s*\(width\s*>\s*64rem\)/);
	});
});
