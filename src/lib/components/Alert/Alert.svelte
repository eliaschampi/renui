<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = { alertDismiss: en.alertDismiss };
</script>

<script lang="ts">
	import { useRenLocale } from '../../i18n';
	import { createPresence } from '../../utils/presence.svelte';
	import StatusSurface from '../Notification/StatusSurface.svelte';
	import { statusRole } from '../Notification/status';
	import type { AlertProps } from './types';

	let {
		color = 'info',
		title,
		icon = true,
		closable = false,
		closeLabel,
		active = $bindable(true),
		class: className,
		children,
		onclose
	}: AlertProps = $props();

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
		{color}
		{title}
		{icon}
		{children}
		class={className ? `ren-alert ${className}` : 'ren-alert'}
		role={statusRole(color)}
		closeLabel={closable ? (closeLabel ?? i18n.t.alertDismiss) : undefined}
		onclose={() => (active = false)}
	/>
{/if}
