// Drives an installed Chromium over its own pipe: nothing to download, nothing
// to keep in step. BROWSER=/path picks one; without it, the first found.
import { spawn } from 'node:child_process';
import { accessSync, constants } from 'node:fs';
import { delimiter, join } from 'node:path';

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

/** A Chromium driven over its own pipe, with its profile in `folder`. */
export function launch(folder) {
	const child = spawn(
		findBrowser(),
		[
			'--headless=new',
			'--remote-debugging-pipe',
			`--user-data-dir=${join(folder, 'profile')}`,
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
	PageUp: 33,
	PageDown: 34,
	End: 35,
	Home: 36,
	ArrowLeft: 37,
	ArrowUp: 38,
	ArrowRight: 39,
	ArrowDown: 40
};
export const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** One tab showing `url`, with the input of a person. */
export async function visit(
	browser,
	url,
	{ width = 1000, height = 700, touch, motion, forced }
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
			},
			{ name: 'forced-colors', value: forced ? 'active' : 'none' }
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
		send,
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
		/** Takes it, moves it that far and lets it go, unless it is to be held. */
		async drag(at, [right, down], { hold } = {}) {
			const [x, y] = await center(at);
			await mouse('mouseMoved', [x, y]);
			await mouse('mousePressed', [x, y], { button: 'left', clickCount: 1 });
			for (const part of [0.5, 1])
				await mouse('mouseMoved', [x + right * part, y + down * part], {
					button: 'left',
					buttons: 1
				});
			const drop = () =>
				mouse('mouseReleased', [x + right, y + down], {
					button: 'left',
					clickCount: 1
				});
			if (!hold) await drop();
			return drop;
		},
		async doubleClick(at) {
			const point = await center(at);
			await mouse('mouseMoved', point);
			for (const clickCount of [1, 2]) {
				await mouse('mousePressed', point, { button: 'left', clickCount });
				await mouse('mouseReleased', point, { button: 'left', clickCount });
			}
		},
		/** The window takes another size. */
		resize: (width, height = 700) =>
			send('Emulation.setDeviceMetricsOverride', {
				width,
				height,
				deviceScaleFactor: 1,
				mobile: Boolean(touch)
			}),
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
		/** What the eye gets in the box of an element: its pixels, edges aside. */
		async look(selector, edge = 0) {
			const { data } = await send('Page.captureScreenshot', { format: 'png' });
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
				data,
				selector,
				edge
			);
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
