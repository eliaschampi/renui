<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = { emptyTitle: en.emptyTitle };
</script>

<script lang="ts">
	import Inbox from '@lucide/svelte/icons/inbox';
	import Icon from '../Icon/Icon.svelte';
	import { useRenLocale } from '../../i18n';
	import type { EmptyStateProps } from './types';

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

<style>
	.ren-empty-state {
		display: grid;
		justify-items: center;
		align-content: center;
		gap: var(--ren-space-2xs);
		padding: var(--ren-space-xl) var(--ren-space-md);
		text-align: center;
	}

	/* A light that is off; a tone turns it on: the emptiness means something. */
	.ren-empty-state__icon {
		display: grid;
		place-items: center;
		inline-size: var(--ren-space-3xl);
		aspect-ratio: 1;
		margin-block-end: var(--ren-space-xs);
		border-radius: var(--ren-radius-full);
		background: var(--ren-color-hover);
		color: var(--ren-color-text-muted);
	}

	.ren-empty-state__icon:global(.ren-tone) {
		background: var(--ren-control-solid);
		box-shadow: var(--ren-tone-glow);
		color: var(--ren-control-foreground);
	}

	.ren-empty-state__image {
		inline-size: calc(var(--ren-space-4xl) * 2);
		max-inline-size: 100%;
		block-size: auto;
		margin-block-end: var(--ren-space-xs);
		object-fit: contain;
	}

	.ren-empty-state__title {
		font-size: var(--ren-font-size-base);
		font-weight: var(--ren-font-weight-semibold);
		line-height: var(--ren-line-height-snug);
		text-wrap: balance;
	}

	.ren-empty-state__description {
		max-inline-size: var(--ren-max-width-sm);
		color: var(--ren-color-text-muted);
		font-size: var(--ren-font-size-sm);
		line-height: var(--ren-line-height-normal);
		text-wrap: balance;
	}

	.ren-empty-state__actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: var(--ren-space-xs);
		margin-block-start: var(--ren-space-sm);
	}
</style>
