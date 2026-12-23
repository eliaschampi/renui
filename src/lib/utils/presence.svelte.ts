import { untrack } from 'svelte';

/** Resolves once the CSS transitions running on `node` are over. */
export async function settled(node: Element | undefined): Promise<void> {
	const running = node?.getAnimations() ?? [];
	await Promise.allSettled(
		running.flatMap((animation) =>
			'transitionProperty' in animation ? animation.finished : []
		)
	);
}

/**
 * Motion lives in CSS, which cannot animate what is gone: this keeps an element
 * mounted until the transition it leaves with is over.
 */
export function createPresence(
	present: () => boolean,
	node: () => Element | undefined,
	onleave?: () => void
) {
	let lingers = $state(false);

	$effect(() => {
		if (present()) {
			lingers = true;
			return;
		}
		if (!untrack(() => lingers)) return;
		void settled(untrack(node)).then(() => {
			if (present()) return;
			lingers = false;
			onleave?.();
		});
	});

	return {
		get mounted() {
			return present() || lingers;
		}
	};
}
