<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = { notificationDismiss: en.notificationDismiss };

	/** Useless without script: a page of `@renui/svelte/bun` refuses it. */
	export const client = true;
</script>

<script lang="ts">
	import { useRenLocale } from '../../i18n';
	import { createPresence } from '../../utils/presence.svelte';
	import StatusSurface from './StatusSurface.svelte';
	import { statusRole } from './status';
	import type { NotificationProps } from './types';
	import './Notification.css';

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
