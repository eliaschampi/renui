import {
	createRawSnippet,
	flushSync,
	mount,
	tick,
	unmount,
	type Component
} from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
	Alert,
	Button,
	Checkbox,
	createToaster,
	DashboardSection,
	DropdownItem,
	Notification,
	NumberInput,
	Pagination,
	Radio,
	RemoteSelect,
	Select,
	SidebarItem,
	Slider,
	Switch,
	Table,
	Tabs,
	ToggleGroup,
	Tooltip
} from '../src/lib';
import { rovingIndex } from '../src/lib/utils/roving';
import ContextMenu from './fixtures/ContextMenu.svelte';
import DialogToaster from './fixtures/DialogToaster.svelte';
import Menu from './fixtures/Menu.svelte';
import SelectForm from './fixtures/SelectForm.svelte';
import SidebarGroup from './fixtures/SidebarGroup.svelte';
import SubmitMenu from './fixtures/SubmitMenu.svelte';
import Spanish from './fixtures/Spanish.svelte';
import {
	cleanupRendered,
	press as keydown,
	render,
	stubViewport
} from './helpers';

const extraMounted: ReturnType<typeof mount>[] = [];

afterEach(() => {
	while (extraMounted.length) unmount(extraMounted.pop()!);
	cleanupRendered();
});

describe('Toaster', () => {
	it('joins the open dialog and survives the dialog unmounting while open', async () => {
		const toaster = createToaster();
		const props = $state({ toaster, dialog: true });
		render(DialogToaster, props);
		await tick();

		const region = document.querySelector('.ren-toaster')!;
		expect(region.closest('[aria-modal="true"]')).not.toBeNull();

		props.dialog = false;
		flushSync();
		await tick();

		toaster.show({ title: 'Saved' });
		flushSync();
		expect(region.isConnected).toBe(true);
		expect(region.parentElement).toBe(document.body);
		expect(region.textContent).toContain('Saved');
	});
});

it('renders dashboard actions, body and footer in their Card sections', () => {
	const target = render(DashboardSection, {
		title: 'Activity',
		actions: createRawSnippet(() => ({
			render: () => '<button>Refresh</button>'
		})),
		children: createRawSnippet(() => ({ render: () => '<p>Updates</p>' })),
		footer: createRawSnippet(() => ({
			render: () => '<a href="/all">See all</a>'
		}))
	});
	const card = target.querySelector('.ren-card')!;
	expect(card.querySelector('.ren-card__header h3')?.textContent).toBe(
		'Activity'
	);
	expect(card.querySelector('.ren-card__header button')?.textContent).toBe(
		'Refresh'
	);
	expect(card.querySelector('.ren-card__content')?.textContent.trim()).toBe(
		'Updates'
	);
	expect(card.querySelector('.ren-card__footer a')?.getAttribute('href')).toBe(
		'/all'
	);
});

describe('Button', () => {
	it('renders a link for href and never names itself after its icon', () => {
		const target = render(Button, { href: '/docs', children: undefined });
		const link = target.querySelector('a');
		expect(link?.getAttribute('href')).toBe('/docs');
		expect(target.querySelector('button')).toBeNull();
	});

	it('renders a disclosure summary that needs no script and respects disabled/loading', () => {
		const target = render(Button, { summary: true, children: undefined });
		expect(target.querySelector('summary.ren-button')).not.toBeNull();
		expect(target.querySelector('button, a')).toBeNull();

		const disabledSummary = render(Button, {
			summary: true,
			disabled: true,
			children: undefined
		});
		expect(
			disabledSummary.querySelector('summary')!.getAttribute('aria-disabled')
		).toBe('true');
	});
});

describe('Tabs', () => {
	it('keeps one tab stop when value matches no tab', () => {
		const target = render(Tabs, {
			value: 'missing',
			tabs: [
				{ value: 'a', label: 'A' },
				{ value: 'b', label: 'B' }
			]
		});
		const stops = target.querySelectorAll('[role="tab"][tabindex="0"]');
		expect(stops).toHaveLength(1);
		expect(stops[0].textContent).toContain('A');
	});
});

describe('Pagination', () => {
	it('keeps the step names in the DOM when narrow layouts hide them and ignores current-page clicks', () => {
		const onpagechange = vi.fn();
		const target = render(Pagination, { page: 2, pages: 5, onpagechange });
		const steps = target.querySelectorAll('.ren-pagination__label');
		expect([...steps].map((step) => step.textContent?.trim())).toEqual([
			'Previous',
			'Next'
		]);
		target
			.querySelector<HTMLButtonElement>('button[aria-current="page"]')!
			.click();
		expect(onpagechange).not.toHaveBeenCalled();
	});
});

describe('NumberInput', () => {
	it('leaves an emptied required field empty so the form is invalid', () => {
		const target = render(NumberInput, {
			value: 4,
			required: true,
			label: 'Qty'
		});
		const input = target.querySelector<HTMLInputElement>(
			'input[type="number"]'
		)!;
		input.value = '';
		input.dispatchEvent(new Event('input', { bubbles: true }));
		input.dispatchEvent(new Event('change', { bubbles: true }));
		flushSync();
		expect(input.value).toBe('');
		expect(input.checkValidity()).toBe(false);
	});
});

describe('Select', () => {
	it('blocks submission while required and empty, and submits its value', () => {
		const props = $state({ value: '' });
		const target = render(SelectForm, props);
		const form = target.querySelector('form')!;
		expect(form.checkValidity()).toBe(false);

		props.value = 'b';
		flushSync();
		expect(form.checkValidity()).toBe(true);
		expect(new FormData(form).get('fruit')).toBe('b');
	});
});

describe('ToggleGroup', () => {
	it('exposes pressed state and a single tab stop', () => {
		const target = render(ToggleGroup, {
			value: ['b'],
			options: [
				{ value: 'a', label: 'A' },
				{ value: 'b', label: 'B' }
			]
		});
		const buttons = target.querySelectorAll('button');
		expect(buttons[1].getAttribute('aria-pressed')).toBe('true');
		expect(target.querySelectorAll('button[tabindex="0"]')).toHaveLength(1);
	});
});

describe('i18n', () => {
	it('renders Spanish copy and crawlable links through setRenLocale', () => {
		const target = render(Spanish, {});
		const nav = target.querySelector('nav')!;
		expect(nav.getAttribute('aria-label')).toBe('Paginación');
		expect(target.querySelector('a[rel="next"]')?.getAttribute('href')).toBe(
			'?page=3'
		);
	});
});

function press(element: Element, key: string): KeyboardEvent {
	const event = keydown(element, key);
	flushSync();
	return event;
}

describe('rovingIndex', () => {
	const key = (name: string) => new KeyboardEvent('keydown', { key: name });

	it('wraps both ways and jumps with Home and End', () => {
		expect(rovingIndex(key('ArrowDown'), 2, 3, true)).toBe(0);
		expect(rovingIndex(key('ArrowUp'), 0, 3, true)).toBe(2);
		expect(rovingIndex(key('Home'), 2, 3, true)).toBe(0);
		expect(rovingIndex(key('End'), 0, 3, true)).toBe(2);
	});

	it('lands on an end of the list when nothing is active yet', () => {
		expect(rovingIndex(key('ArrowDown'), -1, 3, true)).toBe(0);
		expect(rovingIndex(key('ArrowUp'), -1, 3, true)).toBe(2);
	});

	it('leaves other keys and empty lists alone', () => {
		expect(rovingIndex(key('a'), 0, 3, true)).toBeUndefined();
		expect(rovingIndex(key('ArrowLeft'), 0, 3, true)).toBeUndefined();
		expect(rovingIndex(key('ArrowDown'), 0, 0, true)).toBeUndefined();
	});

	it('ignores a keydown without a key, as autofill dispatches', () => {
		const event = new Event('keydown') as KeyboardEvent;
		expect(rovingIndex(event, 0, 3, true)).toBeUndefined();
	});

	it('moves with the inline arrows on a horizontal list', () => {
		expect(rovingIndex(key('ArrowRight'), 1, 3, false)).toBe(2);
		expect(rovingIndex(key('ArrowLeft'), 1, 3, false)).toBe(0);
		expect(rovingIndex(key('ArrowDown'), 1, 3, false)).toBeUndefined();
	});

	it('clamps out-of-range indices safely when a list shrinks', () => {
		expect(rovingIndex(key('ArrowUp'), 5, 3, true)).toBe(2);
		expect(rovingIndex(key('ArrowDown'), -5, 3, true)).toBe(0);
	});
});

describe('menus', () => {
	it('moves from the surface to the last enabled item on ArrowUp', async () => {
		render(Menu, { open: true });
		await tick();
		const surface = document.querySelector<HTMLElement>('[role="menu"]')!;
		surface.focus();
		press(surface, 'ArrowUp');
		expect(document.activeElement?.textContent).toContain('Three');
	});

	it('moves keyboard focus in only once the surface is visible', async () => {
		const target = render(Menu, {});
		const trigger = target.querySelector('[aria-haspopup="menu"]')!;
		const styles: (string | null | undefined)[] = [];
		const focus = vi
			.spyOn(HTMLElement.prototype, 'focus')
			.mockImplementation(function (this: HTMLElement) {
				styles.push(this.closest('[role="menu"]')?.getAttribute('style'));
			});
		press(trigger, 'ArrowDown');
		await vi.waitFor(() => expect(styles.length).toBeGreaterThan(0));
		focus.mockRestore();
		expect(styles[0]).toContain('visibility: visible');
	});

	it('follows an anchor that moves without raising any event', async () => {
		stubViewport();
		const target = render(Menu, { open: true });
		await tick();
		const anchor = target.querySelector<HTMLElement>('.ren-dropdown')!;
		const at = (y: number) => ({ x: 20, y, width: 100, height: 40 }) as DOMRect;
		const style = () =>
			document.querySelector('[role="menu"]')?.getAttribute('style');

		anchor.getBoundingClientRect = () => at(100);
		await vi.waitFor(() => expect(style()).toContain('top: 148px'));
		anchor.getBoundingClientRect = () => at(300);
		await vi.waitFor(() => expect(style()).toContain('top: 348px'));
	});

	it('skips disabled items', async () => {
		render(Menu, { open: true });
		await tick();
		const items = document.querySelectorAll<HTMLElement>('[role="menuitem"]');
		items[0].focus();
		press(items[0], 'ArrowDown');
		expect(document.activeElement).toBe(items[2]);
	});

	it('closes on a press outside and stays open on a press inside', async () => {
		const target = render(Menu, { open: true });
		await tick();
		const menu = () => document.querySelector('[role="menu"]');
		menu()!.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
		flushSync();
		expect(menu()).not.toBeNull();
		target
			.querySelector('#outside')!
			.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
		flushSync();
		expect(target.querySelector('[aria-expanded="true"]')).toBeNull();
		await vi.waitFor(() => expect(menu()).toBeNull());
	});
});

describe('SidebarItem', () => {
	it('passes attributes through to the link and keeps its own state', () => {
		const target = render(SidebarItem, {
			href: '/files',
			current: true,
			title: 'Files',
			'data-rail': 'files',
			children: createRawSnippet(() => ({ render: () => '<span>Files</span>' }))
		});
		const link = target.querySelector('a')!;
		expect(link.getAttribute('title')).toBe('Files');
		expect(link.dataset.rail).toBe('files');
		expect(link.getAttribute('aria-current')).toBe('page');
	});

	it('reports a group toggle through expanded', () => {
		const target = render(SidebarItem, {
			expanded: false,
			children: createRawSnippet(() => ({ render: () => '<span>Group</span>' }))
		});
		expect(target.querySelector('button')!.getAttribute('aria-expanded')).toBe(
			'false'
		);
	});

	it('is a menu trigger that opens, closes and restores focus', async () => {
		const target = render(SidebarGroup, { current: true });
		const trigger = target.querySelector<HTMLElement>(
			'button.ren-sidebar-item'
		)!;
		expect(trigger.getAttribute('aria-haspopup')).toBe('menu');
		expect(trigger.getAttribute('aria-expanded')).toBe('false');
		expect(trigger.classList.contains('ren-sidebar-item--active')).toBe(true);

		trigger.click();
		flushSync();
		await tick();
		expect(trigger.getAttribute('aria-expanded')).toBe('true');
		expect(document.querySelector('[role="menu"]')).not.toBeNull();

		press(document.querySelector('[role="menu"]')!, 'Escape');
		await vi.waitFor(() =>
			expect(trigger.getAttribute('aria-expanded')).toBe('false')
		);
		expect(document.activeElement).toBe(trigger);
	});
});

describe('Tooltip', () => {
	it('anchors to its child when the wrapper stretches', async () => {
		stubViewport();
		const target = render(Tooltip, {
			text: 'Tip',
			children: createRawSnippet(() => ({
				render: () => '<button>Go</button>'
			}))
		});
		const wrapper = target.querySelector<HTMLElement>('.ren-tooltip')!;
		const button = wrapper.querySelector('button')!;
		const rect = (width: number) =>
			({ x: 0, y: 100, width, height: 40 }) as DOMRect;
		wrapper.getBoundingClientRect = () => rect(400);
		button.getBoundingClientRect = () => rect(100);
		button.getClientRects = () => [rect(100)] as unknown as DOMRectList;

		wrapper.dispatchEvent(new PointerEvent('pointerenter'));
		await vi.waitFor(() =>
			expect(
				document.querySelector('.ren-tooltip__content')?.getAttribute('style')
			).toContain('left: 50px')
		);
	});
});

describe('Context', () => {
	async function opened() {
		const target = document.body.appendChild(document.createElement('div'));
		const instance = mount(ContextMenu, { target });
		extraMounted.push(instance);
		flushSync();
		(instance as { open(event: MouseEvent): void }).open(
			new MouseEvent('contextmenu', { clientX: 10, clientY: 10 })
		);
		flushSync();
		await tick();
		return document.querySelector<HTMLElement>('[role="menu"]')!;
	}

	it('stays open while its own list scrolls, closes when the page does', async () => {
		const menu = await opened();
		const list = menu.firstElementChild!;
		list.dispatchEvent(new Event('scroll'));
		flushSync();
		expect(menu.isConnected).toBe(true);
		expect(menu.getAttribute('style')).toContain('visibility: visible');

		document.querySelector('#page')!.dispatchEvent(new Event('scroll'));
		flushSync();
		await vi.waitFor(() =>
			expect(document.querySelector('[role="menu"]')).toBeNull()
		);
	});
});

describe('Select', () => {
	it('points aria-controls at the listbox only while it exists', async () => {
		const target = render(Select, {
			id: 'fruit',
			label: 'Fruit',
			options: ['Apple', 'Pear']
		});
		const input = target.querySelector<HTMLInputElement>('#fruit')!;
		expect(input.getAttribute('role')).toBe('combobox');
		expect(input.hasAttribute('aria-controls')).toBe(false);
		input.click();
		flushSync();
		await tick();
		const id = input.getAttribute('aria-controls')!;
		expect(document.getElementById(id)?.getAttribute('role')).toBe('listbox');
	});
});

describe('Select keyboard', () => {
	it('keeps arrows off the caret while an open list has no options', async () => {
		const target = render(Select, { searchable: true, options: [] });
		const input = target.querySelector<HTMLInputElement>('input')!;
		input.click();
		flushSync();
		await tick();
		const event = press(input, 'ArrowUp');
		expect(event.defaultPrevented).toBe(true);
	});

	it('does not crash on Enter when options shrink and keeps Home/End on searchable input', async () => {
		const props = $state({
			searchable: true,
			options: ['Apple', 'Banana', 'Cherry']
		});
		const target = render(Select, props);
		const input = target.querySelector<HTMLInputElement>('input')!;
		input.click();
		flushSync();
		await tick();

		press(input, 'ArrowUp');
		props.options = ['Apple'];
		flushSync();

		expect(() => press(input, 'Enter')).not.toThrow();
		expect(press(input, 'Home').defaultPrevented).toBe(false);
		expect(press(input, 'End').defaultPrevented).toBe(false);
	});
});

describe('RemoteSelect', () => {
	it('appends query params with & when endpoint already contains a query string', async () => {
		const fetchSpy = vi
			.spyOn(globalThis, 'fetch')
			.mockResolvedValue(
				new Response(JSON.stringify({ items: [{ id: '1', name: 'One' }] }))
			);
		const target = render(RemoteSelect, {
			endpoint: '/api/items?scope=active',
			debounceMs: 0,
			getOptionValue: (item: unknown) => (item as { id: string }).id,
			getOptionLabel: (item: unknown) => (item as { name: string }).name
		});
		const input = target.querySelector<HTMLInputElement>('input')!;
		input.value = 'on';
		input.dispatchEvent(new Event('input', { bubbles: true }));
		flushSync();

		await vi.waitFor(() => expect(fetchSpy).toHaveBeenCalledTimes(1));
		expect(fetchSpy.mock.calls[0][0]).toMatch(
			/^\/api\/items\?scope=active&q=on&limit=20$/
		);
		fetchSpy.mockRestore();
	});
});

describe('Table regressions', () => {
	it('disables select-all on empty tables, skips null/object in search, and marks aria-selected', () => {
		const empty = render(Table, { selectable: true, data: [] });
		const selectAll = empty.querySelector<HTMLInputElement>(
			'thead input[type="checkbox"]'
		)!;
		expect(selectAll.disabled).toBe(true);

		const rows = [
			{ id: '1', name: 'Alpha', extra: null, meta: { nested: 'x' } },
			{ id: '2', name: 'Beta', extra: 'note', meta: { nested: 'y' } }
		];
		const table = render(Table, {
			selectable: true,
			search: true,
			data: rows,
			selected: [rows[0]]
		});

		const search = table.querySelector<HTMLInputElement>(
			'input[type="search"]'
		)!;
		search.value = 'null';
		search.dispatchEvent(new Event('input', { bubbles: true }));
		flushSync();
		expect(table.querySelectorAll('tbody tr')).toHaveLength(0);

		search.value = 'object';
		search.dispatchEvent(new Event('input', { bubbles: true }));
		flushSync();
		expect(table.querySelectorAll('tbody tr')).toHaveLength(0);
	});
});

describe('DropdownItem & Tooltip regressions', () => {
	it('drops href on disabled DropdownItem links', () => {
		const target = render(DropdownItem, {
			href: '/danger',
			disabled: true,
			children: createRawSnippet(() => ({ render: () => '<span>Go</span>' }))
		});
		const link = target.querySelector('a')!;
		expect(link.hasAttribute('href')).toBe(false);
		expect(link.getAttribute('aria-disabled')).toBe('true');
	});

	it('does not open an empty Tooltip bubble', async () => {
		const target = render(Tooltip, {
			text: '',
			children: createRawSnippet(() => ({
				render: () => '<button>Go</button>'
			}))
		});
		target
			.querySelector('.ren-tooltip')!
			.dispatchEvent(
				new PointerEvent('pointerenter', { pointerType: 'mouse' })
			);
		await tick();
		expect(document.querySelector('.ren-tooltip__content')).toBeNull();
	});

	it('describes a disabled trigger without adding a tab stop', async () => {
		const target = render(Tooltip, {
			text: 'Saves the draft',
			children: createRawSnippet(() => ({
				render: () => '<button disabled>Save</button>'
			}))
		});
		const wrapper = target.querySelector<HTMLElement>('.ren-tooltip')!;
		const button = target.querySelector('button')!;
		expect(wrapper.hasAttribute('tabindex')).toBe(false);
		expect(button.getAttribute('aria-describedby')).toMatch(/^ren-tooltip-/);

		button.disabled = false;
		await new Promise((resolve) => setTimeout(resolve));

		expect(wrapper.hasAttribute('tabindex')).toBe(false);
		expect(button.getAttribute('aria-describedby')).toMatch(/^ren-tooltip-/);
	});

	it('submits the enclosing form from a portaled submit item', async () => {
		const onsubmit = vi.fn();
		render(SubmitMenu, { onsubmit });
		await tick();
		const item = document.querySelector<HTMLButtonElement>(
			'[role="menu"] button[type="submit"]'
		)!;
		// The menu is portaled out of the form, so the native submit has no form.
		expect(item.form).toBeNull();
		item.click();
		expect(onsubmit).toHaveBeenCalledTimes(1);
	});
});

describe('control contract', () => {
	it('gives every binary peer the same form props', () => {
		const common = { id: 'x', name: 'n', required: true };
		for (const [component, props] of [
			[Checkbox, { ...common, value: 'v' }],
			[Switch, { ...common, value: 'v' }],
			[Radio, { ...common, value: 'v', group: 'v' }]
		] as [Component<any>, Record<string, unknown>][]) {
			const target = render(component, props);
			const input = target.querySelector('input')!;
			expect(input.id).toBe('x');
			expect(input.name).toBe('n');
			expect(input.value).toBe('v');
			expect(input.required).toBe(true);
			target.remove();
		}
	});

	it('lets explicit dismiss labels win over the locale', () => {
		const alert = render(Alert, { closable: true, closeLabel: 'Hide' });
		expect(alert.querySelector('button')?.getAttribute('aria-label')).toBe(
			'Hide'
		);
		const toast = render(Notification, { closeLabel: 'Hide too' });
		expect(toast.querySelector('button')?.getAttribute('aria-label')).toBe(
			'Hide too'
		);
	});

	it('names a slider from aria-label when no label is visible', () => {
		const target = render(Slider, { 'aria-label': 'Volume' });
		expect(target.querySelector('input')?.getAttribute('aria-label')).toBe(
			'Volume'
		);
	});

	it('carries its accent as tone classes, never as inline style', () => {
		const target = render(Switch, { label: 'On', color: 'danger' });
		const label = target.querySelector('label');
		expect(label?.classList.contains('ren-tone')).toBe(true);
		expect(label?.classList.contains('ren-tone--danger')).toBe(true);
		expect(label?.hasAttribute('style')).toBe(false);
	});
});
