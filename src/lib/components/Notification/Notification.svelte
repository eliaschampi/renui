<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = { notificationDismiss: en.notificationDismiss };
</script>

<script lang="ts">
	import { useRenLocale } from '../../i18n';
	import { createPresence } from '../../utils/presence.svelte';
	import StatusSurface from './StatusSurface.svelte';
	import { statusRole } from './status';
	import type { NotificationProps } from './types';

	let {
		color = 'primary',
		title = '',
		message = '',
		closable = true,
		closeLabel,
		duration = 0,
		active = $bindable(true),
		class: className,
		onclose
	}: NotificationProps = $props();

	const i18n = useRenLocale(COPY);
	let node: HTMLElement | undefined = $state();
	const presence = createPresence(
		() => active,
		() => node,
		() => onclose?.()
	);
</script>

{#if presence.mounted}
	<StatusSurface
		bind:node
		leaving={!active}
		floating
		{color}
		{title}
		{message}
		{duration}
		class={className ? `ren-notification ${className}` : 'ren-notification'}
		role={statusRole(color)}
		closeLabel={closable
			? (closeLabel ?? i18n.t.notificationDismiss)
			: undefined}
		onclose={() => (active = false)}
	/>
{/if}

<style>
	:global(.ren-notification.ren-status--leaving) {
		translate: 0 var(--ren-space-sm);
	}

	@starting-style {
		:global(.ren-notification) {
			opacity: 0;
			translate: 0 var(--ren-space-sm);
		}
	}
</style>
