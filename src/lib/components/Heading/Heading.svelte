<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = { pageActions: en.pageActions };
	const SIZES = ['xl', 'lg', 'md', 'sm', 'sm', 'sm'] as const;
</script>

<script lang="ts">
	import '../../styles/identity.css';
	import { useRenLocale } from '../../i18n';
	import Icon from '../Icon/Icon.svelte';
	import type { HeadingProps } from './types';

	const {
		title,
		level,
		description,
		icon,
		color = 'primary',
		actions,
		size: sizeProp,
		id,
		class: className
	}: HeadingProps = $props();

	const i18n = useRenLocale(COPY);
	const size = $derived(sizeProp ?? SIZES[level - 1]);
</script>

<div
	class={[
		'ren-identity ren-heading',
		level === 1 && 'ren-surface ren-heading--page',
		`ren-heading--${size}`,
		`ren-tone ren-tone--${color}`,
		className
	]}
>
	{#if icon}
		<Icon {icon} class="ren-identity__glyph" />
	{/if}

	<hgroup class="ren-identity__text">
		<svelte:element this={`h${level}`} {id} class="ren-identity__name">
			{title}
		</svelte:element>
		{#if description}<p class="ren-identity__detail">{description}</p>{/if}
	</hgroup>

	{#if actions}
		<div
			class="ren-identity__end"
			role={level === 1 ? 'group' : undefined}
			aria-label={level === 1 ? i18n.t.pageActions : undefined}
		>
			{@render actions()}
		</div>
	{/if}
</div>

<style>
	.ren-heading--page {
		--ren-surface-shadow: var(--ren-shadow-sm);
		--ren-surface-bg: var(--ren-color-surface);
		align-items: center;
		padding: var(--ren-space-md);
	}

	.ren-heading--page > :global(.ren-icon) {
		--ren-icon-size: var(--ren-icon-lg);
	}

	@media (width <= 48rem) {
		.ren-heading--page > .ren-identity__end {
			flex-basis: 100%;
			justify-content: flex-end;
		}
	}

	@media (width > 48rem) {
		.ren-heading--page {
			padding: calc(var(--ren-space-md) + var(--ren-space-2xs));
		}
	}

	.ren-heading--sm {
		gap: var(--ren-space-xs);
	}

	.ren-heading--sm > :global(.ren-icon) {
		--ren-icon-size: var(--ren-icon-sm);
	}

	.ren-heading--md {
		--ren-identity-name: var(--ren-font-size-lg);
		gap: var(--ren-space-xs);
	}

	.ren-heading--lg {
		--ren-identity-name: var(--ren-font-size-xl);
		gap: var(--ren-space-xs);
	}

	.ren-heading--xl {
		--ren-identity-name: var(--ren-font-size-2xl);
		--ren-identity-detail: var(--ren-font-size-sm);
	}
</style>
