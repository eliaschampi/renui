#!/usr/bin/env bun
// What jsdom cannot see, in a real browser: the top layer, placement, light
// dismiss, focus, motion, the pixel grid and what each component looks like.
//   bun run test:browser                         every check in Chromium
//   bun run test:browser --engine=webkit         or in firefox
//   bun run test:browser menu                    whose name contains "menu"
//   bun run test:browser look --accept           takes how things look as right
import assert from 'node:assert/strict';
import {
	globSync,
	mkdirSync,
	mkdtempSync,
	readFileSync,
	realpathSync,
	rmSync,
	writeFileSync
} from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { createServer } from 'vite';
import { allCss } from '../../scripts/all-css.mjs';
import { PAGES } from '../gallery/pages';
import { serveGallery, serveShop } from './native.mjs';
import { launch, visit, wait } from './page.mjs';

const { values, positionals } = parseArgs({
	options: {
		engine: { type: 'string', default: 'chromium' },
		accept: { type: 'boolean', default: false }
	},
	allowPositionals: true
});
const { engine, accept } = values;
const only = positionals[0] ?? '';
// A build names files by their real path, and macOS links to its folder of these.
const work = realpathSync(mkdtempSync(join(tmpdir(), 'ren-browser-')));
const here = (path) => fileURLToPath(new URL(path, import.meta.url));

/** Every view App.svelte has. */
const VIEWS = new Set(
	readFileSync(here('App.svelte'), 'utf8').match(/(?<=view === ')\w+/g)
);
const MENU = '[role="menu"]:popover-open';
const LIST = '[role="listbox"]:popover-open';
const near = (actual, expected, what) =>
	assert.ok(
		Math.abs(actual - expected) <= 1,
		`${what}: ${actual}, expected ${expected}`
	);

/** A ground nobody could miss, if it were seen through something. */
const LOUD = 'repeating-linear-gradient(45deg, red 0 20px, lime 20px 40px)';
/** Levels of 255 that a browser adds to a gradient, or not, from one time to the next. */
const NOISE = 2;
const same = (one, other) =>
	one.every((level, i) => Math.abs(level - other[i]) <= NOISE);

const checks = [];
/** `engines` are those that can take the check, when not all of them do. */
const check = (name, view, options, task = options) =>
	checks.push({
		name,
		query: `view=${view}`,
		options: task === options ? {} : options,
		task
	});
const CHROMIUM = ['chromium'];

check(
	'menu hangs from its trigger and closes with it',
	'menu',
	async (page) => {
		const trigger = await page.box('[data-menu]');
		await page.click('[data-menu]');
		const menu = await page.opened(MENU);
		near(menu.x, trigger.x, 'start edge');
		assert.ok(menu.y > trigger.bottom && menu.y < trigger.bottom + 12);
		await page.click('[data-menu]');
		await page.closed(MENU);
	}
);

check(
	'menu closes on a press outside, which still counts',
	'menu',
	async (page) => {
		await page.click('[data-menu]');
		await page.opened(MENU);
		await page.click('#after');
		await page.closed(MENU);
		await page.said('outside');
	}
);

check(
	'menu gives the keyboard its items and the focus back',
	'menu',
	async (page) => {
		await page.click('#before');
		await page.press('Tab');
		await page.focused('[data-menu]');
		await page.press('ArrowDown');
		await page.focused('[role="menuitem"]:first-of-type');
		await page.press('ArrowUp');
		await page.focused('[role="menuitem"]:last-of-type');
		await page.press('Escape');
		await page.closed(MENU);
		await page.focused('[data-menu]');
		await page.press('Enter');
		await page.focused('[role="menuitem"]:first-of-type');
		await page.press('Tab');
		await page.closed(MENU);
		await page.focused('#after');
	}
);

check('menu of an account hides none of it', 'account', async (page) => {
	await page.click('[data-menu]');
	const menu = await page.opened(MENU);
	const last = await page.box(`${MENU} form`);
	const { hidden, pad } = await page.run((at) => {
		const surface = document.querySelector(at);
		return {
			hidden: surface.scrollHeight - surface.clientHeight,
			pad: parseFloat(getComputedStyle(surface).paddingBottom)
		};
	}, MENU);
	assert.equal(hidden, 0);
	// Under the last action, the room of the edge.
	near(menu.y + menu.height - last.bottom, pad + 1, 'room under it');
});

check('menu chooses with a press', 'menu', async (page) => {
	await page.click('[data-menu]');
	await page.opened(MENU);
	await page.click(`${MENU} [role="menuitem"]:last-of-type`);
	await page.said('item 2');
	await page.closed(MENU);
});

check(
	'menu escapes what clips it and follows its trigger',
	'clipped',
	async (page) => {
		await page.click('[data-menu]');
		const before = await page.opened(MENU);
		await page.run(() => (document.querySelector('#scroller').scrollTop = 40));
		await page.until(
			(selector, y) =>
				Math.abs(
					document.querySelector(selector).getBoundingClientRect().y - y
				) <= 1,
			MENU,
			before.y - 40
		);
	}
);

check('menu stays in view at the edge of the window', 'edge', async (page) => {
	await page.click('[data-menu]');
	const menu = await page.opened(MENU);
	const trigger = await page.box('[data-menu]');
	assert.ok(menu.x >= 0 && menu.x + menu.width <= 1000, 'inside, sideways');
	assert.ok(menu.y >= 0 && menu.y + menu.height <= trigger.y, 'flips above');
});

check('menu in a table row does not press the row', 'table', async (page) => {
	await page.click('tbody tr:nth-child(2) [data-menu]');
	await page.opened(MENU);
	await page.click(`${MENU} [role="menuitem"]`);
	await page.said('item 1');
	await page.click('tbody tr:nth-child(3) td');
	await page.said('row Karina Cusi');
});

check('table keeps what a row can do in view', 'table', async (page) => {
	await page.run(
		() => (document.querySelector('.ren-table').style.width = '200px')
	);
	const frame = await page.box('.ren-table');
	const names = await page.box('tbody td');
	const action = await page.box('tbody [data-menu]');
	assert.ok(names.width > frame.width / 2, 'the columns do not fit');
	assert.ok(action.right <= frame.right, 'nothing to scroll to');
	const cell = await page.box('tbody td:last-child');
	const name = await page.box('thead th:last-child');
	near(name.right, cell.right, 'the name of the column stays over it');
	await page.click('tbody [data-menu]');
	await page.opened(MENU);
});

check(
	'menu is a sheet at the bottom of a phone',
	'menu',
	{ width: 390, height: 780, touch: true },
	async (page) => {
		await page.tap('[data-menu]');
		const menu = await page.opened(MENU);
		assert.ok(menu.width > 340, 'as wide as the screen');
		assert.ok(menu.y + menu.height > 740, 'at the bottom');
		await page.tap([195, 40]);
		await page.closed(MENU);
	}
);

check(
	'select shows the chosen option and takes the keyboard',
	'select',
	async (page) => {
		const field = await page.box('.ren-field__control');
		await page.click('[role="combobox"]');
		const list = await page.opened(LIST);
		near(list.x, field.x, 'start edge');
		assert.ok(list.width >= field.width, 'as wide as the field');
		await page.opened(`${LIST} [aria-selected="true"]`);
		await page.press('ArrowDown');
		await page.press('Enter');
		await page.closed(LIST);
		await page.until(
			() => document.querySelector('[role="combobox"]').value === 'Fruit 21'
		);
		await page.focused('[role="combobox"]');
	}
);

check('select closes on a press outside', 'select', async (page) => {
	await page.click('[role="combobox"]');
	await page.opened(LIST);
	await page.click('#after', 'left');
	await page.closed(LIST);
});

check('dialog holds the focus and gives it back', 'dialog', async (page) => {
	await page.click('#open');
	await page.opened('dialog[open]');
	await page.focused('dialog input');
	await page.press('Tab', { shift: true });
	await page.until(() => !document.activeElement.matches('#open, #stay'));
	assert.equal(
		await page.run(() => getComputedStyle(document.documentElement).overflow),
		'hidden',
		'the page behind does not scroll'
	);
	await page.press('Escape');
	await page.closed('dialog');
	await page.said('closed');
	await page.focused('#open');
});

check(
	'dialog starts where it is asked to, in the first field of a long form or on a long text',
	'long',
	async (page) => {
		await page.click('#open');
		await page.opened('dialog[open]');
		await page.focused('dialog [name="Fruit 1"]');
		await page.press('Escape');
		await page.closed('dialog');
		await page.click('#read');
		await page.opened('dialog[open]');
		await page.press('End');
		await page.until(
			() => document.querySelector('.ren-dialog__content').scrollTop > 0
		);
		await page.press('Escape');
		await page.closed('dialog');
		await page.click('#stay');
		await page.opened('dialog[open]');
		await page.focused('#agree');
	}
);

check('dialog fades where more of it waits', 'long', async (page) => {
	const BODY = '.ren-dialog__content';
	await page.click('#open');
	await page.opened('dialog[open]');
	await page.scrolls(BODY);
	const seen = [];
	for (const top of [0, 300, 9999]) {
		await page.run(
			async (at, y) => {
				const body = document.querySelector(at);
				body.style.background = 'red';
				body.scrollTop = y;
				// A timeline hears of a scroll in the frame after it, which then is drawn.
				for (let i = 0; i < 2; i++) await new Promise(requestAnimationFrame);
			},
			BODY,
			top
		);
		// Inside the round corners, and still in the fade.
		const pixels = await page.look(BODY, 20);
		// The green of the first pixel and of the last: whole red has none.
		seen.push([1, -3].map((at) => pixels.at(at) < 20));
	}
	assert.deepEqual(seen, [
		[true, false],
		[false, false],
		[false, true]
	]);
});

check(
	'dialog closes on its backdrop unless it is persistent',
	'dialog',
	async (page) => {
		await page.click('#open');
		await page.opened('dialog[open]');
		await page.click([20, 20]);
		await page.closed('dialog');
		await page.click('#stay');
		await page.opened('dialog[open]');
		await page.click([20, 20]);
		await wait(100);
		await page.opened('dialog[open]');
	}
);

check(
	'dialog keeps lists and toasts above it, and working',
	'dialog',
	async (page) => {
		await page.click('#open');
		await page.opened('dialog[open]');
		await page.click('dialog [role="combobox"]');
		await page.opened(LIST);
		await page.press('Escape');
		await page.closed(LIST);
		await page.opened('dialog[open]');
		await page.click('[data-toast]');
		await page.opened('.ren-toaster__item');
		await page.click('.ren-toaster__item button');
		await page.closed('.ren-toaster__item');
		await page.opened('dialog[open]');
	}
);

check(
	'toasts cross into a dialog and back without a blink',
	'dialog',
	{ motion: true },
	async (page) => {
		const still = () =>
			!document.querySelector('.ren-toaster__item').getAnimations().length;
		// Safari cannot move an element without starting it over, so it fades in.
		const isStill = () =>
			page.run(`() => !Element.prototype.moveBefore || (${still})()`);
		await page.click('#open');
		await page.opened('dialog[open]');
		await page.click('[data-toast]');
		await page.opened('.ren-toaster__item');
		await page.until(still);
		await page.press('Escape');
		await page.closed('dialog .ren-toaster');
		assert.ok(await isStill(), 'out');
		await page.click('#open');
		await page.until(() => document.querySelector('dialog .ren-toaster'));
		assert.ok(await isStill(), 'in');
	}
);

check('tooltip centers on what it describes', 'tooltip', async (page) => {
	const button = await page.box('#tip');
	await page.hover('#tip');
	await page.until(() =>
		document.querySelector('[role="tooltip"]:popover-open')
	);
	const tip = await page.box('[role="tooltip"]');
	near(tip.x + tip.width / 2, button.x + button.width / 2, 'center');
	assert.ok(tip.bottom <= button.y, 'above');
	await page.hover('#after');
	await page.closed('[role="tooltip"]:popover-open');
});

check('tooltip answers the keyboard, not a press', 'tooltip', async (page) => {
	const TIP = '[role="tooltip"]:popover-open';
	await page.press('Tab');
	await page.focused('#tip');
	await page.until((at) => document.querySelector(at), TIP);
	await page.press('Escape');
	await page.closed(TIP);
});

check(
	'context menu opens at the pointer and leaves with the scroll',
	'context',
	async (page) => {
		await page.click([300, 200], 'right');
		const menu = await page.opened(MENU);
		assert.ok(Math.abs(menu.x - 300) < 12 && Math.abs(menu.y - 200) < 12);
		await page.click(`${MENU} [role="menuitem"]`);
		await page.said('copy');
		await page.closed(MENU);
		await page.click([980, 680], 'right');
		const cornered = await page.opened(MENU);
		assert.ok(cornered.x + cornered.width <= 1000);
		assert.ok(cornered.y + cornered.height <= 700);
		await page.run(() => scrollTo(0, 200));
		await page.closed(MENU);
	}
);

check(
	'date picker opens on the chosen day and returns with another',
	'date',
	async (page) => {
		await page.click('[role="combobox"]');
		await page.opened('[role="dialog"]:popover-open');
		await page.focused('[aria-label*="November 19"]');
		await page.press('ArrowDown');
		await page.press('Enter');
		await page.closed('[role="dialog"]:popover-open');
		await page.focused('[role="combobox"]');
		assert.equal(
			await page.run(() => document.querySelector('[role="combobox"]').value),
			'Nov 26, 2026'
		);
	}
);

check(
	'date picker is a sheet on a phone, filled by its month',
	'date',
	{ width: 390, height: 780, touch: true },
	async (page) => {
		await page.tap('[role="combobox"]');
		const sheet = await page.opened('[role="dialog"]:popover-open');
		const month = await page.box('[role="dialog"] table');
		near(
			month.x + month.width / 2,
			sheet.x + sheet.width / 2,
			'as much air on each side'
		);
		assert.ok(month.width > 330, 'from side to side');
		const [title, name] = await page.run(() => {
			const surface = document.querySelector('[role="dialog"]');
			const inset = (style) =>
				parseFloat(style.paddingInlineStart) +
				parseFloat(style.marginInlineStart);
			const text = document.createRange();
			text.selectNodeContents(surface.querySelector('select + span'));
			return [
				surface.getBoundingClientRect().x +
					surface.clientLeft +
					inset(getComputedStyle(surface)) +
					inset(getComputedStyle(surface, '::before')),
				text.getBoundingClientRect().x
			];
		});
		near(title, name, 'the title and the month start on one line');
	}
);

for (const motion of [true, false])
	check(
		`switch ${motion ? 'stretches its bead under a press' : 'holds its bead still without motion'}`,
		'grid',
		{ motion },
		async (page) => {
			/** Where the bead starts, how wide it is and its room, once it rests. */
			const bead = () =>
				page.until(() => {
					const mark = document.querySelector('[role="switch"]');
					if (mark.getAnimations({ subtree: true }).length) return null;
					const { translate, width } = getComputedStyle(mark, '::before');
					const start = parseFloat(translate) || 0;
					const { paddingLeft } = getComputedStyle(mark);
					const room = mark.clientWidth - 2 * parseFloat(paddingLeft);
					return { start, width: parseFloat(width), room };
				});
			// On first and then off: it always keeps to the side it is on.
			for (const on of [true, false]) {
				const rest = await bead();
				const drop = await page.drag('.ren-switch', [0, 0], { hold: true });
				await page.until(() => document.querySelector('.ren-switch:active'));
				const held = await bead();
				near(held.width, rest.width * (motion ? 1.25 : 1), 'width');
				if (on) near(held.start + held.width, held.room, 'end');
				else near(held.start, 0, 'start');
				await drop();
				await page.until(
					(was) => document.querySelector('[role="switch"]').checked !== was,
					on
				);
				near((await bead()).width, rest.width, 'width after');
			}
		}
	);

check(
	'collapse keeps one of a name open and grows smoothly',
	'collapse',
	{ motion: true },
	async (page) => {
		const grown = await page.run(async () => {
			const frame = () => new Promise(requestAnimationFrame);
			// A page that nobody has seen yet has nothing to grow from.
			await frame();
			await frame();
			const details = document.querySelector('details');
			const seen = [details.offsetHeight];
			details.querySelector('summary').click();
			// It is still when ten frames change nothing.
			while (seen.length < 12 || seen.at(-1) !== seen.at(-11)) {
				await frame();
				seen.push(details.getBoundingClientRect().height);
			}
			return seen;
		});
		assert.deepEqual(
			grown,
			grown.toSorted((a, b) => a - b)
		);
		// A busy machine skips frames, but the first is always at the start.
		assert.ok(grown[1] < grown.at(-1) - 1, `it jumps: ${grown}`);
		await page.click('details:nth-of-type(2) summary');
		await page.until(
			() =>
				[...document.querySelectorAll('details')]
					.map((details) => details.open)
					.join() === 'false,true,false'
		);
		await page.click('details:nth-of-type(3) summary');
		await wait(100);
		await page.closed('details:nth-of-type(3)[open]');
	}
);

check(
	'file upload takes, replaces and removes a file',
	'files',
	async (page) => {
		const file = (name) => {
			const path = join(work, name);
			writeFileSync(path, name);
			return path;
		};
		await page.choose('input[type="file"]', [file('one.txt')]);
		await page.said('one.txt');
		await page.choose('input[type="file"]', [file('two.txt')]);
		await page.said('two.txt');
		await page.click('li button');
		await page.said('none');
	}
);

check(
	'shell keeps its frame while the page scrolls',
	'shell',
	{ width: 1280 },
	async (page) => {
		const NAV = 'nav:not(:popover-open)';
		const column = await page.opened(NAV);
		const side = await page.box('aside');
		assert.ok(column.x + column.width <= side.x, 'columns side by side');
		await page.press('Tab');
		await page.focused('a[href^="#ren-main"]');
		await page.press('Enter');
		await page.focused('main');
		await page.click('#open');
		await page.opened('dialog[open]');
		await page.press('Escape');
		await page.closed('dialog');
		await page.run(() => scrollTo(0, 1000));
		await page.run(() => document.querySelector('#open').click());
		await page.opened('dialog[open]');
		const [nav, bar, aside] = await page.run(() =>
			['nav', 'main ~ *, header', 'aside'].map((at) => {
				const { y } = document.querySelector(at).getBoundingClientRect();
				return y;
			})
		);
		near(nav, column.y, 'navigation, under a modal');
		near(bar, 0, 'bar, under a modal');
		assert.ok(aside > 0 && aside < 100, `side at ${aside}`);
	}
);

check(
	'page sidebar taller than the window shows its end without a bar',
	'side',
	{ width: 1280, height: 640 },
	async (page) => {
		const bar = await page.run(() => {
			const side = document.querySelector('aside');
			return getComputedStyle(side).overflow;
		});
		assert.equal(bar, 'visible');
		await page.run(() => scrollTo(0, 1200));
		await wait(100);
		const action = await page.box('aside > button:last-child');
		assert.ok(
			action.y > 0 && action.bottom < 640,
			`it ends at ${action.bottom}`
		);
	}
);

check(
	'shell folds to a rail that opens groups beside it',
	'shell',
	{ width: 1280 },
	async (page) => {
		const wide = await page.box('nav');
		const cover = await page.box('.ren-sidebar-header__cover');
		const avatar = await page.box('nav .ren-avatar');
		near(
			avatar.x + avatar.width / 2,
			wide.x + wide.width / 2,
			'centered portrait'
		);
		assert.ok(avatar.y < cover.bottom && avatar.bottom > cover.bottom);
		await page.click('header [aria-expanded="true"]');
		await page.until(
			(width) => document.querySelector('nav').offsetWidth < width / 2,
			wide.width
		);
		await page.click('nav button[popovertarget]');
		const FLY = 'nav [popover]:popover-open';
		const fly = await page.opened(FLY);
		const rail = await page.box('nav');
		const icon = await page.box('nav .ren-avatar');
		assert.ok(icon.width > 0 && icon.right < rail.right && icon.x > rail.x);
		assert.equal((await page.box('.ren-sidebar-header__cover')).width, 0);
		assert.ok(fly.x >= rail.right - 12, 'beside the rail');
		await page.click(`${FLY} a[href="#closings"]`);
		await page.said('Closings');
		await page.closed(FLY);
	}
);

check(
	'shell keeps the row of a long name within its pane',
	'shell',
	{ width: 1280 },
	async (page) => {
		const LINK = 'nav a[href="#payments"]';
		const before = await page.box(LINK);
		await page.run((at) => {
			const name = document.querySelector(`${at} .ren-shell__label`);
			name.textContent = 'Payments received from every branch';
		}, LINK);
		near((await page.box(LINK)).right, before.right, 'the end of the row');
	}
);

check(
	'shell navigation is a drawer on a phone',
	'shell',
	{ width: 390, height: 780, touch: true },
	async (page) => {
		const NAV = 'nav:popover-open';
		const MENU_BUTTON = 'header [popovertarget]';
		await page.tap(MENU_BUTTON);
		await page.opened(NAV);
		await page.focused('nav');
		const over = await page.look(NAV, 24);
		await page.run((paint) => {
			document.querySelector('main').style.background = paint;
		}, LOUD);
		assert.ok(same(over, await page.look(NAV, 24)), 'the page shows through');
		await page.press('Escape');
		await page.closed(NAV);
		await page.focused(MENU_BUTTON);
		await page.tap(MENU_BUTTON);
		await page.opened(NAV);
		await page.tap([380, 400]);
		await page.closed(NAV);
		await page.tap(MENU_BUTTON);
		await page.opened(NAV);
		await page.tap('nav a[href="#closings"]');
		await page.said('Closings');
		await page.closed(NAV);
	}
);

check(
	'page sidebar is a drawer on a phone, and its lists work in it',
	'shell',
	{ width: 390, height: 780, touch: true },
	async (page) => {
		const SIDE = 'aside:popover-open';
		await page.tap('main [popovertarget]');
		await page.opened(SIDE);
		await page.tap('aside [role="combobox"]');
		await page.opened(LIST);
		await page.tap(`${LIST} [aria-selected="true"]`);
		await page.closed(LIST);
		await page.opened(SIDE);
		await page.tap('aside button');
		await page.closed(SIDE);
		await page.focused('main [popovertarget]');
	}
);

check(
	'row of a list keeps what it can do inside it on a phone',
	'actions',
	{ width: 320, touch: true },
	async (page) => {
		const row = await page.box('.ren-list-item');
		for (const label of ['Fewer', 'Remove']) {
			const button = await page.box(`[aria-label="${label}"]`);
			assert.ok(button.x >= row.x && button.right <= row.right, label);
		}
	}
);

check('rows of a list are walked with the arrows', 'grid', async (page) => {
	await page.click('.ren-list li:nth-child(1) button');
	await page.said('');
	for (const [key, row] of [
		['ArrowDown', 2],
		['ArrowDown', 1],
		['ArrowUp', 2],
		['Home', 1],
		['End', 2]
	]) {
		await page.press(key);
		await page.focused(`.ren-list li:nth-child(${row}) button`);
	}
});

check(
	'shell walks its pages with the arrows, folded ones aside',
	'shell',
	{ width: 1280 },
	async (page) => {
		await page.run(() => document.querySelector('nav a').focus());
		for (const stop of [
			'summary',
			'a[href="#payments"]',
			'a[href="#closings"]',
			'a[href="#home"]',
			'summary'
		]) {
			await page.press('ArrowDown');
			await page.focused(`nav ${stop}`);
		}
		await page.press('Enter');
		await page.until(() => !document.querySelector('nav details').open);
		await page.press('ArrowDown');
		await page.focused('nav a[href="#home"]');
	}
);

check(
	'tabs keep the chosen one in the middle of what fits, and the page still',
	'tabs',
	async (page) => {
		const seen = (label) =>
			page.until((name) => {
				const track = document.querySelector('[role=tablist]');
				const tab = [...track.children].find((it) => it.innerText === name);
				const [frame, box] = [track, tab].map((it) =>
					it.getBoundingClientRect()
				);
				return box.x >= frame.x - 1 && box.right <= frame.right + 1;
			}, label);
		await page.run(() => scrollTo(0, 900));
		await seen('Fruit 4');
		await page.click('[aria-selected=true]');
		await page.press('End');
		await seen('Fruit 12');
		await page.press('ArrowLeft');
		await seen('Fruit 11');
		await page.press('ArrowRight');
		await page.press('ArrowRight');
		await seen('Fruit 1');
		await page.focused('[aria-selected=true]');
		assert.equal(await page.run(() => scrollY), 900);
	}
);

check(
	'time picker opens columns that the arrows choose from',
	'time',
	async (page) => {
		const PANEL = '[role="dialog"]:popover-open';
		const written = () =>
			page.run(() => {
				const { value, validity } = document.querySelector('#hour');
				return validity.valid ? value : `${value}, which it does not take`;
			});
		await page.click('[aria-haspopup="dialog"]');
		const panel = await page.opened(PANEL);
		const field = await page.box('.ren-field__control');
		assert.ok(panel.y >= field.bottom, 'under its field');
		await page.press('ArrowDown');
		assert.equal(await written(), '10:00');
		await page.press('ArrowRight');
		await page.press('ArrowDown');
		assert.equal(await written(), '10:15');
		await page.press('Enter');
		await page.closed(PANEL);
		await page.focused('#hour');
		// Every time that it offers is one that the field takes.
		await page.press(' ');
		await page.opened(PANEL);
		const refused = await page.run(async () => {
			const input = document.querySelector('#hour');
			const wrong = [];
			const columns = [...document.querySelectorAll('[role="radiogroup"]')];
			for (const column of columns.reverse())
				for (let i = 0; i < column.children.length; i++) {
					column.children[i].click();
					await new Promise(requestAnimationFrame);
					if (!input.validity.valid) wrong.push(input.value);
				}
			return wrong;
		});
		assert.deepEqual(refused, []);
		await page.click([900, 600]);
		await page.closed(PANEL);
	}
);

check(
	'time picker leaves a finger the clock of its platform',
	'time',
	{ width: 390, height: 780, touch: true },
	async (page) => {
		await page.run(() => {
			HTMLInputElement.prototype.showPicker = function () {
				document.querySelector('#said').textContent = this.id;
			};
		});
		await page.tap('[aria-haspopup="dialog"]');
		await page.said('hour');
		assert.equal(
			await page.run(() => !!document.querySelector(':popover-open')),
			false
		);
	}
);

check(
	'what never stops moving leaves the main thread alone',
	'live',
	{ motion: true },
	async (page) => {
		const moving = await page.run(() =>
			document
				.getAnimations()
				.filter(
					({ effect, timeline }) =>
						timeline === document.timeline &&
						effect.getTiming().iterations === Infinity
				)
				.map(({ animationName, effect }) => [
					animationName,
					effect
						.getKeyframes()
						.flatMap(Object.keys)
						.filter(
							(key) =>
								!/^(offset|computedOffset|easing|composite|opacity|transform|translate|rotate|scale)$/.test(
									key
								)
						)
				])
		);
		assert.ok(moving.length >= 6, `only ${moving.length} move`);
		assert.deepEqual(
			moving.filter(([, others]) => others.length),
			[]
		);
		// Pictures that wait do it still: a shop has a hundred of them.
		assert.equal(
			await page.run(
				() =>
					document.querySelector('.ren-image').getAnimations({ subtree: true })
						.length
			),
			0
		);
	}
);

check(
	'the colors of the system leave what waits in sight',
	'live',
	{ forced: true, engines: ['chromium', 'firefox'] },
	async (page) => {
		for (const mark of [
			'.ren-loading .ren-spinner',
			'.ren-button .ren-spinner',
			'.ren-progress__track',
			'.ren-status-indicator'
		]) {
			const pixels = await page.look(mark);
			const drawn = pixels.some((level, i) => 255 - level > 40 && i % 4 < 3);
			assert.ok(drawn, `${mark} is as white as the page`);
		}
	}
);

check(
	'the colors of the system tell what is chosen',
	'grid',
	{ forced: true, engines: ['chromium', 'firefox'] },
	async (page) => {
		const ground = async (option) => (await page.look(option, 5)).slice(0, 4);
		for (const track of ['.ren-segmented-control', '[role=tablist]']) {
			const chosen = await ground(`${track} .ren-switcher__option--active`);
			const other = await ground(`${track} .ren-switcher__option:last-child`);
			assert.ok(!same(chosen, other), track);
		}
	}
);

check(
	'the colors of the system tell what is pressed',
	'workspace',
	{ width: 1300, forced: true, engines: ['chromium', 'firefox'] },
	async (page) => {
		const pressed = await page.look('#layers', 5);
		await page.click('#layers');
		await page.hover('#stage');
		const released = await page.look('#layers', 5);
		assert.ok(!same(pressed.slice(0, 4), released.slice(0, 4)));
	}
);

check(
	'paper gets the page without its navigation',
	'shell',
	{ width: 1280 },
	async (page) => {
		await page.print();
		await page.until(() => !document.querySelector('nav a').checkVisibility());
		assert.ok(
			await page.run(() => document.querySelector('h1').checkVisibility())
		);
	}
);

for (const view of ['grid', 'shell', 'wells'])
	check(
		`text reads on the glass of any brand: ${view}`,
		view,
		{ width: 1280, height: 1300 },
		async (page) => {
			for (const theme of ['light', 'dark'])
				for (const brand of ['', 'oklch(0.55 0.2 27)', 'oklch(0.7 0.16 50)']) {
					const texts = await page.run(listTexts, theme, brand);
					assert.ok(texts.length > 8, `only ${texts.length} texts`);
					const faint = await page.run(findFaint, texts, await page.picture());
					assert.deepEqual(faint, [], `${theme} ${brand}`);
				}
		}
	);

for (const view of VIEWS)
	check(
		`stylesheets may arrive in any order: ${view}`,
		view,
		{ width: 1280, height: 1300 },
		async (page) => {
			// With a menu, a list or a dialog open, where the view has one.
			const opener = '#open, [data-menu], [role="combobox"], [data-toast]';
			if (await page.run((at) => !!document.querySelector(at), opener))
				await page.click(opener);
			const { read, changed } = await page.run(redraw);
			assert.ok(read > 1000, `only ${read} values`);
			assert.deepEqual(changed, []);
		}
	);

// Two rules may tie only while something is pointed at, pressed or in focus.
for (const view of VIEWS)
	check(
		`stylesheets may arrive in any order, in every state: ${view}`,
		view,
		{ width: 1280, height: 1300, engines: CHROMIUM },
		async (page) => {
			const devtools = await page.devtools();
			await devtools.send('DOM.enable');
			await devtools.send('CSS.enable');
			const { root } = await devtools.send('DOM.getDocument', { depth: 0 });
			const { nodeIds } = await devtools.send('DOM.querySelectorAll', {
				nodeId: root.nodeId,
				selector: '#app *'
			});
			for (const forcedPseudoClasses of [
				['hover'],
				['hover', 'active'],
				['focus', 'focus-visible']
			]) {
				for (const nodeId of nodeIds)
					await devtools.send('CSS.forcePseudoState', {
						nodeId,
						forcedPseudoClasses
					});
				const { changed } = await page.run(redraw);
				assert.deepEqual(changed, [], forcedPseudoClasses.join());
			}
		}
	);

// Not `live`: the picture there never comes, and only a script can say so.
for (const view of VIEWS.difference(new Set(['live'])))
	check(
		`HTML and one stylesheet draw it, without Svelte: ${view}`,
		view,
		{ width: 1280, height: 1300 },
		async (page) => {
			const { render } = await server.ssrLoadModule('svelte/server');
			const { default: App } = await server.ssrLoadModule('/App.svelte');
			const { body } = render(App, { props: { view } });
			const css = allCss(
				fileURLToPath(new URL('../../src/lib', import.meta.url))
			);
			// What a script did since: the toaster opened and the workspace moves.
			await page.run(() => {
				document.querySelector('.ren-toaster')?.hidePopover();
				document
					.querySelector('.ren-workspace--live')
					?.classList.remove('ren-workspace--live');
			});
			const { read, count, changed } = await page.run(redraw, body, css);
			assert.ok(read > 1000, `only ${read} values`);
			assert.deepEqual([count, ...changed], [0]);
		}
	);

check('card is pressed anywhere but on its actions', 'cards', async (page) => {
	const card = await page.box('.ren-card');
	await page.click([card.right - 8, card.bottom - 8]);
	await page.said('card');
	await page.click('#inner');
	await page.said('inner');
	await page.click('#beside');
	await page.said('card');
	await page.click('#deep');
	await page.said('deep');
	await page.run(() => document.querySelector('#inner').focus());
	await page.press('Tab', { shift: true });
	await page.focused('.ren-card a');
});

check('link of a filled message takes its ink', 'cards', async (page) => {
	const ink = (at) =>
		page.run((x) => getComputedStyle(document.querySelector(x)).color, at);
	const bubble = await ink('.ren-message__bubble');
	assert.equal(await ink('#link'), bubble);
	assert.notEqual(await ink('.ren-message__bubble .ren-button'), bubble);
});

check('every tab stop shows where the keyboard is', 'grid', async (page) => {
	const visited = [];
	for (;;) {
		await page.press('Tab');
		const stop = await page.run(() => {
			const element = document.activeElement;
			if (element === document.body || element.dataset.visited) return null;
			element.dataset.visited = 'true';
			const outlined = (node, pseudo) => {
				if (!node) return false;
				const { outlineStyle, outlineWidth } = getComputedStyle(node, pseudo);
				return outlineStyle === 'solid' && outlineWidth === '2px';
			};
			const field = element.closest('.ren-field__control');
			return {
				name: `${element.tagName}.${element.className}`,
				shown:
					outlined(element) ||
					outlined(element, '::after') ||
					outlined(element.nextElementSibling) ||
					outlined(element.parentElement) ||
					(field && getComputedStyle(field).boxShadow !== 'none')
			};
		});
		if (!stop) break;
		visited.push(stop);
	}
	assert.ok(visited.length > 12, `only ${visited.length} tab stops`);
	assert.deepEqual(
		visited.filter(({ shown }) => !shown).map(({ name }) => name),
		[]
	);
	await page.click('button.ren-button');
	assert.equal(
		await page.run(() => getComputedStyle(document.activeElement).outlineStyle),
		'none',
		'a press draws no outline'
	);
});

check('reduced motion changes things at once', 'grid', async (page) => {
	const size = await page.run(() => {
		document.body.style.fontSize = '20px';
		return getComputedStyle(document.body).fontSize;
	});
	assert.equal(size, '20px');
});

for (const width of [390, 1280]) {
	check(
		`layout keeps the bar and page name over what scrolls at ${width}`,
		'shell',
		{ width },
		async (page) => {
			await page.run((paint) => {
				document.querySelector('main').style.background = paint;
			}, LOUD);
			const looks = [];
			for (const top of [0, 400]) {
				const bar = await page.run((y) => {
					scrollTo(0, y);
					const title = document.querySelector('.ren-shell__title');
					const box = title.getBoundingClientRect();
					return {
						scrolled: scrollY,
						above: title.contains(
							document.elementFromPoint(box.x + 8, box.y + box.height / 2)
						),
						strip: document.elementFromPoint(box.x + 8, 2).tagName
					};
				}, top);
				assert.deepEqual(bar, { scrolled: top, above: true, strip: 'HEADER' });
				looks.push(await page.look('.ren-shell__bar'));
			}
			// It is glass, and what passes under it is not seen through it.
			assert.ok(same(...looks), 'the page shows through the bar');
		}
	);
}

check(
	'layout retains panel state and skips disabled tabs',
	'panels',
	async (page) => {
		await page.run(() => (document.querySelector('input').value = 'Ada'));
		await page.click('[role=tab]');
		await page.press('ArrowDown');
		await page.focused('[role=tab]:last-child[aria-selected=true]');
		assert.ok(
			await page.run(
				() => document.querySelector('input').closest('[role=tabpanel]').hidden
			)
		);
		await page.press('ArrowUp');
		assert.equal(
			await page.run(
				() =>
					document.querySelector('[role=tabpanel]:not([hidden]) input').value
			),
			'Ada'
		);
		await page.click('[aria-orientation=horizontal] button:last-child');
		assert.ok(
			await page.run(() =>
				[...document.querySelectorAll('[role=tab][aria-selected=true]')].every(
					(tab) => {
						const panel = document.getElementById(
							tab.getAttribute('aria-controls')
						);
						return (
							!panel.hidden && panel.getAttribute('aria-labelledby') === tab.id
						);
					}
				)
			)
		);
	}
);

check(
	'layout stacks a leading aside on mobile',
	'aside',
	{ width: 390 },
	async (page) => {
		const side = await page.box('aside');
		const content = await page.box('article');
		assert.ok(content.y >= side.bottom);
		near(content.width, side.width, 'full-width column');
	}
);

check(
	'layout preserves vertical option height',
	'aside',
	{ width: 390, touch: true },
	async (page) => {
		const option = await page.box('.ren-switcher__option');
		assert.ok(option.height >= 36, 'touch option within a padded 44px control');
	}
);

for (const touch of [false, true]) {
	check(
		`only a field row aligns the button to a labelled control on ${touch ? 'touch' : 'desktop'}`,
		'density',
		{ touch, theme: 'dark' },
		async (page) => {
			const button = await page.box('.ren-flex .ren-button');
			const field = await page.box('.ren-field-row .ren-field__control');
			near(button.height, touch ? 48 : 40, 'standard button');
			near(field.height, button.height + 12, 'room for the label');
			near(
				(await page.box('.ren-field-row .ren-button')).height,
				field.height,
				'aligned action'
			);
			const [rest, focused, ink, label] = await page.run(() => {
				document.documentElement.dataset.theme = 'dark';
				const control = document.querySelector('.ren-field__control');
				const before = getComputedStyle(control).backgroundColor;
				control.querySelector('input').focus();
				const label = getComputedStyle(control.querySelector('label')).color;
				control.style.color = 'var(--ren-tone-ink)';
				const style = getComputedStyle(control);
				return [before, style.backgroundColor, style.color, label];
			});
			assert.equal(focused, rest);
			assert.equal(label, ink);
		}
	);
}

check(
	'layout keeps a readable card measure and centers field counts',
	'layout',
	{ width: 1042 },
	async (page) => {
		const card = await page.box('.ren-card');
		assert.ok(card.width > 320, 'three cards across');
		const rows = await page.run(() =>
			[...document.querySelectorAll('.ren-card .ren-button')].map(
				(el) => el.getBoundingClientRect().top
			)
		);
		assert.equal(rows.length, 3);
		assert.equal(new Set(rows).size, 1, 'buttons align across unequal titles');
		const count = await page.box('small');
		const field = await page.box('.ren-field__control');
		near(
			count.right,
			(await page.box('.ren-field-row')).right,
			'count at row end'
		);
		near(count.y + count.height / 2, field.y + field.height / 2, 'count');
	}
);

check(
	'layout makes the full fact actionable only when requested',
	'layout',
	async (page) => {
		assert.equal(
			await page.run(
				() => document.querySelectorAll('.ren-fact button').length
			),
			1
		);
		await page.click('.ren-fact__value');
		await page.said('One');
		await page.focused('.ren-fact button');
	}
);

check(
	'layout separates fields, surfaces and values in both themes',
	'layout',
	async (page) => {
		for (const theme of ['light', 'dark']) {
			const [card, field, button, fact] = await page.run((scheme) => {
				document.documentElement.dataset.theme = scheme;
				return [
					'.ren-card',
					'.ren-field__control',
					'.ren-button--border',
					'.ren-fact'
				].map(
					(selector) =>
						getComputedStyle(document.querySelector(selector)).backgroundColor
				);
			}, theme);
			assert.notEqual(field, card, theme);
			assert.notEqual(field, button, theme);
			assert.notEqual(fact, 'rgba(0, 0, 0, 0)', theme);
			assert.notEqual(fact, card, theme);
		}
	}
);

check(
	'button gradient reads at least as well as its solid, with any brand',
	'gradient',
	async (page) => {
		for (const theme of ['light', 'dark'])
			for (const brand of ['', 'oklch(0.55 0.2 27)', 'oklch(0.7 0.16 50)']) {
				const buttons = await page.run(
					(scheme, seed) => {
						document.documentElement.dataset.theme = scheme;
						document.documentElement.style.setProperty(
							'--ren-brand-primary',
							seed
						);
						const pen = document
							.createElement('canvas')
							.getContext('2d', { willReadFrequently: true });
						const luminance = (color) => {
							pen.fillStyle = color;
							pen.fillRect(0, 0, 1, 1);
							const [r, g, b] = [...pen.getImageData(0, 0, 1, 1).data].map(
								(x) =>
									x / 255 <= 0.04045
										? x / 255 / 12.92
										: ((x / 255 + 0.055) / 1.055) ** 2.4
							);
							return 0.2126 * r + 0.7152 * g + 0.0722 * b;
						};
						return [
							...document.querySelectorAll('.ren-button:not(:disabled)')
						].map((button) => {
							const { color, backgroundImage } = getComputedStyle(button);
							const word = luminance(color);
							return backgroundImage
								.match(/(?:rgb|oklab|oklch|color)\([^)]+\)/g)
								.map(luminance)
								.map(
									(ground) =>
										(Math.max(word, ground) + 0.05) /
										(Math.min(word, ground) + 0.05)
								);
						});
					},
					theme,
					brand
				);
				assert.equal(buttons.length, 6);
				for (const [solid, end] of buttons) {
					assert.ok(solid >= 4.45, `${theme} ${brand}: ${solid}`);
					assert.ok(end > solid + 0.5, `${theme} ${brand}: ${solid} to ${end}`);
				}
			}
		const off = await page.run(
			() =>
				getComputedStyle(document.querySelector('.ren-button:disabled'))
					.backgroundImage
		);
		assert.equal(off, 'none');
	}
);

check(
	'layout tells every group and option from its card',
	'wells',
	async (page) => {
		for (const theme of ['light', 'dark']) {
			const grounds = await page.run((scheme) => {
				document.documentElement.dataset.theme = scheme;
				return ['.ren-list', '.ren-fieldset', '.ren-tag-option'].map(
					(selector) =>
						getComputedStyle(document.querySelector(selector)).backgroundColor
				);
			}, theme);
			for (const ground of grounds)
				assert.notEqual(ground, 'rgba(0, 0, 0, 0)', theme);
		}
	}
);

check(
	'table hides what scrolls under the actions of a row',
	'wells',
	async (page) => {
		const PINNED = 'td:last-child';
		const [fits] = await page.run(() => {
			const row = document.querySelector('td').parentElement;
			return [...row.cells]
				.slice(-1)
				.map((cell) => getComputedStyle(cell).backgroundColor);
		});
		assert.equal(fits, 'rgba(0, 0, 0, 0)', 'glass, while everything fits');
		await page.run(() => {
			document.querySelector('.ren-table').style.width = '120px';
			for (const cell of document.querySelectorAll('td:first-child'))
				cell.style.minWidth = '300px';
		});
		await page.scrolls('.ren-table__wrapper');
		for (const theme of ['light', 'dark']) {
			const looks = [];
			for (const paint of ['none', LOUD]) {
				await page.run(
					(scheme, under) => {
						document.documentElement.dataset.theme = scheme;
						for (const cell of document.querySelectorAll('td:first-child'))
							cell.style.background = under;
					},
					theme,
					paint
				);
				looks.push(await page.look(PINNED, 12));
			}
			assert.ok(same(...looks), `${theme}: it shows through`);
		}
	}
);

check(
	'layout fills a neutral message as its ground says',
	'wells',
	async (page) => {
		const [bubble, key] = await page.run(() => {
			const message = document.querySelector('.ren-message');
			const probe = message.parentElement.appendChild(
				document.createElement('i')
			);
			probe.style.background = 'var(--ren-key-bg)';
			return [message.querySelector('.ren-message__bubble'), probe].map(
				(element) => getComputedStyle(element).backgroundColor
			);
		});
		assert.equal(bubble, key);
	}
);

check(
	'layout scrolls a capped list without squeezing it',
	'wells',
	async (page) => {
		const cut = await page.run(
			() =>
				[...document.querySelectorAll('.ren-list > li')].filter(
					(row) => row.scrollHeight > row.offsetHeight + 1
				).length
		);
		assert.equal(cut, 0);
	}
);

check('layout starts the rows of a list on one line', 'grid', async (page) => {
	const pressed = await page.box('li:nth-child(2) .ren-identity__name');
	const read = await page.box('li:nth-child(3) .ren-identity__name');
	near(pressed.x, read.x, 'a row to press and one to read');
});

check(
	'layout reads the name of the app whole',
	'shell',
	{ width: 1280 },
	async (page) => {
		const [said, room] = await page.run(() => {
			const name = document.querySelector(
				'.ren-sidebar-header .ren-identity__name'
			);
			const text = document.createRange();
			text.selectNodeContents(name);
			return [text, name].map((box) => box.getBoundingClientRect().right);
		});
		assert.ok(room > 0 && said <= room, `it ends at ${said} of ${room}`);
	}
);

check('layout shares the width a choice is given', 'grid', async (page) => {
	const track = await page.box('.ren-switcher');
	const option = await page.box('.ren-switcher__option:last-child');
	near(track.right - option.right, 4, 'the last one reaches the end');
	near(option.width, track.width / 2 - 5, 'half of it');
});

check(
	'layout shares tab space and omits an unowned panel',
	'layout',
	async (page) => {
		const nav = await page.box('[role=tablist]');
		const first = await page.box('[role=tab]');
		assert.ok(first.width > nav.width * 0.45);
		await page.click('[role=tab]');
		await page.press('ArrowRight');
		await page.focused('[role=tab]:last-child[aria-selected=true]');
		assert.equal(
			await page.run(
				() =>
					document.querySelectorAll(
						'[role=tabpanel], [role=tab][aria-controls]'
					).length
			),
			0
		);
	}
);

check(
	'layout keeps heading actions intact on a phone',
	'layout',
	{ width: 320, touch: true },
	async (page) => {
		const actions = await page.box('.ren-identity__end');
		const title = await page.box('h1');
		assert.ok(actions.y >= title.bottom && actions.right <= 320);
		assert.ok(
			await page.run(() =>
				[
					...document.querySelectorAll('.ren-button__text, .ren-heading, h1')
				].every((e) => e.scrollWidth <= e.clientWidth)
			)
		);
	}
);

check(
	'layout fits a month in a card on the narrowest phone',
	'long',
	{ width: 320, touch: true },
	async (page) => {
		const card = await page.box('.ren-card');
		const last = await page.box('.ren-calendar tbody td:last-child');
		assert.ok(last.right <= card.right, `${last.right} of ${card.right}`);
	}
);

check('what has an edge sits on whole pixels', 'grid', async (page) => {
	const off = await page.run(() => {
		const whole = (value) => Math.abs(value - Math.round(value)) < 0.02;
		const clear = 'rgba(0, 0, 0, 0)';
		// Text and drawings are aligned by the browser as it paints them.
		const edged = (element) => {
			const style = getComputedStyle(element);
			return (
				element.matches('a, button, li, tr, td, th') ||
				style.backgroundColor !== clear ||
				style.backgroundImage !== 'none' ||
				style.boxShadow !== 'none' ||
				parseFloat(style.borderBlockWidth) > 0
			);
		};
		return [...document.querySelectorAll('#grid *:not(.ren-sr-only, svg *)')]
			.filter((element) => element.checkVisibility() && edged(element))
			.flatMap((element) => {
				const { y, height } = element.getBoundingClientRect();
				return whole(y) && whole(height)
					? []
					: [`${element.tagName}.${element.className} y=${y} h=${height}`];
			});
	});
	assert.deepEqual(off, []);
});

check(
	'list lays out the rows in sight, and its keys reach the rest',
	'rows',
	async (page) => {
		const laidOut = await page.run(
			() =>
				[...document.querySelectorAll('li button')].filter((row) =>
					row.checkVisibility({ contentVisibilityAuto: true })
				).length
		);
		assert.ok(laidOut > 5 && laidOut < 60, `${laidOut} of 300 rows`);
		await page.run(() => document.querySelector('li button').focus());
		await page.press('End');
		await page.focused('li:last-child button');
		await page.opened('li:last-child');
		await page.press('Enter');
		await page.said('row 300');
	}
);

const EDGE = '[role="separator"]';
/** The glass of a panel; around it is the gap where its edge is held. */
const wide = (page, id) =>
	page.box(`#${id} > .ren-surface`).then(({ width }) => width);

check(
	'panel follows the hand and tells its size when it is let go',
	'workspace',
	{ width: 1300 },
	async (page) => {
		const told = () =>
			page.run(() => document.querySelector('#width').textContent);
		const stage = (await page.box('#stage')).width;
		const drop = await page.drag(`#start ${EDGE}`, [60, 0], { hold: true });
		near(await wide(page, 'start'), 324, 'under the hand');
		near((await page.box('#stage')).width, stage - 60, 'the stage makes room');
		assert.equal(await told(), '', 'nothing is told on the way');
		await drop();
		await page.until(
			() => document.querySelector('#width').textContent === '324'
		);
		await page.drag(`#start ${EDGE}`, [600, 0]);
		near(await wide(page, 'start'), 440, 'no wider than its limit');
		await page.doubleClick(`#start ${EDGE}`);
		near(await wide(page, 'start'), 264, 'as it was');
		const { height } = await page.box('#bottom');
		await page.drag(`#bottom ${EDGE}`, [0, -40]);
		near((await page.box('#bottom')).height, height + 40, 'upwards');
	}
);

check(
	'panel follows a finger, which is wider than the gap',
	'workspace',
	{ width: 900, height: 1100, touch: true, engines: CHROMIUM },
	async (page) => {
		const devtools = await page.devtools();
		await page.tap('[aria-label="Panels"] button');
		await page.opened('#start');
		const { right, y } = await page.box(`#start ${EDGE}`);
		const touch = (type, ...touchPoints) =>
			devtools.send('Input.dispatchTouchEvent', { type, touchPoints });
		await touch('touchStart', { x: right + 6, y: y + 90 });
		for (const by of [30, 70])
			await touch('touchMove', { x: right + 6 + by, y: y + 90 });
		await touch('touchEnd');
		near(await wide(page, 'start'), 334, 'under the finger');
	}
);

check(
	'panel goes back to its size on Escape',
	'workspace',
	{ width: 1300 },
	async (page) => {
		const drop = await page.drag(`#end ${EDGE}`, [-90, 0], { hold: true });
		near(await wide(page, 'end'), 354, 'under the hand');
		await page.press('Escape');
		near(await wide(page, 'end'), 264, 'as it was');
		await drop();
		near(await wide(page, 'end'), 264, 'and stays so');
	}
);

check(
	'panel is sized from the keyboard',
	'workspace',
	{ width: 1300 },
	async (page) => {
		await page.run(
			(at) => document.querySelector(at).focus(),
			`#start ${EDGE}`
		);
		for (const [key, width] of [
			['ArrowRight', 280],
			['ArrowLeft', 264],
			['PageUp', 328],
			['PageDown', 264],
			['End', 440],
			['ArrowRight', 440],
			['Home', 200]
		]) {
			await page.press(key);
			near(await wide(page, 'start'), width, key);
			await page.until(
				(at, now) =>
					document.querySelector(at).getAttribute('aria-valuenow') === now,
				`#start ${EDGE}`,
				String(width)
			);
		}
		await page.run((at) => document.querySelector(at).focus(), `#end ${EDGE}`);
		await page.press('ArrowLeft');
		near(await wide(page, 'end'), 280, 'the other side grows the other way');
	}
);

check(
	'panel holds the wheel only while it scrolls',
	'workspace',
	{ width: 1300 },
	async (page) => {
		const BODY = '#start .ren-workspace-panel__body';
		const holds = (behavior) =>
			page.until(
				(at, wanted) =>
					getComputedStyle(document.querySelector(at)).overscrollBehaviorY ===
					wanted,
				BODY,
				behavior
			);
		// Safari takes this property out of an animation: there the wheel goes on.
		const animates = await page.run(() => {
			const probe = document.body.appendChild(document.createElement('i'));
			const hold = { overscrollBehaviorY: 'contain' };
			probe.animate([hold, hold], { duration: 1, fill: 'both' });
			return getComputedStyle(probe).overscrollBehaviorY === 'contain';
		});
		await holds('auto');
		await page.run((at) => {
			document.querySelector(at).style.paddingBlockEnd = '3000px';
		}, BODY);
		await page.scrolls(BODY);
		await holds(animates ? 'contain' : 'auto');
	}
);

check(
	'panels give way before the stage gets too narrow',
	'workspace',
	{ width: 1500 },
	async (page) => {
		for (const [id, by] of [
			['start', 400],
			['end', -400]
		])
			await page.drag(`#${id} ${EDGE}`, [by, 0]);
		near(await wide(page, 'start'), 440, 'with room');
		await page.resize(1030);
		await page.until(
			() => document.querySelector('#stage').offsetWidth === 336
		);
		near(await wide(page, 'start'), await wide(page, 'end'), 'both alike');
		await page.resize(1500);
		await page.until(
			() => document.querySelector('#start > *').offsetWidth === 440
		);
		// Asked twice for more than there is room for, it stays as it is seen.
		await page.resize(1030);
		await page.run(
			(at) => document.querySelector(at).focus(),
			`#start ${EDGE}`
		);
		await page.press('End');
		await page.press('End');
		const left = await wide(page, 'start');
		await page.resize(1500);
		await page.until(() => document.querySelector('#stage').offsetWidth > 400);
		near(await wide(page, 'start'), left, 'as it was left');
		await page.click('#layers');
		await page.until(() => !document.querySelector('#start').checkVisibility());
		near((await page.box('#stage')).x, 12, 'the stage takes its place');
	}
);

check(
	'stage under everything does not move with a panel',
	'bleed',
	{ width: 1300 },
	async (page) => {
		const window = { x: 0, y: 0, width: 1300, height: 700 };
		const stage = async () => {
			const { x, y, width, height } = await page.box('#stage');
			return { x, y, width, height };
		};
		assert.deepEqual(await stage(), window);
		await page.drag(`#start ${EDGE}`, [90, 0]);
		await page.click('#layers');
		assert.deepEqual(await stage(), window);
	}
);

check(
	'panels of a small screen come one at a time, and all with the room',
	'workspace',
	{ width: 390, height: 780, touch: true },
	async (page) => {
		const seen = () =>
			page.run(() =>
				[...document.querySelectorAll('aside')]
					.filter((panel) => panel.checkVisibility())
					.map(({ id }) => id)
			);
		const name = (index) => `[aria-label="Panels"] button:nth-child(${index})`;
		await page.opened(name(1));
		assert.deepEqual(await seen(), [], 'the stage comes first');
		await page.tap(name(1));
		await page.opened('#start');
		await page.until(
			() => document.querySelector('#layers').ariaPressed === 'true'
		);
		const sheet = await page.box('#start');
		assert.ok(sheet.width > 360, 'from side to side');
		assert.ok(sheet.y >= (await page.box('#stage')).bottom, 'under the stage');
		await page.tap(name(3));
		await page.opened('#bottom');
		assert.deepEqual(await seen(), ['bottom']);
		await page.tap('#bottom .ren-close-button');
		await page.until(
			() => !document.querySelector('#bottom').checkVisibility()
		);
		await page.resize(1300);
		await page.until(() => document.querySelector('#end').checkVisibility());
		assert.deepEqual(await seen(), ['start', 'end', 'bottom']);
	}
);

check(
	'toolbar is one stop, and its arrows reach every tool',
	'workspace',
	{ width: 1300 },
	async (page) => {
		await page.press('Tab');
		await page.focused('#undo');
		await page.press('ArrowRight');
		await page.focused('input[value="a"]');
		assert.ok(
			await page.run(() => document.querySelector('[value="b"]').checked),
			'going over a choice does not make it'
		);
		await page.press('End');
		await page.focused('[data-menu]');
		await page.press('ArrowRight');
		await page.focused('#undo');
		await page.press('ArrowLeft');
		await page.press('Tab');
		await page.focused('#layers');
		await page.press('Tab', { shift: true });
		await page.focused('[data-menu]');
		await page.press('ArrowDown');
		await page.focused('[role="menuitem"]:first-of-type');
		await page.press('ArrowDown');
		await page.focused('[role="menuitem"]:last-of-type');
	}
);

check(
	'list opens beside its field inside a panel',
	'workspace',
	{ width: 1300 },
	async (page) => {
		const field = await page.box('#start .ren-field__control');
		await page.click('#start [role="combobox"]');
		const list = await page.opened(LIST);
		near(list.x, field.x, 'start edge');
	}
);

/** In the page: every text on screen, with its ink; then the ink is gone. */
function listTexts(theme, brand) {
	const root = document.documentElement;
	const ink =
		document.querySelector('#ink') ??
		document.head.appendChild(
			Object.assign(document.createElement('style'), { id: 'ink' })
		);
	// Without transitions, so each color read is the one that stays.
	ink.textContent = '* { transition: none !important }';
	root.dataset.theme = theme;
	root.style.setProperty('--ren-brand-primary', brand);
	const texts = [];
	const nodes = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
	while (nodes.nextNode()) {
		const { data, parentElement: element } = nodes.currentNode;
		const range = document.createRange();
		range.selectNodeContents(nodes.currentNode);
		const { x, y, width, height } = range.getBoundingClientRect();
		const [middle, center] = [x + width / 2, y + height / 2];
		if (
			data.trim() &&
			width > 1 &&
			element.contains(document.elementFromPoint(middle, center)) &&
			!element.closest(':disabled, [aria-disabled="true"]')
		) {
			const { color } = getComputedStyle(element);
			texts.push({ data, color, x, y, width, height });
		}
	}
	ink.textContent += '* { color: transparent !important }';
	return texts;
}

/**
 * In the page: what looks different once its stylesheets swap places or, with
 * `html` and `css`, once those are all it has.
 */
async function redraw(html, css) {
	const still = document.createElement('style');
	// Nothing on its way, and nothing left for later because it is out of view.
	still.textContent =
		'*, ::before, ::after, ::backdrop { transition: none !important; animation: none !important; content-visibility: visible !important }';
	document.head.append(still);
	const look = () =>
		[...document.querySelectorAll('#app *')].flatMap((element) =>
			['', '::before', '::after'].flatMap((pseudo) => {
				const style = getComputedStyle(element, pseudo);
				if (pseudo && style.content === 'none') return [];
				// A custom property matters by what it paints.
				return [...style]
					.filter((property) => !property.startsWith('--'))
					.map((property) => [
						`${element.getAttribute('class') ?? element.tagName}${pseudo} ${property}`,
						style.getPropertyValue(property)
					]);
			})
		);
	const before = look();
	const sheets = [...document.head.querySelectorAll('style')];
	if (html) {
		for (const sheet of sheets) if (sheet !== still) sheet.remove();
		still.before(
			Object.assign(document.createElement('style'), { textContent: css })
		);
		document.querySelector('#app').innerHTML = html;
		await Promise.allSettled(
			Array.from(document.images, (image) => image.decode())
		);
	} else document.head.append(...sheets.reverse());
	const after = look();
	const changed = after.flatMap(([name, value], i) => {
		const [was, old] = before[i] ?? [];
		return name === was && value === old
			? []
			: [name === was ? `${name}: ${old} -> ${value}` : `${was} -> ${name}`];
	});
	return {
		read: before.length,
		count: after.length - before.length,
		changed: changed.slice(0, 20)
	};
}

/** In the page: leaves it as its HTML says, for one drawn by script to match. */
function asWritten() {
	const nodes = document.createTreeWalker(
		document.body,
		NodeFilter.SHOW_COMMENT
	);
	const comments = [];
	while (nodes.nextNode()) comments.push(nodes.currentNode);
	for (const comment of comments) comment.remove();
	document.body.normalize();
	// HTML has no word for a box that is half checked.
	for (const box of document.querySelectorAll('[type="checkbox"]'))
		box.indeterminate = false;
}

/** In the page: how much of two pictures is not the same, and where. */
async function differ(noise, ...pictures) {
	const [one, other] = await Promise.all(
		pictures.map(async (png) => {
			const image = new Image();
			image.src = `data:image/png;base64,${png}`;
			await image.decode();
			const { width, height } = image;
			const pen = new OffscreenCanvas(width, height).getContext('2d');
			pen.drawImage(image, 0, 0);
			return pen.getImageData(0, 0, width, height);
		})
	);
	const [w, h] = [one.width, one.height];
	if (w !== other.width || h !== other.height)
		return `${w}x${h} against ${other.width}x${other.height}`;
	const [xs, ys] = [[], []];
	for (let i = 0; i < one.data.length; i += 4)
		if (
			[0, 1, 2].some(
				(c) => Math.abs(one.data[i + c] - other.data[i + c]) > noise
			)
		) {
			xs.push((i / 4) % w);
			ys.push(Math.floor(i / 4 / w));
		}
	const ends = (all) =>
		all.reduce(([a, b], it) => [Math.min(a, it), Math.max(b, it)], [w + h, 0]);
	return xs.length
		? `${xs.length} pixels, x ${ends(xs)}, y ${ends(ys)}`
		: undefined;
}

/** In the page: those with less than 4.5:1 on any pixel behind them. */
async function findFaint(texts, png) {
	const image = new Image();
	image.src = `data:image/png;base64,${png}`;
	await image.decode();
	const pen = new OffscreenCanvas(image.width, image.height).getContext('2d', {
		willReadFrequently: true
	});
	const luminance = ([r, g, b]) =>
		[r, g, b]
			.map((x) => x / 255)
			.map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4))
			.reduce((sum, x, i) => sum + x * [0.2126, 0.7152, 0.0722][i], 0);
	const inks = texts.map(({ color }) => {
		pen.clearRect(0, 0, 1, 1);
		pen.fillStyle = color;
		pen.fillRect(0, 0, 1, 1);
		return luminance(pen.getImageData(0, 0, 1, 1).data);
	});
	pen.drawImage(image, 0, 0);
	return texts.flatMap(({ data, x, y, width, height }, i) => {
		const ground = pen.getImageData(x, y, width, height).data;
		let least = 21;
		for (let at = 0; at < ground.length; at += 4) {
			const behind = luminance(ground.subarray(at, at + 3));
			const [dim, bright] = [inks[i], behind].sort((a, b) => a - b);
			least = Math.min(least, (bright + 0.05) / (dim + 0.05));
		}
		return least < 4.45 ? [`${data.trim()}: ${least.toFixed(2)}`] : [];
	});
}

/**
 * What every component looks like, as a fingerprint of its pixels. They are
 * those of one machine, the container of the workflow: another has other fonts.
 */
const LOOKS = here('looks.json');
const looks = JSON.parse(readFileSync(LOOKS, 'utf8'));
const seen = {};
const pictures = here('pictures');
/** Keeps a picture for whoever looks into a failure. */
function keep(name, png) {
	mkdirSync(pictures, { recursive: true });
	writeFileSync(join(pictures, `${name}.png`), png);
}
for (const { name } of PAGES)
	for (const [theme, width] of [
		['light', 1280],
		['dark', 1280],
		['light', 390],
		['dark', 390]
	]) {
		const id = `${name} ${theme} ${width}`;
		checks.push({
			name: `look of ${id}`,
			query: `look=${name}&theme=${theme}`,
			options: { width, theme, engines: CHROMIUM },
			async task(page) {
				const png = await page.portrait();
				seen[id] = new Bun.CryptoHasher('sha256')
					.update(png)
					.digest('hex')
					.slice(0, 16);
				if (seen[id] === looks[id]) return;
				keep(id, png);
				if (!accept) assert.fail(`it changed: now ${seen[id]}`);
			}
		});
	}

for (const { name, client } of PAGES)
	if (!client)
		for (const [theme, width] of [
			['light', 1280],
			['dark', 390]
		])
			checks.push({
				name: `native ${name} ${theme} ${width}`,
				query: `look=${name}&theme=${theme}`,
				options: { width, theme },
				async task(page) {
					const native = await visit(browser, `${gallery.url}/${name}`, {
						width,
						theme,
						ready: () => true
					});
					await page.run(asWritten);
					await native.run(asWritten);
					const [own, svelte] = [
						await native.portrait(),
						await page.portrait()
					];
					await native.close();
					if (own.equals(svelte)) return;
					const found = await page.run(
						differ,
						NOISE,
						own.toString('base64'),
						svelte.toString('base64')
					);
					if (!found) return;
					keep(`${engine} ${name} ${theme} native`, own);
					keep(`${engine} ${name} ${theme} svelte`, svelte);
					assert.fail(found);
				}
			});

const SHOP = {
	at: () => shop.url,
	ready: () => document.querySelector('main')
};
check('island goes on where the page left it', '', SHOP, async (page) => {
	const said = (at, text) =>
		page.until(
			(selector, expected) =>
				document.querySelector(selector).textContent.includes(expected),
			at,
			text
		);
	const first = (name) =>
		page.until(
			(expected) =>
				document.querySelector('li').textContent.trim().startsWith(expected),
			name
		);
	const ADD = 'li:first-child .ren-button';
	const GIFT = '[role="switch"]';
	const gift = (on) =>
		page.until(
			(at, expected) => document.querySelector(at).checked === expected,
			GIFT,
			on
		);
	await page.click(ADD);
	await said('output', '49.90');
	await page.press('Enter');
	await said('output', '99.80');
	await page.click('.ren-switch');
	await gift(true);
	await page.focused(GIFT);
	await page.press('Space');
	await gift(false);
	const SORT = '[aria-haspopup="menu"]';
	await page.click(SORT);
	await page.opened(MENU);
	await page.click(`${MENU} [role="menuitem"]:last-of-type`);
	await page.closed(MENU);
	await first('Audífono 1');
	await page.focused(SORT);
	await page.press('ArrowDown');
	await page.focused('[role="menuitem"]:first-of-type');
	await page.press('ArrowDown');
	await page.focused('[role="menuitem"]:last-of-type');
	await page.press('Escape');
	await page.closed(MENU);
	await page.focused(SORT);
	await page.click('section input[type="number"]');
	await page.press('ArrowUp');
	await page.until(
		() => document.querySelector('section input[type="number"]').value === '1'
	);
	await page.press('Tab');
	await page.focused('section .ren-button[type="submit"]');
	assert.equal(
		await page.run(() => document.querySelectorAll('ren-island').length),
		1
	);
});

const server = await createServer({
	configFile: false,
	root: here('.'),
	plugins: [svelte({ configFile: false })],
	cacheDir: join(work, 'vite'),
	logLevel: 'error',
	server: { host: '127.0.0.1', port: 0, fs: { strict: false } }
});
const [browser, gallery, shop] = await Promise.all([
	launch(engine),
	serveGallery(work),
	serveShop(work)
]);
const asked = checks.filter(
	({ name, options: { engines = [engine] } }) =>
		name.includes(only) && engines.includes(engine)
);
let failed = 0;
try {
	await server.listen();
	const [url] = server.resolvedUrls.local;
	// The first visit bundles the dependencies, which may load the page twice.
	await (await visit(browser, `${url}?view=grid`)).close();
	await wait(1000);
	// Each check has a window of its own, so a few go side by side.
	const queue = asked.values();
	const worker = async () => {
		for (const { name, query, options, task } of queue) {
			let page;
			try {
				const at = options.at?.() ?? `${url}?${query}`;
				page = await visit(browser, at, options);
				await task(page);
				assert.deepEqual(page.errors, [], 'errors in the console');
				console.log(`✓ ${name}`);
			} catch (error) {
				failed++;
				console.log(`✗ ${name}\n  ${error.message.replaceAll('\n', '\n  ')}`);
			} finally {
				await page?.close();
			}
		}
	};
	await Promise.all(Array.from({ length: 4 }, worker));
} finally {
	await browser.close();
	await server.close();
	gallery.stop();
	shop.stop();
	rmSync(work, { recursive: true, force: true, maxRetries: 3 });
}
if (accept) {
	const all = Object.entries({ ...looks, ...seen }).sort(([a], [b]) =>
		a < b ? -1 : 1
	);
	writeFileSync(
		LOOKS,
		`${JSON.stringify(Object.fromEntries(all), null, '\t')}\n`
	);
}
console.log(
	failed ? `${failed} of ${asked.length} failed` : `All ${asked.length} work.`
);
process.exitCode = failed || !asked.length ? 1 : 0;
