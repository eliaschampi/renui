<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = { emptyTitle: en.emptyTitle };
</script>

<script lang="ts">
	import Inbox from '@lucide/svelte/icons/inbox';
	import Icon from '../Icon/Icon.svelte';
	import { useRenLocale } from '../../i18n';
	import type { EmptyStateProps } from './types';
	import './EmptyState.css';

	const {
		title,
		description = '',
		image = '',
		icon = Inbox,
		color,
		class: className,
		visual,
		actions
	}: EmptyStateProps = $props();

	const i18n = useRenLocale(COPY);
</script>

<div class={['ren-empty-state', className]}>
	{#if visual}
		{@render visual()}
	{:else if image}
		<img
			src={image}
			alt=""
			class="ren-empty-state__image"
			loading="lazy"
			decoding="async"
		/>
	{:else}
		<span
			class={['ren-empty-state__icon', color && `ren-tone ren-tone--${color}`]}
			aria-hidden="true"
		>
			<Icon {icon} size="lg" />
		</span>
	{/if}

	<p class="ren-empty-state__title">{title ?? i18n.t.emptyTitle}</p>
	{#if description}
		<p class="ren-empty-state__description">{description}</p>
	{/if}
	{#if actions}
		<div class="ren-empty-state__actions">{@render actions()}</div>
	{/if}
</div>
