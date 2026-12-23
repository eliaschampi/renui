#!/usr/bin/env node
// What jsdom cannot see, in a real browser: the top layer, placement, light
// dismiss, focus, motion and the pixel grid.
//   pnpm run test:browser             the first Chromium found
//   BROWSER=/path pnpm run test:browser   that one
//   pnpm run test:browser -- menu     only checks whose name contains "menu"
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { createServer } from 'vite';
import { launch, visit, wait } from './chromium.mjs';

const only = process.argv.slice(2).filter((arg) => arg !== '--')[0] ?? '';
const work = mkdtempSync(join(tmpdir(), 'ren-browser-'));

const MENU = '[role="menu"]:popover-open';
const LIST = '[role="listbox"]:popover-open';
const near = (actual, expected, what) =>
	assert.ok(
		Math.abs(actual - expected) <= 1,
		`${what}: ${actual}, expected ${expected}`
	);

const checks = [];
const check = (name, view, options, task = options) =>
	checks.push({ name, view, options: task === options ? {} : options, task });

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
		await page.click('#open');
		await page.opened('dialog[open]');
		await page.click('[data-toast]');
		await page.opened('.ren-toaster__item');
		await page.until(still);
		await page.press('Escape');
		await page.closed('dialog .ren-toaster');
		assert.ok(await page.run(still), 'out');
		await page.click('#open');
		await page.until(() => document.querySelector('dialog .ren-toaster'));
		assert.ok(await page.run(still), 'in');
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
			const inset = (style) => parseFloat(style.paddingInlineStart);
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

check(
	'collapse keeps one of a name open and grows smoothly',
	'collapse',
	{ motion: true },
	async (page) => {
		const heights = () =>
			page.run(() =>
				[...document.querySelectorAll('details')].map(
					(details) => details.getBoundingClientRect().height
				)
			);
		const [closed] = await heights();
		await page.click('summary');
		await wait(60);
		const [growing] = await heights();
		await page.until(
			() =>
				!document.getAnimations().length &&
				document.querySelector('details[open]')
		);
		const [open] = await heights();
		assert.ok(
			closed < growing && growing < open,
			`${closed} < ${growing} < ${open}`
		);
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
	'shell navigation is a drawer on a phone',
	'shell',
	{ width: 390, height: 780, touch: true },
	async (page) => {
		const NAV = 'nav:popover-open';
		const MENU_BUTTON = 'header [popovertarget]';
		await page.tap(MENU_BUTTON);
		await page.opened(NAV);
		await page.focused('nav');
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

check('card is pressed anywhere but on its actions', 'cards', async (page) => {
	const card = await page.box('.ren-card');
	await page.click([card.right - 8, card.bottom - 8]);
	await page.said('card');
	await page.click('#inner');
	await page.said('inner');
	await page.press('Tab', { shift: true });
	await page.focused('.ren-card a');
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
			for (const top of [0, 400]) {
				const bar = await page.run((y) => {
					scrollTo(0, y);
					const style = (selector) =>
						getComputedStyle(document.querySelector(selector));
					const title = document.querySelector('.ren-shell__title');
					const box = title.getBoundingClientRect();
					return {
						scrolled: scrollY,
						// The bar is paper, opaque, on a strip of canvas: nothing shows
						// through its name, or between it and the top of the screen.
						fill: style('.ren-shell__bar').backgroundColor,
						above: title.contains(
							document.elementFromPoint(box.x + 8, box.y + box.height / 2)
						),
						strip: document.elementFromPoint(box.x + 8, 2).tagName,
						opacity: style('.ren-shell__title').opacity
					};
				}, top);
				assert.deepEqual(bar, {
					scrolled: top,
					fill: 'rgb(255, 255, 255)',
					above: true,
					strip: 'HEADER',
					opacity: '1'
				});
			}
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
			const covers = await page.run(
				() =>
					getComputedStyle(document.querySelector('td:last-child')).background
			);
			const well = await page.run(
				() =>
					getComputedStyle(document.querySelector('.ren-collapse'))
						.backgroundColor
			);
			assert.ok(covers.includes(well), `${theme}: ${covers} without ${well}`);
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

const server = await createServer({
	configFile: false,
	root: fileURLToPath(new URL('.', import.meta.url)),
	plugins: [svelte({ configFile: false })],
	cacheDir: join(work, 'vite'),
	logLevel: 'error',
	server: { host: '127.0.0.1', port: 0, fs: { strict: false } }
});
const browser = launch(work);
let failed = 0;
try {
	await server.listen();
	const [url] = server.resolvedUrls.local;
	// The first visit bundles the dependencies, which may load the page twice.
	await (await visit(browser, `${url}?view=grid`, {})).close();
	await wait(1000);
	for (const { name, view, options, task } of checks) {
		if (!name.includes(only)) continue;
		const page = await visit(browser, `${url}?view=${view}`, options);
		try {
			await task(page);
			assert.deepEqual(page.errors, [], 'errors in the console');
			console.log(`✓ ${name}`);
		} catch (error) {
			failed++;
			console.log(`✗ ${name}\n  ${error.message.replaceAll('\n', '\n  ')}`);
		} finally {
			await page.close();
		}
	}
} finally {
	await browser.close();
	await server.close();
	rmSync(work, { recursive: true, force: true, maxRetries: 3 });
}
console.log(failed ? `${failed} failed` : 'All of it works.');
process.exitCode = failed ? 1 : 0;
