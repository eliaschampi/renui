// Browser APIs jsdom lacks; enough for components to mount and transition.
const noop = () => {};

window.scrollTo = noop as typeof window.scrollTo;

globalThis.matchMedia ??= (query: string) =>
	({
		matches: false,
		media: query,
		onchange: null,
		addEventListener: noop,
		removeEventListener: noop,
		addListener: noop,
		removeListener: noop,
		dispatchEvent: () => false
	}) as MediaQueryList;

class Observer {
	observe = noop;
	unobserve = noop;
	disconnect = noop;
	takeRecords = () => [];
}
globalThis.ResizeObserver ??= Observer as unknown as typeof ResizeObserver;
globalThis.IntersectionObserver ??=
	Observer as unknown as typeof IntersectionObserver;

Element.prototype.getAnimations ??= () => [];

// The parts of the Popover API and `<dialog>` components rely on: state, events
// and focus. Layers, placement and light dismiss are checked in a real browser
// (tests/browser).
class StateEvent extends Event {
	oldState: string;
	newState: string;
	constructor(type: string, open: boolean) {
		super(type);
		this.oldState = open ? 'closed' : 'open';
		this.newState = open ? 'open' : 'closed';
	}
}
// jsdom hides a popover in its own stylesheet, and what is hidden takes no focus.
document.head.append(
	Object.assign(document.createElement('style'), {
		textContent: '[data-popover-open] { display: block !important; }'
	})
);
const popovers = new Set<Element>();
const invokers = new WeakMap<Element, Element | null>();
const matches = Element.prototype.matches;
Object.assign(Element.prototype, {
	matches(this: Element, selector: string) {
		if (selector === ':popover-open') return popovers.has(this);
		return matches.call(this, selector);
	}
});
function togglePopover(this: HTMLElement, force?: boolean): boolean {
	const open = force ?? !popovers.has(this);
	if (open === popovers.has(this)) return open;
	this.dispatchEvent(new StateEvent('beforetoggle', open));
	this.toggleAttribute('data-popover-open', open);
	if (open) {
		popovers.add(this);
		invokers.set(this, document.activeElement);
		if (this.hasAttribute('autofocus')) this.focus();
	} else {
		popovers.delete(this);
		if (this.contains(document.activeElement))
			(invokers.get(this) as HTMLElement | null)?.focus();
	}
	queueMicrotask(() => this.dispatchEvent(new StateEvent('toggle', open)));
	return open;
}
HTMLElement.prototype.togglePopover = togglePopover as never;
HTMLElement.prototype.showPopover = function () {
	togglePopover.call(this, true);
};
HTMLElement.prototype.hidePopover = function () {
	togglePopover.call(this, false);
};
document.addEventListener('click', (event) => {
	const button = (event.target as Element).closest<HTMLButtonElement>(
		'button[popovertarget]:not(:disabled)'
	);
	const id = button?.getAttribute('popovertarget');
	if (id) document.getElementById(id)?.togglePopover();
});

const openers = new WeakMap<HTMLDialogElement, Element | null>();
HTMLDialogElement.prototype.showModal = function () {
	openers.set(this, document.activeElement);
	this.open = true;
	this.querySelector<HTMLElement>('[autofocus], input, button')?.focus();
};
HTMLDialogElement.prototype.close = function () {
	if (!this.open) return;
	this.open = false;
	(openers.get(this) as HTMLElement | null)?.focus();
	queueMicrotask(() => this.dispatchEvent(new Event('close')));
};
