// A page of any engine, with the input of a person.
import * as engines from 'playwright';

export const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** @param {'chromium' | 'firefox' | 'webkit'} engine */
export const launch = (engine) =>
	engines[engine].launch({
		// It paints over what it has where a page grows, and round corners come out
		// of that with other pixels now and then.
		args: engine === 'chromium' ? ['--disable-partial-raster'] : []
	});

/** One tab showing `url`. */
export async function visit(
	browser,
	url,
	{
		width = 1000,
		height = 700,
		touch = false,
		motion,
		forced,
		contrast,
		theme,
		ready = () => document.documentElement.dataset.ready !== undefined
	} = {}
) {
	const engine = browser.browserType().name();
	const [isFirefox, isSafari] = [engine === 'firefox', engine === 'webkit'];
	const context = await browser.newContext({
		viewport: { width, height },
		hasTouch: touch,
		// Firefox has no such mode: there a phone is a narrow window with touch.
		...(isFirefox ? {} : { isMobile: touch }),
		reducedMotion: motion ? 'no-preference' : 'reduce',
		forcedColors: forced ? 'active' : 'none',
		contrast: contrast ? 'more' : 'no-preference',
		colorScheme: theme ?? 'light',
		timezoneId: 'UTC'
	});
	const page = await context.newPage();
	const errors = [];
	page.on('pageerror', (error) => errors.push(String(error)));
	page.on('console', (message) => {
		if (message.type() === 'error') errors.push(message.text());
	});
	await page.goto(url);

	/** Runs `task` in the page. */
	const run = (task, ...args) =>
		page.evaluate(`(${task})(...${JSON.stringify(args)})`);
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
	const picture = async () => (await page.screenshot()).toString('base64');

	await until(ready);
	return {
		run,
		until,
		box,
		errors,
		picture,
		/** What only Chromium lets a program ask of it. */
		devtools: () => context.newCDPSession(page),
		print: () => page.emulateMedia({ media: 'print' }),
		hover: async (at) => page.mouse.move(...(await center(at))),
		click: async (at, button = 'left') =>
			page.mouse.click(...(await center(at)), { button }),
		doubleClick: async (at) => page.mouse.dblclick(...(await center(at))),
		/** Takes it, moves it that far and lets it go, unless it is to be held. */
		async drag(at, [right, down], { hold } = {}) {
			const [x, y] = await center(at);
			await page.mouse.move(x, y);
			await page.mouse.down();
			await page.mouse.move(x + right, y + down, { steps: 2 });
			const drop = () => page.mouse.up();
			if (!hold) await drop();
			return drop;
		},
		/** The window takes another size. */
		resize: (width, height = 700) => page.setViewportSize({ width, height }),
		tap: async (at) => page.touchscreen.tap(...(await center(at))),
		/** Safari walks links too only with Option held, as its users know. */
		press: (key, { shift } = {}) =>
			page.keyboard.press(
				[isSafari && key === 'Tab' && 'Alt', shift && 'Shift', key]
					.filter(Boolean)
					.join('+')
			),
		/** What the eye gets in the box of an element: its pixels, edges aside. */
		async look(selector, edge = 0) {
			return run(
				async (png, at, inset) => {
					const image = new Image();
					image.src = `data:image/png;base64,${png}`;
					await image.decode();
					const box = document.querySelector(at).getBoundingClientRect();
					const width = Math.round(box.width) - 2 * inset;
					const height = Math.round(box.height) - 2 * inset;
					const pen = new OffscreenCanvas(width, height).getContext('2d');
					const [x, y] = [box.x, box.y].map((side) => Math.round(side) + inset);
					pen.drawImage(image, -x, -y);
					return [...pen.getImageData(0, 0, width, height).data];
				},
				await picture(),
				selector,
				edge
			);
		},
		choose: (selector, files) => page.setInputFiles(selector, files),
		said: (text) =>
			until(
				(expected) =>
					document.querySelector('#said').textContent.trim() === expected,
				text
			),
		focused: (selector) =>
			until((at) => document.activeElement?.matches(at), selector),
		opened: (selector) => until(topmost, selector),
		/** What scrolls knows it: a timeline starts on the frame after. */
		scrolls: (selector) =>
			until(
				(at) =>
					document
						.querySelector(at)
						.getAnimations()
						.every(({ currentTime }) => currentTime !== null),
				selector
			),
		closed: (selector) => until((at) => !document.querySelector(at), selector),
		/** The whole page as it is, once nothing in it moves. */
		async portrait() {
			await run(async () => {
				await document.fonts.ready;
				await Promise.allSettled(
					Array.from(document.images, (image) => image.decode())
				);
			});
			return page.screenshot({ fullPage: true, animations: 'disabled' });
		},
		close: () => context.close()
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
