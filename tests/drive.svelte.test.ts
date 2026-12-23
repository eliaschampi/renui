import { flushSync } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DriveFileCard, DriveFileList, DriveFilePreview } from '../src/lib';
import type { DriveFileItem, DriveFilePreviewItem } from '../src/lib';
import { cleanupRendered, press, render } from './helpers';

afterEach(() => {
	cleanupRendered();
	delete (navigator as unknown as Record<string, unknown>).pdfViewerEnabled;
});

const pdf: DriveFileItem = {
	code: 'f1',
	scope: 'user_private',
	name: 'report.pdf',
	type: 'doc',
	size: 1024,
	mime_type: 'application/pdf',
	parent_code: null,
	user_code: 'u1',
	deleted_at: null,
	created_at: '2026-11-20T10:00:00Z',
	updated_at: '2026-11-20T10:00:00Z'
};

const nextFrame = () =>
	new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

function hasPdfViewer(value: boolean): void {
	Object.defineProperty(navigator, 'pdfViewerEnabled', {
		configurable: true,
		value
	});
}

describe('DriveFilePreview', () => {
	it('navigates the PDF frame once, after the dialog is in place', async () => {
		hasPdfViewer(true);
		// Every move of an iframe that already has a source reloads it.
		let movedLoaded = 0;
		let navigations = 0;
		const observer = new MutationObserver((records) => {
			for (const record of records) {
				if (record.type === 'attributes') navigations++;
				for (const node of record.addedNodes) {
					if (!(node instanceof Element)) continue;
					const frame = node.matches('iframe')
						? node
						: node.querySelector('iframe');
					if (frame?.hasAttribute('src')) movedLoaded++;
				}
			}
		});
		observer.observe(document.body, {
			childList: true,
			subtree: true,
			attributes: true,
			attributeFilter: ['src']
		});

		render(DriveFilePreview, { open: true, file: pdf });
		await nextFrame();
		await nextFrame();
		observer.disconnect();

		const frame = document.querySelector('iframe')!;
		expect(frame.getAttribute('src')).toBe('/api/drive/f1/serve');
		expect(frame.title).toBe('report.pdf');
		expect(movedLoaded).toBe(0);
		expect(navigations).toBe(1);
	});

	it('offers the PDF in a new tab, the recovery when framing is blocked', () => {
		hasPdfViewer(true);
		render(DriveFilePreview, { open: true, file: pdf });
		const link = document.querySelector<HTMLAnchorElement>(
			'a[href="/api/drive/f1/serve"]'
		)!;
		expect(link.textContent!.trim()).toBe('Open in new tab');
		expect(link.target).toBe('_blank');
		expect(link.rel).toBe('noopener');
	});

	it('shows a fallback, not a blank frame, without a PDF viewer', () => {
		hasPdfViewer(false);
		const ondownload = vi.fn();
		render(DriveFilePreview, { open: true, file: pdf, ondownload });

		expect(document.querySelector('iframe')).toBeNull();
		expect(document.querySelector('[role="status"]')!.textContent).toContain(
			'This file cannot be shown here'
		);
		expect(
			document.querySelector('a[href="/api/drive/f1/serve"]')
		).not.toBeNull();
		const download = [...document.querySelectorAll('button')].find(
			(button) => button.textContent!.trim() === 'Download'
		)!;
		download.click();
		expect(ondownload).toHaveBeenCalledWith(pdf);
	});

	it('frames by the stored MIME type, not the file name', () => {
		hasPdfViewer(true);
		render(DriveFilePreview, {
			open: true,
			file: { ...pdf, mime_type: 'application/octet-stream' }
		});
		expect(document.querySelector('iframe')).toBeNull();
		expect(document.body.textContent).toContain(
			'Preview is not available for this file type'
		);
	});

	it('replaces an image that fails to load with the fallback', () => {
		render(DriveFilePreview, {
			open: true,
			file: { ...pdf, name: 'photo.png', type: 'img', mime_type: 'image/png' }
		});
		document.querySelector('img')!.dispatchEvent(new Event('error'));
		flushSync();

		expect(document.querySelector('img')).toBeNull();
		expect(document.querySelector('[role="status"]')!.textContent).toContain(
			'This file cannot be shown here'
		);
	});

	it('omits the Download button when ondownload is not provided', () => {
		render(DriveFilePreview, { open: true, file: pdf });
		const buttons = [...document.querySelectorAll('button')].map((b) =>
			b.textContent?.trim()
		);
		expect(buttons).not.toContain('Download');
	});

	it('accepts a minimal DriveFilePreviewItem and passes it to ondownload', () => {
		const item: DriveFilePreviewItem = {
			code: 'p1',
			name: 'diagram.png',
			type: 'img',
			size: 2048,
			mime_type: 'image/png',
			updated_at: '2026-12-17T19:05:00Z'
		};
		const ondownload = vi.fn();
		render(DriveFilePreview, {
			open: true,
			file: item,
			ondownload,
			serveUrl: (code) => `/preview/${code}`
		});

		const img = document.querySelector<HTMLImageElement>('img')!;
		expect(img.getAttribute('src')).toBe('/preview/p1');
		const download = [...document.querySelectorAll('button')].find(
			(button) => button.textContent?.trim() === 'Download'
		)!;
		download.click();
		expect(ondownload).toHaveBeenCalledExactlyOnceWith(item);
	});
});

describe('Drive file views', () => {
	it('lets the native button activate a click-only card with Enter', () => {
		const button = render(DriveFileCard, {
			file: pdf,
			onclick: vi.fn()
		}).querySelector('button')!;
		expect(press(button, 'Enter').defaultPrevented).toBe(false);
	});

	it('opens once with Enter when an open action is supplied', () => {
		const ondblclick = vi.fn();
		const onclick = vi.fn();
		const button = render(DriveFileCard, {
			file: pdf,
			onclick,
			ondblclick
		}).querySelector('button')!;
		expect(press(button, 'Enter').defaultPrevented).toBe(true);
		expect(ondblclick).toHaveBeenCalledExactlyOnceWith(pdf);
		expect(onclick).not.toHaveBeenCalled();
	});

	it('keeps the browser context menu available without a custom handler', () => {
		const button = render(DriveFileCard, { file: pdf }).querySelector(
			'button'
		)!;
		const event = new MouseEvent('contextmenu', {
			bubbles: true,
			cancelable: true
		});
		button.dispatchEvent(event);
		expect(event.defaultPrevented).toBe(false);
	});

	it('keeps a folder highlighted while a drag moves between its children', () => {
		const file: DriveFileItem = { ...pdf, type: 'dir' };
		const ondrop = vi.fn();
		const button = render(DriveFileCard, { file, ondrop }).querySelector(
			'button'
		)!;
		function drag(type: string) {
			button.dispatchEvent(
				new Event(type, { bubbles: true, cancelable: true })
			);
			flushSync();
		}

		drag('dragenter');
		drag('dragenter');
		drag('dragleave');
		expect(button.classList.contains('ren-drive-file-card--drop-target')).toBe(
			true
		);
		drag('drop');
		expect(button.classList.contains('ren-drive-file-card--drop-target')).toBe(
			false
		);
		expect(ondrop).toHaveBeenCalledExactlyOnceWith(expect.any(Event), file);
		drag('dragstart');
		drag('dragenter');
		drag('drop');
		expect(ondrop).toHaveBeenCalledTimes(1);
	});

	it('takes a drop on any cell of a folder in the list, and on no file', () => {
		const onfiledrop = vi.fn();
		const list = render(DriveFileList, {
			files: [{ ...pdf, code: 'folder', type: 'dir' }, pdf],
			selectedFiles: [],
			onfiledrop
		});
		for (const cell of list.querySelectorAll('tbody td'))
			cell.dispatchEvent(new Event('drop', { bubbles: true }));
		expect(onfiledrop.mock.calls.map(([, { code }]) => code)).toEqual(
			Array(4).fill('folder')
		);
	});

	it('identifies the file tag by name in both card and list views', () => {
		const file = { ...pdf, tag: 'fb7185' };
		const card = render(DriveFileCard, { file });
		const list = render(DriveFileList, { files: [file], selectedFiles: [] });
		for (const view of [card, list])
			expect(view.textContent).toContain('Favorites');
	});
});
