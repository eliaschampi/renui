<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = {
		notifications: en.notifications,
		notificationDismiss: en.notificationDismiss
	};
</script>

<script lang="ts">
	import { untrack } from 'svelte';
	import { useRenLocale } from '../../i18n';
	import { liveRegion } from '../../utils/modal.svelte';
	import { settled } from '../../utils/presence.svelte';
	import StatusSurface from '../Notification/StatusSurface.svelte';
	import type { Toast } from './createToaster.svelte';
	import type { ToasterProps } from './types';

	const {
		toaster,
		placement = 'top-end',
		class: className
	}: ToasterProps = $props();

	const i18n = useRenLocale(COPY);

	// A toast that left the queue stays here until its transition is over.
	let shown = $state.raw<Toast[]>([]);
	$effect.pre(() => {
		const { items } = toaster;
		shown = [...new Set([...untrack(() => shown), ...items])];
	});

	const leave = (toast: Toast) => (node: Element) => {
		void settled(node).then(() => {
			shown = shown.filter((other) => other !== toast);
		});
	};
</script>

<!-- One persistent polite region announces each toast once as it is added. It is
     a popover, so toasts stay above everything, and it joins the top open modal,
     where they stay reachable. -->
<section
	{@attach liveRegion}
	popover="manual"
	class={['ren-toaster', `ren-toaster--${placement}`, className]}
	aria-label={i18n.t.notifications}
	aria-live="polite"
>
	{#each shown as toast (toast.id)}
		{@const leaving = !toaster.items.includes(toast)}
		{@const dismiss = () => toaster.dismiss(toast.id)}
		<div
			class={['ren-toaster__item', leaving && 'ren-toaster__item--leaving']}
			inert={leaving}
			{@attach leaving && leave(toast)}
		>
			<div class="ren-toaster__room">
				<StatusSurface
					floating
					color={toast.color ?? 'primary'}
					title={toast.title}
					message={toast.message}
					duration={toast.duration}
					closeLabel={toast.closable === false
						? undefined
						: i18n.t.notificationDismiss}
					onclose={dismiss}
				/>
			</div>
		</div>
	{/each}
</section>

<style>
	.ren-toaster {
		position: fixed;
		inset: max(var(--ren-space-md), var(--ren-safe-area-top))
			max(var(--ren-space-md), var(--ren-safe-area-right)) auto auto;
		flex-direction: column;
		inline-size: min(100vw - var(--ren-space-md) * 2, var(--ren-max-width-md));
		block-size: auto;
		overflow: visible;
		background: none;
		border: 0;
		pointer-events: none;
	}

	.ren-toaster:popover-open {
		display: flex;
	}

	.ren-toaster--bottom-end,
	.ren-toaster--bottom-center {
		inset-block: auto max(var(--ren-space-md), var(--ren-safe-area-bottom));
	}

	.ren-toaster--top-center,
	.ren-toaster--bottom-center {
		inset-inline: 0;
		margin-inline: auto;
	}

	/* A row that opens and closes moves its neighbors along. */
	.ren-toaster__item {
		display: grid;
		grid-template-rows: 1fr;
		pointer-events: auto;
		transition:
			grid-template-rows var(--ren-duration-base) var(--ren-easing-default),
			opacity var(--ren-duration-base) var(--ren-easing-default),
			translate var(--ren-duration-base) var(--ren-easing-default);
	}

	.ren-toaster__item--leaving {
		grid-template-rows: 0fr;
		opacity: 0;
		translate: var(--ren-space-md);
	}

	@starting-style {
		.ren-toaster__item {
			grid-template-rows: 0fr;
			opacity: 0;
			translate: var(--ren-space-md);
		}
	}

	.ren-toaster__room {
		min-block-size: 0;
	}

	.ren-toaster__room > :global(*) {
		margin-block-end: var(--ren-space-sm);
	}

	/* Sheets side by side: the long shadow is of the first, or each one would
	   shade the sheet above it. */
	.ren-toaster__item + .ren-toaster__item {
		--ren-shadow-lg: var(--ren-shadow-md);
	}
</style>
