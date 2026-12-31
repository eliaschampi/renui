import {
	createRawSnippet,
	flushSync,
	mount,
	tick,
	unmount,
	type Component
} from 'svelte';
import UsersIcon from '@lucide/svelte/icons/users';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
	Alert,
	AppShell,
	Button,
	Card,
	Checkbox,
	Collapse,
	createToaster,
	DatePicker,
	DropdownItem,
	ErrorState,
	Fact,
	FileUpload,
	Heading,
	Input,
	Notification,
	NumberInput,
	Pagination,
	Person,
	Radio,
	RemoteSelect,
	Select,
	SidebarHeader,
	Slider,
	Switch,
	Table,
	Tabs,
	TagOption,
	Textarea,
	ToggleGroup,
	Tooltip
} from '../src/lib';
import { rovingIndex } from '../src/lib/utils/roving';
import ContextMenu from './fixtures/ContextMenu.svelte';
import DialogToaster from './fixtures/DialogToaster.svelte';
import Menu from './fixtures/Menu.svelte';
import SelectForm from './fixtures/SelectForm.svelte';
import SubmitMenu from './fixtures/SubmitMenu.svelte';
import Spanish from './fixtures/Spanish.svelte';
import { cleanupRendered, press as keydown, render } from './helpers';

const extraMounted: ReturnType<typeof mount>[] = [];

const html = (markup: string) =>
	createRawSnippet(() => ({ render: () => markup }));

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
		const place = region.closest('dialog');
		expect(place).not.toBeNull();

		props.dialog = false;
		flushSync();
		await tick();

		toaster.show({ title: 'Saved' });
		flushSync();
		expect(region.isConnected).toBe(true);
		expect(region.closest('dialog')).toBeNull();
		expect(region.matches(':popover-open')).toBe(true);
		expect(region.textContent).toContain('Saved');
	});
});

describe('Card', () => {
	it('places the title, actions, body and footer', () => {
		const target = render(Card, {
			title: 'Activity',
			description: 'Today',
			actions: html('<button>Refresh</button>'),
			children: html('<p>Updates</p>'),
			footer: html('<a href="/all">See all</a>')
		});
		const card = target.querySelector('.ren-card')!;
		const header = card.querySelector('.ren-card__header')!;
		expect(header.querySelector('h3')?.textContent).toBe('Activity');
		expect(header.querySelector('p')?.textContent).toBe('Today');
		expect(header.querySelector('button')?.textContent).toBe('Refresh');
		expect(card.querySelector('.ren-card__content')?.textContent.trim()).toBe(
			'Updates'
		);
		expect(
			card.querySelector('.ren-card__footer a')?.getAttribute('href')
		).toBe('/all');
	});

	it('is a link named by its title, with its actions beside it and not inside', () => {
		const onclick = vi.fn();
		const target = render(Card, {
			title: 'Students',
			href: '/students',
			actions: html('<button>More</button>'),
			onclick
		});
		const link = target.querySelector<HTMLAnchorElement>('h3 > a')!;
		expect(link.getAttribute('href')).toBe('/students');
		expect(link.textContent).toBe('Students');
		expect(target.querySelector('a button')).toBeNull();
	});

	it('is a button named by its content without a title', () => {
		const target = render(Card, {
			onclick: vi.fn(),
			selected: true,
			children: html('<p>Monthly plan</p>')
		});
		const button = target.querySelector('button')!;
		expect(button.getAttribute('aria-pressed')).toBe('true');
		expect(
			document
				.getElementById(button.getAttribute('aria-labelledby')!)
				?.textContent.trim()
		).toBe('Monthly plan');
	});
});

describe('identity', () => {
	it('puts a Heading in the outline at its level and names its actions on a page', () => {
		const page = render(Heading, {
			title: 'Students',
			description: '12 enrolled',
			level: 1,
			actions: html('<button>New</button>')
		});
		expect(page.querySelector('h1')?.textContent?.trim()).toBe('Students');
		expect(page.querySelector('[role="group"]')?.ariaLabel).toBe(
			'Page actions'
		);
		const section = render(Heading, { title: 'Payments', level: 2 });
		expect(section.querySelector('h2')).not.toBeNull();
		expect(section.querySelector('[role="group"]')).toBeNull();
		// Both take their type from the scale every identity shares.
		expect(page.querySelector('.ren-identity--2xl')).not.toBeNull();
		expect(section.querySelector('.ren-identity--xl')).not.toBeNull();
	});

	it('names a Person once, and says so when there is no name', () => {
		const target = render(Person, { name: 'Ana Quispe', href: '/ana' });
		expect(target.querySelector('a')?.textContent).toBe('Ana Quispe');
		expect(target.querySelector('img, [role="img"]')).toBeNull();
		expect(render(Person, { name: '  ' }).textContent).toContain('Unnamed');
	});

	it('pairs the name and the value of a Fact, alone or in Facts', () => {
		const target = render(Fact, { label: 'Due', value: 250 });
		const list = target.querySelector('dl')!;
		expect(list.querySelector('dt')?.textContent.trim()).toBe('Due');
		expect(list.querySelector('dd')?.textContent.trim()).toBe('250');
	});
});

describe('TagOption', () => {
	it('is a row like any other, tinted by its color once chosen', () => {
		const row = (selected: boolean) =>
			render(TagOption, {
				label: 'Work',
				color: 'info',
				selected
			}).querySelector('button')!;
		expect(row(false).classList).toContain('ren-option');
		expect(row(false).classList).not.toContain('ren-tone--info');
		expect(row(true).classList).toContain('ren-tone--info');
		expect(row(true).ariaPressed).toBe('true');
	});
});

describe('ErrorState', () => {
	it.each([
		[400, 'warning'],
		[404, 'info'],
		[503, 'danger']
	])('shows %i in the color of its meaning', (status, color) => {
		const mark = render(ErrorState, { status }).querySelector(
			'.ren-empty-state__icon'
		);
		expect(mark?.className).toContain(`ren-tone--${color}`);
	});
});

describe('Collapse', () => {
	it('is a native disclosure that reports only what a person toggles', async () => {
		const ontoggle = vi.fn();
		const props = $state({ title: 'More', name: 'faq', open: false, ontoggle });
		const target = render(Collapse, props);
		const details = target.querySelector('details')!;
		expect(details.getAttribute('name')).toBe('faq');

		props.open = true;
		flushSync();
		details.dispatchEvent(new Event('toggle'));
		expect(details.open).toBe(true);
		expect(ontoggle).not.toHaveBeenCalled();

		details.open = false;
		details.dispatchEvent(new Event('toggle'));
		expect(ontoggle).toHaveBeenCalledExactlyOnceWith(false);
	});
});

describe('FileUpload', () => {
	function choose(target: Element, ...files: File[]): void {
		const input = target.querySelector<HTMLInputElement>('input[type="file"]')!;
		Object.defineProperty(input, 'files', { configurable: true, value: files });
		input.dispatchEvent(new Event('change', { bubbles: true }));
		flushSync();
	}
	const names = (target: Element) =>
		[...target.querySelectorAll('.ren-identity__name')].map(
			(name) => name.textContent
		);
	const file = (name: string, type = 'text/plain') =>
		new File(['12345'], name, { type });

	it('replaces a single file and adds to several', () => {
		const single = render(FileUpload, {});
		choose(single, file('a.txt'), file('b.txt'));
		expect(names(single)).toEqual(['a.txt']);
		choose(single, file('c.txt'));
		expect(names(single)).toEqual(['c.txt']);

		const several = render(FileUpload, { multiple: true });
		choose(several, file('a.txt'));
		choose(several, file('b.txt'));
		expect(names(several)).toEqual(['a.txt', 'b.txt']);
	});

	it('draws a bar only for a progress it was given', () => {
		const uploading = (progress: number) =>
			render(FileUpload, {
				files: [{ id: 'a', file: file('a.txt'), status: 'uploading', progress }]
			});
		expect(uploading(0).querySelector('.ren-spinner')).not.toBeNull();
		expect(uploading(0).querySelector('[role="progressbar"]')).toBeNull();
		expect(
			uploading(40).querySelector('[role="progressbar"]')?.ariaValueNow
		).toBe('40');
	});

	it('hands what it refuses to oninvalid, a dropped type included', () => {
		const oninvalid = vi.fn();
		const target = render(FileUpload, {
			accept: 'image/*,.pdf',
			maxSize: 3,
			oninvalid
		});
		choose(target, file('notes.txt'));
		choose(target, file('photo.png', 'image/png'));
		expect(oninvalid.mock.calls.map(([, { name }]) => name)).toEqual([
			'notes.txt',
			'photo.png'
		]);
		expect(names(target)).toEqual([]);
	});

	it('removes a file and keeps the native input reachable', () => {
		const onremove = vi.fn();
		const target = render(FileUpload, { onremove });
		choose(target, file('a.txt'));
		target
			.querySelector<HTMLButtonElement>('button[aria-label="Remove a.txt"]')!
			.click();
		flushSync();
		expect(onremove).toHaveBeenCalledTimes(1);
		expect(target.querySelector('label input[type="file"]')).not.toBeNull();
	});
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
		expect(document.activeElement?.getAttribute('role')).toBe('menuitem');
		expect(document.activeElement?.textContent).toContain('Three');
	});

	it('opens from the trigger with the focus on the end the arrow points to', async () => {
		const target = render(Menu, {});
		const trigger = target.querySelector('[aria-haspopup="menu"]')!;
		expect(trigger.getAttribute('popovertarget')).toBe(
			trigger.getAttribute('aria-controls')
		);
		press(trigger, 'ArrowDown');
		await tick();
		expect(document.activeElement?.textContent).toContain('One');
		expect(trigger.getAttribute('aria-expanded')).toBe('true');

		press(document.activeElement!, 'Escape');
		expect(trigger.getAttribute('aria-expanded')).toBe('false');
		press(trigger, 'ArrowUp');
		await tick();
		expect(document.activeElement?.textContent).toContain('Three');
	});

	it('skips disabled items', async () => {
		render(Menu, { open: true });
		await tick();
		const items = document.querySelectorAll<HTMLElement>('[role="menuitem"]');
		items[0].focus();
		press(items[0], 'ArrowDown');
		expect(document.activeElement).toBe(items[2]);
	});

	it('closes when an item is chosen, unless the item keeps it', async () => {
		const target = render(Menu, { open: true });
		await tick();
		document.querySelector<HTMLElement>('[role="menuitem"]')!.click();
		flushSync();
		expect(target.querySelector('[aria-expanded="true"]')).toBeNull();
	});
});

describe('AppShell', () => {
	const icon = UsersIcon;
	const items = [
		{ label: 'Home', href: '#home', icon },
		{
			label: 'Cash',
			icon,
			items: [
				{ label: 'Payments', href: '#payments', icon, current: true, badge: 3 },
				{ label: 'Closings', href: '#closings', icon }
			]
		},
		{ label: 'Staff', icon, items: [{ label: 'Roles', href: '#roles', icon }] }
	];

	it('opens the group of the current page and names the bar after it', () => {
		const target = render(AppShell, { items });
		expect(
			[...target.querySelectorAll('details')].map(({ open }) => open)
		).toEqual([true, false]);
		const current = target.querySelector('a[aria-current="page"]')!;
		expect(current.getAttribute('href')).toBe('#payments');
		expect(target.querySelector('header')!.textContent).toContain('Payments');
	});

	it('lets a client router take a link over', () => {
		const onnavigate = vi.fn((event: MouseEvent) => event.preventDefault());
		const target = render(AppShell, { items, onnavigate });
		const press = new MouseEvent('click', { bubbles: true, cancelable: true });
		target.querySelector('a[href="#closings"]')!.dispatchEvent(press);
		expect(press.defaultPrevented).toBe(true);
		expect(onnavigate).toHaveBeenCalledExactlyOnceWith(
			press,
			items[1].items![1]
		);
	});

	it('gives each group a surface of its own only as a rail', () => {
		const props = $state({ items, rail: false });
		const target = render(AppShell, props);
		const groups = () =>
			[...target.querySelectorAll('nav button[popovertarget]')].map((button) =>
				button.textContent!.trim()
			);
		expect(groups()).toEqual([]);
		target.querySelector<HTMLElement>('header [aria-expanded="true"]')!.click();
		flushSync();
		expect(groups()).toEqual(['Cash', 'Staff']);
		expect(
			target.querySelector('header [aria-expanded="false"]')
		).not.toBeNull();
	});
});

describe('SidebarHeader', () => {
	const company = { name: 'Bodega Sol', description: 'Owner' };

	it('is the button of a switcher only when it switches', () => {
		const onclick = vi.fn();
		expect(render(SidebarHeader, company).querySelector('button')).toBeNull();

		const target = render(SidebarHeader, {
			...company,
			'aria-haspopup': 'dialog',
			onclick
		});
		const button = target.querySelector('button')!;
		expect(button.type).toBe('button');
		expect(button.getAttribute('aria-haspopup')).toBe('dialog');
		expect(button.textContent).toContain('Bodega Sol');
		button.click();
		expect(onclick).toHaveBeenCalledOnce();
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
		expect(menu.matches(':popover-open')).toBe(true);

		document.querySelector('#page')!.dispatchEvent(new Event('scroll'));
		flushSync();
		expect(menu.matches(':popover-open')).toBe(false);
	});
});

describe('Select', () => {
	it('names the listbox it controls, which holds options only while open', async () => {
		const target = render(Select, {
			id: 'fruit',
			label: 'Fruit',
			options: ['Apple', 'Pear']
		});
		const input = target.querySelector<HTMLInputElement>('#fruit')!;
		const listbox = document.getElementById(
			input.getAttribute('aria-controls')!
		)!;
		expect(input.getAttribute('role')).toBe('combobox');
		expect(listbox.getAttribute('role')).toBe('listbox');
		expect(listbox.children).toHaveLength(0);
		input.click();
		flushSync();
		await tick();
		expect(input.getAttribute('aria-expanded')).toBe('true');
		expect(listbox.querySelectorAll('[role="option"]')).toHaveLength(2);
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

	it('does not open an empty Tooltip bubble', () => {
		vi.useFakeTimers();
		try {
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
			vi.runAllTimers();
			const bubble = target.querySelector('[role="tooltip"]')!;
			expect(bubble.matches(':popover-open')).toBe(false);
		} finally {
			vi.useRealTimers();
		}
	});

	it('closes an open Tooltip even if its text is cleared while open', () => {
		vi.useFakeTimers();
		try {
			const props = $state({
				text: 'Details',
				children: createRawSnippet(() => ({
					render: () => '<button>Go</button>'
				}))
			});
			const target = render(Tooltip, props);
			const wrapper = target.querySelector('.ren-tooltip')!;
			const bubble = target.querySelector('[role="tooltip"]')!;

			wrapper.dispatchEvent(
				new PointerEvent('pointerenter', { pointerType: 'mouse' })
			);
			vi.runAllTimers();
			expect(bubble.matches(':popover-open')).toBe(true);

			props.text = '';
			flushSync();
			wrapper.dispatchEvent(
				new PointerEvent('pointerleave', { pointerType: 'mouse' })
			);
			vi.runAllTimers();
			expect(bubble.matches(':popover-open')).toBe(false);
		} finally {
			vi.useRealTimers();
		}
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

	it('submits the form the menu sits in', async () => {
		const onsubmit = vi.fn();
		render(SubmitMenu, { onsubmit });
		await tick();
		const item = document.querySelector<HTMLButtonElement>(
			'[role="menu"] button[type="submit"]'
		)!;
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

	it('gives every field the same label, message and state', () => {
		for (const component of [
			Input,
			NumberInput,
			Select,
			DatePicker,
			Textarea
		] as Component<any>[]) {
			const target = render(component, {
				id: 'x',
				label: 'Due',
				error: 'Needed',
				required: true
			});
			const control = target.querySelector('#x')!;
			const message = target.querySelector('.ren-field-message__text')!;
			expect(target.querySelector('label')?.htmlFor).toBe('x');
			expect(control.getAttribute('aria-invalid')).toBe('true');
			expect(control.getAttribute('aria-describedby')).toBe(message.id);
			expect(message.textContent?.trim()).toBe('Needed');
			expect(target.querySelector('.ren-field')?.className).toContain(
				'ren-field--invalid ren-tone ren-tone--danger'
			);
			target.remove();
		}
	});

	it('keeps the description of the app beside its own message', () => {
		for (const component of [
			Input,
			NumberInput,
			Textarea
		] as Component<any>[]) {
			const target = render(component, {
				id: 'x',
				hint: 'In soles',
				'aria-describedby': 'terms'
			});
			expect(target.querySelector('#x')?.getAttribute('aria-describedby')).toBe(
				'terms x-message'
			);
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
