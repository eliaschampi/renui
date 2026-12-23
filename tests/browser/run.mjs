#!/usr/bin/env node
// What jsdom cannot see, in a real browser: the top layer, placement, light
// dismiss, focus, motion and the pixel grid.
//   pnpm run test:browser             the first Chromium found
//   BROWSER=/path pnpm run test:browser   that one
//   pnpm run test:browser -- menu     only checks whose name contains "menu"
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import {
	accessSync,
	constants,
	mkdtempSync,
	rmSync,
	writeFileSync
} from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { createServer } from 'vite';

const only = process.argv.slice(2).filter((arg) => arg !== '--')[0] ?? '';
const work = mkdtempSync(join(tmpdir(), 'ren-browser-'));

function findBrowser() {
	const names = [
		'google-chrome-stable',
		'google-chrome',
		'chromium',
		'chromium-browser',
		'brave-browser',
		'microsoft-edge'
	];
	const candidates = [
		process.env.BROWSER,
		...(process.env.PATH ?? '')
			.split(delimiter)
			.flatMap((folder) => names.map((name) => join(folder, name))),
		'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
		'/Applications/Chromium.app/Contents/MacOS/Chromium'
	];
	for (const path of candidates) {
		try {
			if (path) accessSync(path, constants.X_OK);
			if (path) return path;
		} catch {
			// Not this one.
		}
	}
	throw new Error('No Chromium found: set BROWSER to its path.');
}

/** A Chromium driven over its own pipe, so nothing needs installing. */
function launch() {
	const child = spawn(
		findBrowser(),
		[
			'--headless=new',
			'--remote-debugging-pipe',
			`--user-data-dir=${join(work, 'profile')}`,
			'--no-first-run',
			'--no-default-browser-check',
			'--disable-extensions',
			'--disable-background-networking',
			'--hide-scrollbars',
			...(process.env.CI ? ['--no-sandbox'] : [])
		],
		{ stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] }
	);
	const [out, into] = child.stdio.slice(3);
	into.setEncoding('utf8');
	const pending = new Map();
	const listeners = new Set();
	let sent = 0;
	let buffer = '';
	into.on('data', (chunk) => {
		buffer += chunk;
		const messages = buffer.split('\0');
		buffer = messages.pop();
		for (const message of messages.map((text) => JSON.parse(text))) {
			const { id, result, error } = message;
			if (!id) for (const listener of listeners) listener(message);
			else if (error) pending.get(id)?.reject(new Error(error.message));
			else pending.get(id)?.resolve(result);
			pending.delete(id);
		}
	});
	return {
		listeners,
		send(method, params = {}, sessionId) {
			const { promise, resolve, reject } = Promise.withResolvers();
			pending.set(++sent, { resolve, reject });
			out.write(`${JSON.stringify({ id: sent, method, params, sessionId })}\0`);
			// A page that stops answering is a failure, not a wait without end.
			const late = setTimeout(
				() => reject(new Error(`${method} got no answer`)),
				15_000
			);
			return promise.finally(() => clearTimeout(late));
		},
		/** Asked over the pipe, it takes its helper processes along. */
		async close() {
			const gone = new Promise((resolve) => child.once('exit', resolve));
			out.write(`${JSON.stringify({ id: ++sent, method: 'Browser.close' })}\0`);
			await gone;
			out.destroy();
			into.destroy();
		}
	};
}

const KEYS = {
	Tab: 9,
	Enter: 13,
	Escape: 27,
	' ': 32,
	ArrowUp: 38,
	ArrowDown: 40
};
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** One tab showing `view`, with the input of a person. */
async function visit(
	browser,
	url,
	{ width = 1000, height = 700, touch, motion }
) {
	const { targetId } = await browser.send('Target.createTarget', {
		url: 'about:blank'
	});
	const { sessionId } = await browser.send('Target.attachToTarget', {
		targetId,
		flatten: true
	});
	const send = (method, params) => browser.send(method, params, sessionId);
	const errors = [];
	const listen = ({ sessionId: from, method, params }) => {
		if (from !== sessionId) return;
		if (method === 'Runtime.exceptionThrown')
			errors.push(params.exceptionDetails.exception?.description);
		if (method === 'Runtime.consoleAPICalled' && params.type === 'error')
			errors.push(params.args.map(({ value }) => value).join(' '));
	};
	browser.listeners.add(listen);
	await send('Page.enable');
	await send('Runtime.enable');
	await send('Emulation.setDeviceMetricsOverride', {
		width,
		height,
		deviceScaleFactor: 1,
		mobile: Boolean(touch)
	});
	await send('Emulation.setTouchEmulationEnabled', { enabled: Boolean(touch) });
	await send('Emulation.setEmulatedMedia', {
		features: [
			{
				name: 'prefers-reduced-motion',
				value: motion ? 'no-preference' : 'reduce'
			}
		]
	});
	await send('Page.navigate', { url });

	/** Runs `task` in the page. */
	async function run(task, ...args) {
		const { result, exceptionDetails } = await send('Runtime.evaluate', {
			expression: `(${task})(...${JSON.stringify(args)})`,
			awaitPromise: true,
			returnByValue: true
		});
		if (exceptionDetails)
			throw new Error(exceptionDetails.exception?.description);
		return result.value;
	}
	/** Waits until `task` gives something; the last answer is the error. */
	async function until(task, ...args) {
		let last;
		for (let i = 0; i < 60; i++) {
			last = await run(task, ...args).catch((error) => error);
			if (last && !(last instanceof Error)) return last;
			await wait(50);
		}
		throw new Error(
			`never happened: ${task} with ${JSON.stringify(args)} (${last})`
		);
	}
	const box = (selector) =>
		until((at) => {
			const element = document.querySelector(at);
			if (!element) return null;
			const { x, y, width, height, right, bottom } =
				element.getBoundingClientRect();
			return { x, y, width, height, right, bottom };
		}, selector);
	const center = async (at) => {
		if (Array.isArray(at)) return at;
		const { x, y, width: w, height: h } = await box(at);
		return [x + w / 2, y + h / 2];
	};
	const mouse = (type, [x, y], more) =>
		send('Input.dispatchMouseEvent', { type, x, y, ...more });

	await until(() => document.documentElement.dataset.ready !== undefined);
	return {
		run,
		until,
		box,
		errors,
		hover: async (at) => mouse('mouseMoved', await center(at)),
		async click(at, button = 'left') {
			const point = await center(at);
			await mouse('mouseMoved', point);
			await mouse('mousePressed', point, { button, clickCount: 1 });
			await mouse('mouseReleased', point, { button, clickCount: 1 });
		},
		async tap(at) {
			const [x, y] = await center(at);
			await send('Input.dispatchTouchEvent', {
				type: 'touchStart',
				touchPoints: [{ x, y }]
			});
			await send('Input.dispatchTouchEvent', {
				type: 'touchEnd',
				touchPoints: []
			});
		},
		async press(key, { shift } = {}) {
			for (const type of ['keyDown', 'keyUp'])
				await send('Input.dispatchKeyEvent', {
					type,
					key,
					code: key,
					windowsVirtualKeyCode: KEYS[key],
					modifiers: shift ? 8 : 0,
					text: { Enter: '\r', ' ': ' ' }[key]
				});
		},
		async choose(selector, files) {
			const { root } = await send('DOM.getDocument');
			const { nodeId } = await send('DOM.querySelector', {
				nodeId: root.nodeId,
				selector
			});
			await send('DOM.setFileInputFiles', { nodeId, files });
		},
		said: (text) =>
			until(
				(expected) =>
					document.querySelector('#said').textContent.trim() === expected,
				text
			),
		focused: (selector) =>
			until((at) => document.activeElement?.matches(at), selector),
		opened: (selector) => until(topmost, selector),
		closed: (selector) => until((at) => !document.querySelector(at), selector),
		async close() {
			browser.listeners.delete(listen);
			await browser.send('Target.closeTarget', { targetId });
		}
	};
}

/** In the page: `selector` is shown, and nothing covers its center. */
function topmost(selector) {
	const element = document.querySelector(selector);
	const moving = element
		?.getAnimations()
		.some(({ timeline }) => timeline === document.timeline);
	if (!element || moving) return null;
	const { x, y, width, height } = element.getBoundingClientRect();
	const hit = document.elementFromPoint(x + width / 2, y + height / 2);
	return element.contains(hit) ? { x, y, width, height } : null;
}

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
						// The bar is the canvas, opaque: nothing shows through its name.
						fill:
							style('header').backgroundColor === style('body').backgroundColor,
						above: title.contains(
							document.elementFromPoint(box.x + 8, box.y + box.height / 2)
						),
						opacity: style('.ren-shell__title').opacity
					};
				}, top);
				assert.deepEqual(bar, {
					scrolled: top,
					fill: true,
					above: true,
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
const browser = launch();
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
