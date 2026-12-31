import { untrack } from 'svelte';
import { createPresence, settled } from './presence.svelte';

/** Open modals, the top one last. */
const modals: HTMLDialogElement[] = [];
/** Live regions, each with the comment that keeps its place. */
const liveRegions = new Map<HTMLElement, Comment>();

/** TypeScript does not know yet the move that restarts nothing inside a node. */
type Home = Node & { moveBefore?: Node['insertBefore'] };

/**
 * A modal makes everything outside it inert, announcements included, so live
 * regions (toasts) join the top one. They are popovers, raised above it again.
 */
function placeLiveRegions(): void {
	const top = modals.at(-1);
	for (const [region, place] of liveRegions) {
		const home: Home | null = top ?? place.parentNode;
		if (!home) continue;
		(home.moveBefore ?? home.insertBefore).call(
			home,
			region,
			top ? null : place.nextSibling
		);
		region.togglePopover(false);
		region.togglePopover(true);
	}
}

/** Attachment: lends a live region to the top modal while there is one. */
export function liveRegion(node: HTMLElement): () => void {
	const place = document.createComment('');
	node.before(place);
	liveRegions.set(node, place);
	placeLiveRegions();
	return () => {
		liveRegions.delete(node);
		place.remove();
		node.remove();
	};
}

const isField = (element: HTMLElement): boolean =>
	element.tabIndex >= 0 &&
	!element.matches(':disabled') &&
	element.checkVisibility();

/**
 * The engines do not agree on where a modal that scrolls starts. It is on the
 * first field of what scrolls; text alone takes the keyboard itself, to be read.
 */
function startInside(dialog: HTMLElement): void {
	const start = document.activeElement as HTMLElement;
	if (start.autofocus) return;
	const scroller = Array.from(dialog.children as Iterable<HTMLElement>).find(
		(part) => part.scrollHeight > part.clientHeight
	);
	if (!scroller) return;
	const order = scroller.compareDocumentPosition(start);
	const { DOCUMENT_POSITION_PRECEDING, DOCUMENT_POSITION_CONTAINED_BY } = Node;
	if (order & (DOCUMENT_POSITION_PRECEDING | DOCUMENT_POSITION_CONTAINED_BY))
		return;
	const fields = scroller.querySelectorAll<HTMLElement>('*');
	const field = Array.from(fields).find(isField);
	if (!field) scroller.tabIndex = 0;
	(field ?? scroller).focus();
}

export interface ModalOptions {
	open: () => boolean;
	/** Escape, the back gesture or a press on the backdrop asked to leave */
	ondismiss: () => void;
	/** Neither counts */
	persistent?: () => boolean;
	onopen?: () => void;
	onafteropen?: () => void;
	onafterclose?: () => void;
}

/**
 * Ties a `<dialog>` to component state. The browser owns the top layer, the
 * inert page, the focus trap and its return; CSS owns the motion. Render the
 * dialog while `mounted` and spread `props` on it.
 */
export function createModal(options: ModalOptions) {
	const { open, ondismiss } = options;
	let node = $state<HTMLDialogElement>();
	let pressedBackdrop = false;

	const presence = createPresence(open, () => node, options.onafterclose);

	function show(dialog: HTMLDialogElement): () => void {
		const root = document.documentElement;
		const opener = document.activeElement as HTMLElement | null;
		options.onopen?.();
		// A page is the owner of a modal, not the form or the row that declares it.
		document.body.append(dialog);
		// The page stops scrolling (base.css); a scrollbar that takes room leaves
		// its gutter, so nothing moves.
		if (window.innerWidth > root.clientWidth)
			root.style.scrollbarGutter = 'stable';
		dialog.showModal();
		startInside(dialog);
		modals.push(dialog);
		placeLiveRegions();
		void settled(dialog).then(() => {
			if (dialog.open) options.onafteropen?.();
		});
		return () => {
			modals.splice(modals.indexOf(dialog), 1);
			placeLiveRegions();
			if (!modals.length) root.style.scrollbarGutter = '';
			dialog.close();
			// Unmounted while open: the browser has nothing left to return from.
			if (!dialog.isConnected) opener?.focus({ preventScroll: true });
		};
	}

	$effect(() => {
		const dialog = node;
		if (dialog && open()) return untrack(() => show(dialog));
	});

	// Moved to the body, so it does not leave along with its owner.
	$effect(() => () => node?.remove());

	return {
		get node() {
			return node;
		},
		set node(value) {
			node = value;
		},
		get mounted() {
			return presence.mounted;
		},
		props: {
			// A file input inside also fires a `cancel` that bubbles up to here.
			oncancel(event: Event): void {
				if (event.target !== node) return;
				event.preventDefault();
				if (!options.persistent?.()) ondismiss();
			},
			onclose(): void {
				if (open()) ondismiss();
			},
			onpointerdown(event: PointerEvent): void {
				pressedBackdrop = event.target === node;
			},
			onclick(event: MouseEvent): void {
				if (pressedBackdrop && event.target === node && !options.persistent?.())
					ondismiss();
			}
		}
	};
}
