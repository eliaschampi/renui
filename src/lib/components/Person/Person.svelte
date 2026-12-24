<script module lang="ts">
	import * as en from '../../i18n/en';

	const COPY = { unnamed: en.unnamed };
</script>

<script lang="ts">
	import '../../styles/identity.css';
	import { useRenLocale } from '../../i18n';
	import Avatar from '../Avatar/Avatar.svelte';
	import type { PersonProps } from './types';

	const {
		name = '',
		description,
		src,
		size = 'md',
		color = 'primary',
		href,
		trailing,
		class: className
	}: PersonProps = $props();

	const i18n = useRenLocale(COPY);
	const shown = $derived(name.trim() || i18n.t.unnamed);
</script>

<div class={['ren-identity ren-person', `ren-identity--${size}`, className]}>
	<!-- Decorative: the visible name is the accessible text. -->
	<Avatar {name} {src} {size} {color} alt="" />
	<span class="ren-identity__text">
		{#if href}
			<a {href} class="ren-identity__name ren-identity__link">{shown}</a>
		{:else}
			<span class="ren-identity__name">{shown}</span>
		{/if}
		{#if description}
			<span class="ren-identity__detail">{description}</span>
		{/if}
	</span>
	{#if trailing}
		<span class="ren-identity__end ren-person__trailing">
			{@render trailing()}
		</span>
	{/if}
</div>

<style>
	.ren-person {
		--ren-identity-corner: var(--ren-radius-sm);
		position: relative;
		align-items: center;
	}

	/* No room inside for the ring: it goes around the picture and the name. */
	.ren-person a {
		--ren-focus-outline-offset: var(--ren-border-width-thick);
	}

	/* One line each: a person is found by the start of their name. */
	.ren-person :is(.ren-identity__name, .ren-identity__detail) {
		min-inline-size: 0;
		overflow-x: clip;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	/* A column of names stays calm. */
	.ren-person:global(.ren-identity--sm) .ren-identity__name {
		font-weight: var(--ren-font-weight-medium);
	}

	/* A table squeezes what can be cut: leave a name to read and let it scroll. */
	:global(td) > .ren-person {
		min-inline-size: var(--ren-min-width-md);
	}

	.ren-person:has(> .ren-identity__text > a:hover) .ren-identity__name {
		text-decoration: underline;
		text-underline-offset: var(--ren-space-3xs);
	}

	.ren-person__trailing {
		position: relative;
		align-self: center;
	}
</style>
