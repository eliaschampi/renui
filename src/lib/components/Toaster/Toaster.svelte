<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = {
		notifications: en.notifications,
		notificationDismiss: en.notificationDismiss
	};

	/** Useless without script: a page of `@renui/svelte/bun` refuses it. */
	export const client = true;
</script>

<script lang="ts">
	import { untrack } from 'svelte';
	import { useRenLocale } from '../../i18n';
	import { liveRegion } from '../../utils/modal.svelte';
	import { settled } from '../../utils/presence.svelte';
	import StatusSurface from '../Notification/StatusSurface.svelte';
	import type { Toast } from './createToaster.svelte';
	import type { ToasterProps } from './types';
	import './Toaster.css';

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
		{const leaving = $derived(!toaster.items.includes(toast))}
		{const dismiss = () => toaster.dismiss(toast.id)}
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
