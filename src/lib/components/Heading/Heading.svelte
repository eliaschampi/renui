<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = { pageActions: en.pageActions };
	const SIZES = ['xl', 'lg', 'md', 'sm', 'sm', 'sm'] as const;
	/** The step of the shared scale: a heading is one above what it heads. */
	const STEPS = { sm: 'md', md: 'lg', lg: 'xl', xl: '2xl' } as const;
</script>

<script lang="ts">
	import '../../styles/identity.css';
	import { useRenLocale } from '../../i18n';
	import Icon from '../Icon/Icon.svelte';
	import IconTile from '../IconTile/IconTile.svelte';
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
		`ren-identity ren-identity--${STEPS[size]} ren-heading`,
		level === 1 && 'ren-heading--page ren-surface',
		size === 'sm' && 'ren-heading--sm',
		`ren-tone ren-tone--${color}`,
		className
	]}
>
	{#if icon && level === 1}
		<IconTile {icon} {color} size="lg" />
	{:else if icon}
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
	/* Its glyph is bare, so it sits close to the name. */
	.ren-heading {
		gap: var(--ren-space-xs);
	}

	/* The name of a page has a pane of its own; on a card, that one does. What can
	   be done with the page is at the end, also when it takes a line for itself. */
	.ren-heading--page {
		align-items: center;
		gap: var(--ren-space-sm) var(--ren-space-md);
		padding: var(--ren-space-md) var(--ren-surface-pad);
	}

	:global(:is(.ren-card, .ren-dialog)) .ren-heading--page {
		--ren-surface-bg: none;
		--ren-surface-border: 0;
		padding: 0;
	}

	.ren-heading > .ren-identity__end {
		margin-inline-start: auto;
	}

	.ren-heading--sm > :global(.ren-icon) {
		--ren-icon-size: var(--ren-icon-sm);
	}
</style>
