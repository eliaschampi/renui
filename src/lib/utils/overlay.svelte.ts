import { onMount } from 'svelte';
import { settled } from './presence.svelte';

export interface OverlayOptions {
	/**
	 * `auto`: the browser closes it on a press outside or Escape and returns the
	 * focus. `manual`: for a surface a field opens, which the browser would count
	 * as outside; it closes once a press lands out of `inside`. Either way it
	 * closes when the focus walks out.
	 */
	popover?: 'auto' | 'manual';
	/** The field around a manual surface @default the surface */
	inside?: () => Node | null | undefined;
	/** Scrolling anything but the surface also counts as outside */
	closeOnScroll?: boolean;
	onopen?: () => void;
	/** On screen with its content: before this nothing in it takes the focus */
	onshown?: () => void;
	onclose?: () => void;
}

/**
 * Ties a popover to component state. The browser owns everything visual: the top
 * layer, placement (styles/floating.css) and the entrance and exit transitions.
 * Spread `props` on the surface and render its content while `mounted`.
 */
export function createOverlay(
	surface: () => HTMLElement | undefined,
	options: OverlayOptions = {}
) {
	const { popover = 'manual', inside = surface, closeOnScroll } = options;
	let open = $state(false);
	let mounted = $state(false);

	function follow(next: boolean): void {
		open = next;
		if (next) mounted = true;
		(next ? options.onopen : options.onclose)?.();
	}

	// The browser reports a change while it is still making it, and refuses a
	// second one until it is done: ask only for what is not already so.
	function toggle(next: boolean): void {
		if (next !== open) surface()?.togglePopover(next);
	}

	// The trigger works before this script does; an early press is not lost.
	onMount(() => {
		if (surface()?.matches(':popover-open')) follow(true);
	});

	$effect(() => {
		if (!open) return;
		const dismiss = ({ target }: Event): void => {
			if (inside()?.contains(target as Node)) return;
			// The press that focuses its trigger is about to close it.
			const button = target instanceof Element && target.closest('button');
			if (button && button.popoverTargetElement === surface()) return;
			toggle(false);
		};
		const events = ['focusin'];
		if (popover === 'manual') events.push('pointerdown');
		if (closeOnScroll) events.push('scroll');
		for (const type of events) document.addEventListener(type, dismiss, true);
		return () => {
			for (const type of events)
				document.removeEventListener(type, dismiss, true);
		};
	});

	return {
		get open() {
			return open;
		},
		get mounted() {
			return mounted;
		},
		show: () => toggle(true),
		hide: () => toggle(false),
		props: {
			popover,
			onbeforetoggle: (event: ToggleEvent) => follow(event.newState === 'open'),
			async ontoggle(): Promise<void> {
				if (open) return options.onshown?.();
				// The exit transition still shows the content; drop it afterwards.
				await settled(surface());
				if (!open) mounted = false;
			}
		}
	};
}
